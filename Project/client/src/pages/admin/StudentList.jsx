import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

pdfMake.vfs = pdfFonts.vfs;

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [grades, setGrades] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/students");
      const list = res.data.data || [];
      setStudents(list);
      setFilteredStudents(list);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi tải danh sách sinh viên!");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) setFilteredStudents(students);
    else {
      const filtered = students.filter(
        (s) =>
          s.fullName?.toLowerCase().includes(term) ||
          s.studentCode?.toLowerCase().includes(term)
      );
      setFilteredStudents(filtered);
    }
  }, [searchTerm, students]);

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xoá sinh viên này?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/students/${id}`);
      fetchStudents();
      toast.success("Xoá sinh viên thành công!");
    } catch (err) {
      toast.error(err.message);
      console.error(err);
    }
  };

  const handleViewGrades = async (student) => {
    setSelectedStudent(student);
    setLoadingGrades(true);
    try {
      const res = await axios.get(
        `http://localhost:5000/api/grades/student/${student?.userId?._id}`
      );
      const gradesData = (res.data || []).map((g) => ({
        _id: g.classId?._id,
        classCode: g.classId?.classCode || "-",
        courseName: g.courseId?.name || "-",
        scores: g.scores || {
          attendance: "",
          oral: "",
          midterm: "",
          final: "",
          other: "",
          total: 0,
        },
        letter: g.letter || "-",
        status: g.status || "-",
      }));
      setGrades(gradesData);
    } catch (err) {
      toast.error("Lỗi khi lấy điểm sinh viên");
      console.error(err);
      setGrades([]);
    } finally {
      setLoadingGrades(false);
    }
  };

  const closeModal = () => {
    setSelectedStudent(null);
    setGrades([]);
  };

  const handleScoreChange = (index, key, value) => {
    setGrades((prev) => {
      const newGrades = [...prev];
      let val =
        value === "" ? "" : Math.max(0, Math.min(10, parseFloat(value)));
      newGrades[index].scores[key] = val;

      const {
        attendance = 0,
        oral = 0,
        midterm = 0,
        final = 0,
        other = 0,
      } = newGrades[index].scores;
      if ([attendance, oral, midterm, final, other].every((v) => v !== "")) {
        newGrades[index].scores.total =
          Math.round(
            (attendance * 0.1 +
              oral * 0.1 +
              midterm * 0.3 +
              final * 0.4 +
              other * 0.1) *
              100
          ) / 100;
        const total = newGrades[index].scores.total;
        if (total >= 8.5) newGrades[index].letter = "A";
        else if (total >= 7) newGrades[index].letter = "B";
        else if (total >= 5.5) newGrades[index].letter = "C";
        else if (total >= 4) newGrades[index].letter = "D";
        else newGrades[index].letter = "F";

        newGrades[index].status = total >= 4 ? "Passed" : "Failed";
      }
      return newGrades;
    });
  };

  const handleSaveGrades = async () => {
    if (!selectedStudent) return;
    try {
      const classIds = [...new Set(grades.map((g) => g._id))];
      for (const classId of classIds) {
        const payload = grades
          .filter((g) => g._id === classId)
          .map((g) => ({
            studentId: selectedStudent._id,
            scores: g.scores,
          }));
        await axios.post(
          `http://localhost:5000/api/classsections/${classId}/scores`,
          payload
        );
      }
      toast.success("Cập nhật điểm thành công!");
      closeModal();
    } catch (err) {
      toast.error("Lỗi khi lưu điểm!");
      console.error(err);
    }
  };
  // hàm xử lý xuất excel
  const exportToExcel = () => {
    if (!students.length) return toast.error("Không có dữ liệu để xuất!");

    const wsData = filteredStudents.map((s, idx) => ({
      STT: idx + 1,
      "Mã SV": s.studentCode,
      "Họ tên": s.fullName,
      "Ngày sinh": s.dob ? new Date(s.dob).toLocaleDateString() : "",
      "Giới tính":
        s.gender === "male" ? "Nam" : s.gender === "female" ? "Nữ" : "",
      "Địa chỉ": s.address || "",
      Khoa: s.facultyId?.name || "",
      Ngành: s.majorId?.name || "",
      Lớp: s.className || "",
      "Khóa học": s.courseYear || "",
      Email: s.email || s.userId?.email || "",
      "Số điện thoại": s.phone || s.userId?.phone || "",
      Avatar: s.avatarUrl || "",
      "Hình CMND": s.idCardImages?.join(", "),
      "Hình bằng THPT": s.highSchoolDiplomaImages?.join(", "),
      "Ngày tạo": s.createdAt ? new Date(s.createdAt).toLocaleString() : "",
      "Ngày cập nhật": s.updatedAt
        ? new Date(s.updatedAt).toLocaleString()
        : "",
    }));

    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Danh sách sinh viên");
    XLSX.writeFile(wb, "Danh_sach_sinh_vien.xlsx");
  };
  // xuất pdf
  const exportToPDF = () => {
    if (!filteredStudents.length)
      return toast.error("Không có dữ liệu để xuất!");

    const tableBody = [
      ["STT", "Mã SV", "Họ tên", "Lớp", "Khoa", "Ngành", "Email", "SĐT"],
      ...filteredStudents.map((s, index) => [
        index + 1,
        s.studentCode ?? "",
        s.fullName ?? "",
        s.className ?? "",
        s.facultyId?.name ?? "",
        s.majorId?.name ?? "",
        s.email ?? s.userId?.email ?? "",
        s.phone ?? s.userId?.phone ?? "",
      ]),
    ];

    const docDefinition = {
      pageOrientation: "landscape",
      content: [
        { text: "DANH SÁCH SINH VIÊN", style: "header" },
        {
          table: {
            headerRows: 1,
            widths: ["auto", "auto", "*", "auto", "*", "*", "*", "auto"],
            body: tableBody,
          },
          layout: "lightHorizontalLines",
        },
      ],
      styles: {
        header: { fontSize: 18, bold: true, margin: [0, 0, 0, 20] },
        default: { fontSize: 10 },
      },
    };

    pdfMake.createPdf(docDefinition).download("Danh_sach_sinh_vien.pdf");
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-blue-700">
          📋 Danh sách sinh viên
        </h1>

        <div className="flex gap-3 items-center">
          <input
            type="text"
            placeholder="🔍 Tìm theo tên hoặc mã SV..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 w-64"
          />
          <button
            onClick={exportToExcel}
            className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            📥 Xuất Excel
          </button>
          <button
            onClick={exportToPDF}
            className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            📥 Xuất PDF
          </button>
          <Link
            to="/admin-dashboard/manager-student/add"
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            ➕ Thêm sinh viên
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto mt-4 shadow-lg rounded-lg">
        <table className="w-full text-gray-700 border-collapse">
          <thead className="bg-blue-100 text-left">
            <tr>
              <th className="border px-4 py-2">STT</th>
              <th className="border px-4 py-2">Mã SV</th>
              <th className="border px-4 py-2">Họ tên</th>
              <th className="border px-4 py-2">Lớp</th>
              <th className="border px-4 py-2">Khoa</th>
              <th className="border px-4 py-2">Ngành</th>
              <th className="border px-4 py-2">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-6 text-gray-500">
                  Không tìm thấy sinh viên nào.
                </td>
              </tr>
            ) : (
              filteredStudents.map((s, index) => (
                <tr key={s._id} className="hover:bg-gray-50 transition">
                  <td className="border px-4 py-2">{index + 1}</td>
                  <td className="border px-4 py-2">{s.studentCode}</td>
                  <td className="border px-4 py-2 font-medium">{s.fullName}</td>
                  <td className="border px-4 py-2">{s.className}</td>
                  <td className="border px-4 py-2">
                    {s.facultyId?.name || ""}
                  </td>
                  <td className="border px-4 py-2">{s.majorId?.name || ""}</td>
                  <td className="border px-4 py-2 flex gap-2">
                    <Link
                      to={`/admin-dashboard/manager-student/${s._id}`}
                      className="px-3 py-1 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
                    >
                      ✏️ Sửa
                    </Link>
                    <button
                      onClick={() => handleDelete(s._id)}
                      className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                    >
                      🗑 Xoá
                    </button>
                    <button
                      onClick={() => handleViewGrades(s)}
                      className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      📊 Xem điểm
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal điểm */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-20 z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-5xl relative animate-fade-in">
            <h2 className="text-xl font-bold mb-4 text-blue-700">
              Điểm của: {selectedStudent.fullName}
            </h2>
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300 transition text-lg"
            >
              ✖
            </button>

            {loadingGrades ? (
              <p className="text-center py-6">Đang tải dữ liệu...</p>
            ) : grades.length === 0 ? (
              <p className="text-center py-6 text-gray-500">
                Chưa có môn học nào
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-gray-700 border-collapse rounded-lg">
                  <thead className="bg-blue-50 text-gray-600">
                    <tr>
                      <th className="border px-3 py-2">Mã lớp</th>
                      <th className="border px-3 py-2">Môn học</th>
                      <th className="border px-3 py-2">Chuyên cần</th>
                      <th className="border px-3 py-2">Miệng</th>
                      <th className="border px-3 py-2">Giữa kỳ</th>
                      <th className="border px-3 py-2">Cuối kỳ</th>
                      <th className="border px-3 py-2">Khác</th>
                      <th className="border px-3 py-2">Tổng</th>
                      <th className="border px-3 py-2">Letter</th>
                      <th className="border px-3 py-2">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {grades.map((g, index) => (
                      <tr key={g._id} className="hover:bg-gray-50 transition">
                        <td className="border px-3 py-1 font-medium">
                          {g.classCode}
                        </td>
                        <td className="border px-3 py-1 font-medium">
                          {g.courseName}
                        </td>
                        {[
                          "attendance",
                          "oral",
                          "midterm",
                          "final",
                          "other",
                        ].map((key) => (
                          <td
                            key={key}
                            className="border px-2 py-1 text-center"
                          >
                            <input
                              type="number"
                              min={0}
                              max={10}
                              step={0.1}
                              value={g.scores[key] ?? ""}
                              onChange={(e) =>
                                handleScoreChange(index, key, e.target.value)
                              }
                              className="w-16 border rounded px-1 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                            />
                          </td>
                        ))}
                        <td className="border px-3 py-1 text-center font-bold">
                          {g.scores.total ?? "-"}
                        </td>
                        <td className="border px-3 py-1 text-center font-bold">
                          {g.letter ?? "-"}
                        </td>
                        <td
                          className={`border px-3 py-1 text-center font-bold ${
                            g.status === "Failed"
                              ? "text-red-600"
                              : "text-green-600"
                          }`}
                        >
                          {g.status ?? "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {grades.length > 0 && (
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleSaveGrades}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  💾 Lưu điểm
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
