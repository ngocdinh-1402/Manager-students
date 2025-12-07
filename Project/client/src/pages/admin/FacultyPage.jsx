import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PlusCircle, XCircle, Save, Search } from "lucide-react";

export default function FacultyPage() {
  const [faculties, setFaculties] = useState([]);
  const [filteredFaculties, setFilteredFaculties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [form, setForm] = useState({ name: "", code: "", description: "" });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // 📍 Lấy danh sách khoa
  const fetchFaculties = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/faculties");
      setFaculties(res.data);
      setFilteredFaculties(res.data);
    } catch (err) {
      toast.error("Không thể tải danh sách khoa");
    }
  };

  useEffect(() => {
    fetchFaculties();
  }, []);

  // 📍 Xử lý nhập liệu
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 📍 Tìm kiếm khoa
  useEffect(() => {
    const keyword = searchTerm.toLowerCase();
    const filtered = faculties.filter(
      (f) =>
        f.name.toLowerCase().includes(keyword) ||
        f.code.toLowerCase().includes(keyword) ||
        f.description?.toLowerCase().includes(keyword)
    );
    setFilteredFaculties(filtered);
  }, [searchTerm, faculties]);

  // 📍 Thêm hoặc Cập nhật khoa
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/faculties/${editingId}`, form);
        toast.success("Cập nhật khoa thành công");
      } else {
        await axios.post("http://localhost:5000/api/faculties", form);
        toast.success("Thêm khoa thành công");
      }
      setForm({ name: "", code: "", description: "" });
      setEditingId(null);
      setShowForm(false);
      fetchFaculties();
    } catch (err) {
      toast.error("Lỗi khi lưu khoa");
    }
  };

  // 📍 Chọn khoa để sửa
  const handleEdit = (faculty) => {
    setForm({
      name: faculty.name,
      code: faculty.code,
      description: faculty.description,
    });
    setEditingId(faculty._id);
    setShowForm(true);
  };

  // 📍 Xoá khoa
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xoá khoa này?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/faculties/${id}`);
      toast.success("Xoá khoa thành công");
      fetchFaculties();
    } catch (err) {
      toast.error("Lỗi khi xoá khoa");
    }
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-blue-700">🏫 Quản lý Khoa</h1>
          <p className="text-gray-600 mt-1">
            Thêm, sửa, xoá và tìm kiếm thông tin các khoa trong trường.
          </p>
        </div>

        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setForm({ name: "", code: "", description: "" });
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
        >
          <PlusCircle className="w-4 h-4 mr-2" />
          {showForm ? "Đóng form" : "Thêm khoa"}
        </Button>
      </div>

      {/* Form thêm / sửa */}
      {showForm && (
        <Card className="border shadow-md">
          <CardHeader>
            <CardTitle>{editingId ? "Cập nhật khoa" : "Thêm khoa mới"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Tên khoa</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Nhập tên khoa"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="code">Mã khoa</Label>
                <Input
                  id="code"
                  name="code"
                  placeholder="Nhập mã khoa"
                  value={form.code}
                  onChange={handleChange}
                />
              </div>
              <div>
                <Label htmlFor="description">Mô tả</Label>
                <Input
                  id="description"
                  name="description"
                  placeholder="Mô tả khoa"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>
              <div className="flex space-x-3">
                <Button type="submit" className="flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  {editingId ? "Lưu thay đổi" : "Thêm mới"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() => {
                    setForm({ name: "", code: "", description: "" });
                    setEditingId(null);
                    setShowForm(false);
                  }}
                >
                  <XCircle className="w-4 h-4" />
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Bộ lọc + tìm kiếm */}
      <Card className="border shadow-md">
        <CardContent className="flex flex-col md:flex-row justify-between md:items-center gap-4 p-4">
          <div className="relative w-full md:w-1/2">
            {/* <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" /> */}
            <Input
              placeholder="🔍 Tìm theo tên, mã hoặc mô tả khoa..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <p className="text-gray-500 text-sm">
            Tổng số:{" "}
            <span className="font-semibold text-blue-600">
              {filteredFaculties.length}
            </span>{" "}
            khoa
          </p>
        </CardContent>
      </Card>

      {/* Danh sách khoa */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Danh sách khoa</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <table className="w-full border border-gray-200 rounded-md overflow-hidden">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="border px-3 py-2">STT</th>
                <th className="border px-3 py-2">Tên khoa</th>
                <th className="border px-3 py-2">Mã khoa</th>
                <th className="border px-3 py-2">Mô tả</th>
                <th className="border px-3 py-2 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredFaculties.map((f,i) => (
                <tr key={f._id} className="hover:bg-gray-50 transition">
                  <td className="border px-3 py-2">{i+1}</td>
                  <td className="border px-3 py-2">{f.name}</td>
                  <td className="border px-3 py-2">{f.code}</td>
                  <td className="border px-3 py-2">{f.description}</td>
                  <td className="border px-3 py-2 text-center">
                    <div className="flex justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-blue-600 border-blue-200 hover:bg-blue-50"
                        onClick={() => handleEdit(f)}
                      >
                        ✏️ Sửa
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => handleDelete(f._id)}
                      >
                        🗑️ Xoá
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredFaculties.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-gray-500">
                    Không có khoa nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
