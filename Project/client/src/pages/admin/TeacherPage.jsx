import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TeacherForm from "../../components/admin/FormTeacher";
import TeacherTable from "../../components/admin/TeacherTable";
import * as XLSX from "xlsx";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = pdfFonts.vfs;
export default function TeacherPage() {
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [majors, setMajors] = useState([]);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterFaculty, setFilterFaculty] = useState("all");
  const [filterMajor, setFilterMajor] = useState("all");
  const exportToExcel = () => {
    if (!filteredTeachers.length) return toast.error("Không có dữ liệu!");

    const wsData = filteredTeachers.map((t, idx) => ({
      STT: idx + 1,
      "Mã GV": t.teacherCode,
      "Họ tên": t.fullName,
      "Ngày sinh": t.dob ? new Date(t.dob).toLocaleDateString() : "",
      "Giới tính": t.gender === "male" ? "Nam" : "Nữ",
      Email: t.email || t.userId?.email,
      "Số điện thoại": t.phone || t.userId?.phone,
      Khoa: t.facultyId?.name || "",
      Ngành: (t.majorIds || []).map((m) => m.name).join(", "),
      "Địa chỉ": t.address || "",
    }));

    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Giang_vien");
    XLSX.writeFile(wb, "Danh_sach_giang_vien.xlsx");
  };
  const exportToPDF = () => {
    if (!filteredTeachers.length) return toast.error("Không có dữ liệu!");

    const tableBody = [
      ["STT", "Mã GV", "Họ tên", "Khoa", "Ngành", "Email", "SĐT"],
      ...filteredTeachers.map((t, idx) => [
        idx + 1,
        t.teacherCode || "",
        t.fullName || "",
        t.facultyId?.name || "",
        (t.majorIds || []).map((m) => m.name).join(", "),
        t.email || t.userId?.email || "",
        t.phone || t.userId?.phone || "",
      ]),
    ];

    const docDefinition = {
      pageOrientation: "landscape",
      content: [
        { text: "DANH SÁCH GIẢNG VIÊN", style: "header" },
        {
          table: {
            headerRows: 1,
            widths: ["auto", "auto", "*", "*", "*", "*", "auto"],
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

    pdfMake.createPdf(docDefinition).download("Danh_sach_giang_vien.pdf");
  };
  // 📦 Lấy dữ liệu ban đầu
  const fetchData = async () => {
    try {
      const [teacherRes, facultyRes, majorRes] = await Promise.all([
        axios.get("http://localhost:5000/api/teachers"),
        axios.get("http://localhost:5000/api/faculties"),
        axios.get("http://localhost:5000/api/majors"),
      ]);
      setTeachers(teacherRes.data);
      setFilteredTeachers(teacherRes.data);
      setFaculties(facultyRes.data);
      setMajors(majorRes.data);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải dữ liệu");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🔍 Lọc theo tìm kiếm + khoa + ngành
  useEffect(() => {
    let data = teachers;

    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      data = data.filter(
        (t) =>
          t.fullName?.toLowerCase().includes(lower) ||
          t.email?.toLowerCase().includes(lower) ||
          t.teacherCode?.toLowerCase().includes(lower)
      );
    }

    if (filterFaculty !== "all") {
      data = data.filter((t) => t.facultyId?._id === filterFaculty);
    }

    if (filterMajor !== "all") {
      data = data.filter((t) => t.majorId?._id === filterMajor);
    }

    setFilteredTeachers(data);
  }, [searchTerm, filterFaculty, filterMajor, teachers]);

  // 💾 Lưu giảng viên
  const handleSave = async (data) => {
    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/teachers/${editingId}`,
          data
        );
        toast.success("Cập nhật giảng viên thành công");
      } else {
        await axios.post("http://localhost:5000/api/teachers", data);
        toast.success("Thêm giảng viên thành công");
      }
      setOpen(false);
      setEditingId(null);
      fetchData();
    } catch (err) {
      toast.error(
        "Lỗi khi lưu giảng viên: " + (err.response?.data?.error || err.message)
      );
    }
  };

  const handleEdit = (teacher) => {
    setForm(teacher);
    setEditingId(teacher._id);
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xoá giảng viên này?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/teachers/${id}`);
      toast.success("Xoá giảng viên thành công");
      fetchData();
    } catch {
      toast.error("Lỗi khi xoá giảng viên");
    }
  };

  // 🖼 Giao diện
  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-blue-700">
            👩‍🏫 Quản lý Giảng viên
          </h1>
          <p className="text-gray-600 mt-1">
            Xem, thêm, chỉnh sửa và tìm kiếm thông tin giảng viên.
          </p>
        </div>

        {/* NHÓM NÚT BÊN PHẢI */}
        <div className="flex gap-3">
          {/* Nút mở dialog */}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingId(null);
                  setForm(null);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                ➕ Thêm giảng viên
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "Cập nhật giảng viên" : "Thêm giảng viên"}
                </DialogTitle>
              </DialogHeader>

              <TeacherForm
                faculties={faculties}
                majors={majors}
                defaultValues={form}
                onSave={handleSave}
                onCancel={() => setOpen(false)}
              />
            </DialogContent>
          </Dialog>

          {/* Các nút Excel & PDF */}
          <Button
            onClick={exportToExcel}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            📥 Xuất Excel
          </Button>

          <Button
            onClick={exportToPDF}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            📥 Xuất PDF
          </Button>
        </div>
      </div>

      {/* Bộ lọc */}
      <Card className="px-4 shadow-md">
        <h3 className="">Tìm kiếm</h3>
        <Input
          placeholder="🔍 Tìm theo tên, email hoặc mã GV..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-90 px-4"
        />
        <p className="text-gray-500 text-sm">
          Tổng số:{" "}
          <span className="font-semibold text-blue-600">
            {filteredTeachers.length}
          </span>{" "}
          giảng viên
        </p>
      </Card>

      {/* Bảng danh sách */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Danh sách giảng viên</CardTitle>
        </CardHeader>
        <CardContent>
          <TeacherTable
            teachers={filteredTeachers}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </CardContent>
      </Card>
    </div>
  );
}
