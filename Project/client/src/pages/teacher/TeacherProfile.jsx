import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Edit, User, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function TeacherProfile() {
  const [teacher, setTeacher] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    degree: "",
  });
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const fetched = useRef(false); // ✅ chống gọi lại useEffect

  const user = JSON.parse(sessionStorage.getItem("user"));

  useEffect(() => {
    if (!user || fetched.current) return; // ✅ chỉ gọi 1 lần
    fetched.current = true;

    const fetchTeacher = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/teachers`);
        const teacherData = res.data.find(
          (t) => t.userId && (t.userId._id === user.id || t.userId === user.id)
        );

        if (!teacherData) {
          toast.error("Không tìm thấy thông tin giảng viên!");
          setTeacher(null);
        } else {
          setTeacher(teacherData);
          setFormData({
            fullName: teacherData.fullName || "",
            email: teacherData.email || "",
            phone: teacherData.phone || "",
            address: teacherData.address || "",
            degree: teacherData.degree || "",
          });
        }
      } catch (err) {
        console.error(err);
        toast.error("Lỗi khi tải thông tin giảng viên!");
      } finally {
        setLoading(false);
      }
    };

    fetchTeacher();
  }, [user?.id]);

  // 🔹 Cập nhật hồ sơ
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!teacher?._id) return toast.error("Không tìm thấy giảng viên để cập nhật.");

    try {
      await axios.put(`http://localhost:5000/api/teachers/${teacher._id}`, formData);
      toast.success("Cập nhật thông tin thành công!");
      setTeacher((prev) => ({ ...prev, ...formData }));
      setOpen(false);

      // Cập nhật sessionStorage (nếu cần)
      const updatedUser = { ...user, email: formData.email, phone: formData.phone };
      sessionStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi cập nhật thông tin!");
    }
  };

  // 🔹 UI
  if (loading)
    return (
      <div className="flex items-center justify-center h-64 text-gray-600">
        <Loader2 className="animate-spin mr-2 text-indigo-600" /> Đang tải thông tin...
      </div>
    );

  if (!teacher)
    return (
      <div className="text-center text-gray-500 mt-10">
        Không tìm thấy thông tin giảng viên.
      </div>
    );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-indigo-600 mb-6 text-center">
        Hồ sơ giảng viên
      </h1>

      <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 border border-gray-100">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-3xl font-bold shadow-sm">
            {teacher.fullName ? teacher.fullName[0].toUpperCase() : <User className="w-10 h-10" />}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 space-y-2 w-full">
          <p><span className="font-medium text-gray-700">👤 Họ tên:</span> {teacher.fullName}</p>
          <p><span className="font-medium text-gray-700">🎓 Bằng cấp:</span> {teacher.degree || "-"}</p>
          <p><span className="font-medium text-gray-700">📧 Email:</span> {teacher.email}</p>
          <p><span className="font-medium text-gray-700">📞 Điện thoại:</span> {teacher.phone || "-"}</p>
          <p><span className="font-medium text-gray-700">🏠 Địa chỉ:</span> {teacher.address || "-"}</p>
          <p><span className="font-medium text-gray-700">🏫 Khoa:</span> {teacher.facultyId?.name || "-"}</p>
        </div>

        {/* Drawer chỉnh sửa */}
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild>
            <Button
              variant="outline"
              className="flex items-center gap-2 border-indigo-500 text-indigo-600 hover:bg-indigo-50"
            >
              <Edit className="w-4 h-4" /> Chỉnh sửa
            </Button>
          </DrawerTrigger>

          <DrawerContent className="max-w-md mx-auto p-4 rounded-t-2xl">
            <DrawerHeader>
              <DrawerTitle className="text-indigo-600 text-lg">
                ✏️ Cập nhật thông tin giảng viên
              </DrawerTitle>
            </DrawerHeader>

            <form onSubmit={handleSubmit} className="space-y-4 p-2">
              {["fullName", "email", "phone", "address", "degree"].map((field) => (
                <div key={field}>
                  <label className="block mb-1 font-medium text-gray-700 capitalize">
                    {field === "fullName"
                      ? "Họ và tên"
                      : field === "email"
                      ? "Email"
                      : field === "phone"
                      ? "Số điện thoại"
                      : field === "address"
                      ? "Địa chỉ"
                      : "Bằng cấp"}
                  </label>
                  <input
                    type="text"
                    className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-indigo-400"
                    value={formData[field]}
                    onChange={(e) =>
                      setFormData({ ...formData, [field]: e.target.value })
                    }
                    required={field !== "address"}
                  />
                </div>
              ))}
              <Button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Lưu thay đổi
              </Button>
            </form>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  );
}
