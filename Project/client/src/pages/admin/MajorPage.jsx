import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Search } from "lucide-react";

export default function MajorPage() {
  const [majors, setMajors] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
    facultyId: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // 📍 Lấy danh sách ngành
  const fetchMajors = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/majors");
      setMajors(res.data);
    } catch {
      toast.error("Không thể tải danh sách ngành");
    }
  };

  // 📍 Lấy danh sách khoa
  const fetchFaculties = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/faculties");
      setFaculties(res.data);
    } catch {
      toast.error("Không thể tải danh sách khoa");
    }
  };

  useEffect(() => {
    fetchMajors();
    fetchFaculties();
  }, []);

  // 📍 Xử lý nhập liệu
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSelectFaculty = (value) => setForm({ ...form, facultyId: value });

  // 📍 Lưu ngành
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/majors/${editingId}`, form);
        toast.success("Cập nhật ngành thành công");
      } else {
        await axios.post("http://localhost:5000/api/majors", form);
        toast.success("Thêm ngành thành công");
      }
      setForm({ name: "", code: "", description: "", facultyId: "" });
      setEditingId(null);
      setShowForm(false);
      fetchMajors();
    } catch {
      toast.error("Lỗi khi lưu ngành");
    }
  };

  // 📍 Sửa ngành
  const handleEdit = (m) => {
    setForm({
      name: m.name,
      code: m.code,
      description: m.description,
      facultyId: m.facultyId?._id || "",
    });
    setEditingId(m._id);
    setShowForm(true);
  };

  // 📍 Xóa ngành
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xoá ngành này?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/majors/${id}`);
      toast.success("Xoá ngành thành công");
      fetchMajors();
    } catch {
      toast.error("Lỗi khi xoá ngành");
    }
  };

  // 📍 Lọc ngành theo từ khóa
  const filteredMajors = majors.filter((m) => {
    const term = searchTerm.toLowerCase();
    return (
      m.name.toLowerCase().includes(term) ||
      m.code.toLowerCase().includes(term) ||
      m.facultyId?.name?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-6 space-y-6">
      {/* Tiêu đề và nút thêm */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">🎓 Quản lý Ngành</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Đóng form" : "➕ Thêm ngành mới"}
        </Button>
      </div>

      {/* Form thêm / sửa */}
      {showForm && (
        <Card className="shadow-lg border border-gray-200">
          <CardHeader>
            <CardTitle>{editingId ? "✏️ Cập nhật ngành" : "➕ Thêm ngành mới"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Tên ngành</Label>
                <Input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Công nghệ thông tin"
                  required
                />
              </div>
              <div>
                <Label>Mã ngành</Label>
                <Input name="code" value={form.code} onChange={handleChange} placeholder="CNTT01" />
              </div>
              <div>
                <Label>Khoa</Label>
                <Select value={form.facultyId} onValueChange={handleSelectFaculty}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn khoa" />
                  </SelectTrigger>
                  <SelectContent>
                    {faculties.map((f) => (
                      <SelectItem key={f._id} value={f._id}>
                        {f.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mô tả</Label>
                <Input
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Nhập mô tả ngắn..."
                />
              </div>

              <div className="col-span-full flex gap-3 mt-3">
                <Button type="submit">{editingId ? "Cập nhật" : "Thêm mới"}</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setForm({ name: "", code: "", description: "", facultyId: "" });
                    setEditingId(null);
                    setShowForm(false);
                  }}
                >
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Bộ lọc tìm kiếm */}
      <div className="flex items-center gap-3">
        <div className="relative w-full md:w-1/3">
          {/* <Search className="absolute left-3 top-2.5 text-gray-400" size={18} /> */}
          <Input
            placeholder="🔍 Tìm kiếm ngành, mã hoặc khoa..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Danh sách ngành */}
      <Card className="shadow-lg border border-gray-200">
        <CardContent className="p-4">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">
            Danh sách ngành ({filteredMajors.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 text-sm">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-700">
                  <th className="border px-3 py-2">STT</th>
                  <th className="border px-3 py-2">Tên ngành</th>
                  <th className="border px-3 py-2">Mã ngành</th>
                  <th className="border px-3 py-2">Khoa</th>
                  <th className="border px-3 py-2">Mô tả</th>
                  <th className="border px-3 py-2 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredMajors.length > 0 ? (
                  filteredMajors.map((m,i) => (
                    <tr key={m._id} className="hover:bg-gray-50">
                      <td className="border px-3 py-2">{i+1}</td>
                      <td className="border px-3 py-2">{m.name}</td>
                      <td className="border px-3 py-2">{m.code}</td>
                      <td className="border px-3 py-2">{m.facultyId?.name || "—"}</td>
                      <td className="border px-3 py-2">{m.description}</td>
                      <td className="border px-3 py-2">
                        <div className="flex justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-blue-600 border-blue-200 hover:bg-blue-50"
                            onClick={() => handleEdit(m)}
                          >
                            ✏️ Sửa
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => handleDelete(m._id)}
                          >
                            🗑 Xóa
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-gray-500">
                      Không tìm thấy ngành phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
