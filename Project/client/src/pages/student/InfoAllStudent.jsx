import { useState, useEffect } from "react";
import axios from "axios";
import Meta from "../../components/Meta";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";

export default function InfoAllStudent() {
  const [student, setStudent] = useState(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const exportToPDF = () => {
    if (!student) return toast.error("Không có dữ liệu để xuất!");

    const docDefinition = {
      pageOrientation: "portrait",
      content: [
        { text: "THÔNG TIN SINH VIÊN", style: "header" },

        {
          style: "section",
          table: {
            widths: ["30%", "70%"],
            body: [
              ["MSSV", student.studentCode],
              ["Họ tên", student.fullName],
              [
                "Ngày sinh",
                student.dob ? new Date(student.dob).toLocaleDateString() : "",
              ],
              [
                "Giới tính",
                student.gender === "male"
                  ? "Nam"
                  : student.gender === "female"
                  ? "Nữ"
                  : "",
              ],
              ["Địa chỉ", student.address || ""],
              ["Lớp học", student.className || ""],
              ["Khóa học", `${student.courseYear} – ${student.courseYear + 4}`],
              ["Khoa", student.facultyId?.name || ""],
              ["Ngành", student.majorId?.name || ""],
            ],
          },
        },

        { text: "Thông tin liên hệ", style: "subheader" },
        {
          style: "section",
          table: {
            widths: ["30%", "70%"],
            body: [
              ["Số điện thoại", student.phone || student.userId?.phone || ""],
              ["Email", student.email || student.userId?.email || ""],
            ],
          },
        },

        { text: "Thông tin tài khoản", style: "subheader" },
        {
          style: "section",
          table: {
            widths: ["30%", "70%"],
            body: [
              ["Username", student.userId?.username || ""],
              ["Email", student.userId?.email || ""],
              ["Phone", student.userId?.phone || ""],
            ],
          },
        },

        { text: "Ngày tạo & cập nhật", style: "subheader" },
        {
          style: "section",
          table: {
            widths: ["30%", "70%"],
            body: [
              [
                "Ngày tạo",
                student.createdAt
                  ? new Date(student.createdAt).toLocaleString()
                  : "",
              ],
              [
                "Ngày cập nhật",
                student.updatedAt
                  ? new Date(student.updatedAt).toLocaleString()
                  : "",
              ],
            ],
          },
        },
      ],

      styles: {
        header: {
          fontSize: 20,
          bold: true,
          alignment: "center",
          margin: [0, 0, 0, 20],
        },
        subheader: {
          fontSize: 14,
          bold: true,
          margin: [0, 20, 0, 8],
        },
        section: {
          fontSize: 11,
          margin: [0, 0, 0, 10],
        },
      },
    };

    pdfMake
      .createPdf(docDefinition)
      .download(`Thong_tin_sinh_vien_${student.studentCode}.pdf`);
  };
  // Lấy thông tin sinh viên khi vào trang
  useEffect(() => {
    const storedProfile = sessionStorage.getItem("user");
    if (!storedProfile) return;

    const data = JSON.parse(storedProfile);
    const studentId = data._id || data.id;

    if (!studentId) return;

    const fetchStudent = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/students/by-user/${studentId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setStudent(res.data.data);
      } catch (err) {
        console.error("Error fetching student info:", err);
      }
    };

    fetchStudent();
  }, []);

  if (!student) return <p>Đang tải thông tin sinh viên...</p>;

  // Xử lý đổi mật khẩu
  const handleChangePassword = async () => {
    if (!password.trim()) {
      toast.error("Vui lòng nhập mật khẩu mới!");
      return;
    }

    setLoading(true);
    try {
      await axios.put(
        `http://localhost:5000/api/students/${student._id}`,
        {
          userId: {
            username: student.userId?.username,
            email: student.userId?.email,
            password: password,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success("Đổi mật khẩu thành công!");
      setPassword("");
      setChangingPassword(false);
    } catch (err) {
      console.error(err);
      toast.error("Đổi mật khẩu thất bại!");
    } finally {
      setLoading(false);
    }
  };

  // --- Xuất thông tin sinh viên ra Excel ---
  const exportToExcel = () => {
    if (!student) return toast.error("Không có dữ liệu để xuất!");

    const wsData = [
      {
        MSSV: student.studentCode,
        "Họ tên": student.fullName,
        "Ngày sinh": student.dob
          ? new Date(student.dob).toLocaleDateString()
          : "",
        "Giới tính":
          student.gender === "male"
            ? "Nam"
            : student.gender === "female"
            ? "Nữ"
            : "",
        "Nơi sinh / Địa chỉ": student.address || "",
        Lớp: student.className || "",
        "Khóa học": student.courseYear || "",
        Ngành: student.majorId?.name || "",
        Khoa: student.facultyId?.name || "",
        Email: student.email || student.userId?.email || "",
        "Số điện thoại": student.phone || student.userId?.phone || "",
        "Avatar URL": student.avatarUrl || "",
        "Hình CMND": student.idCardImages?.join(", ") || "",
        "Hình bằng THPT": student.highSchoolDiplomaImages?.join(", ") || "",
        "Ngày tạo": student.createdAt
          ? new Date(student.createdAt).toLocaleString()
          : "",
        "Ngày cập nhật": student.updatedAt
          ? new Date(student.updatedAt).toLocaleString()
          : "",
      },
    ];

    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Thông tin sinh viên");
    XLSX.writeFile(wb, `Thong_tin_sinh_vien_${student.studentCode}.xlsx`);
  };

  return (
    <div className="p-6 space-y-6 text-black">
      <Meta
        title="Thông tin chung sinh viên"
        description="Thông tin chung sinh viên"
      />

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-700">
          Thông tin sinh viên
        </h1>
        <button
          onClick={exportToExcel}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm"
        >
          📥 Xuất Excel
        </button>
        <button
          onClick={exportToPDF}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm"
        >
          📄 Xuất PDF
        </button>
      </div>

      {/* Box 1 - Thông tin học vấn */}
      <div className="bg-white shadow rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">Thông tin học vấn</h2>
        <div className="flex gap-6">
          <img
            src={
              student.avatarUrl ||
              "https://tse2.mm.bing.net/th?id=OIF.QvsTk5g6jP9wjsRNDk%2fhfA&pid=Api&P=0&h=220"
            }
            alt="avatar"
            className="w-28 h-28 rounded-full border"
          />
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <p>
              <strong>MSSV:</strong> {student.studentCode}
            </p>
            <p>
              <strong>Họ tên:</strong> {student.fullName}
            </p>
            <p>
              <strong>Giới tính:</strong> {student.gender}
            </p>
            <p>
              <strong>Ngày sinh:</strong>{" "}
              {new Date(student.dob).toLocaleDateString()}
            </p>
            <p>
              <strong>Nơi sinh:</strong> {student.address}
            </p>
            <p>
              <strong>Lớp học:</strong> {student.className}
            </p>
            <p>
              <strong>Khoá học:</strong> {student.courseYear} -{" "}
              {student.courseYear + 4}
            </p>
            <p>
              <strong>Ngành:</strong> {student.majorId?.name}
            </p>
          </div>
        </div>
      </div>

      {/* Box 2 - Thông tin cá nhân */}
      <div className="bg-white shadow rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">Thông tin cá nhân</h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
          <p>
            <strong>Số điện thoại:</strong> {student.phone}
          </p>
          <p>
            <strong>Email:</strong> {student.email}
          </p>
          <p>
            <strong>Địa chỉ:</strong> {student.address}
          </p>
        </div>
      </div>

      {/* Box 3 - Thông tin tài khoản + Đổi mật khẩu */}
      <div className="bg-white shadow rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Thông tin tài khoản</h2>
          {!changingPassword && (
            <button
              onClick={() => setChangingPassword(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
            >
              Đổi mật khẩu
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
          <p>
            <strong>Username:</strong> {student.userId?.username}
          </p>
          <p>
            <strong>Email:</strong> {student.userId?.email}
          </p>
          <p>
            <strong>Phone:</strong> {student.userId?.phone}
          </p>
        </div>

        {changingPassword && (
          <div className="mt-4 space-y-3">
            <input
              type="password"
              placeholder="Nhập mật khẩu mới"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border p-2 rounded-md w-64"
            />
            <div className="space-x-3">
              <button
                onClick={handleChangePassword}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm"
              >
                {loading ? "Đang lưu..." : "Lưu mật khẩu"}
              </button>
              <button
                onClick={() => {
                  setChangingPassword(false);
                  setPassword("");
                }}
                className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded-md text-sm"
              >
                Hủy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
