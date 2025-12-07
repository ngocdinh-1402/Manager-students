import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";

export default function TeacherAdmissionForm() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const [faculties, setFaculties] = useState([]);
  const [majors, setMajors] = useState([]);
  const [filteredMajors, setFilteredMajors] = useState([]);

  // 🧭 Lấy danh sách khoa & ngành
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fac, maj] = await Promise.all([
          axios.get("http://localhost:5000/api/faculties"),
          axios.get("http://localhost:5000/api/majors"),
        ]);
        setFaculties(fac.data);
        setMajors(maj.data);
      } catch (err) {
        console.error(err);
        toast.error("Không thể tải dữ liệu khoa hoặc ngành!");
      }
    };
    fetchData();
  }, []);

  // 🧠 Theo dõi khoa được chọn
  const selectedFaculty = watch("facultyId");

 useEffect(() => {
  if (selectedFaculty) {
    const filtered = majors.filter(
      (m) => m.facultyId?._id === selectedFaculty
    );
    setFilteredMajors(filtered);
    setValue("majorIds", []); // Reset ngành khi đổi khoa
  } else {
    setFilteredMajors([]);
  }
}, [selectedFaculty, majors, setValue]);

  console.log("Majors:", majors);
  console.log("Selected faculty:", selectedFaculty);

  // 📩 Gửi form
  const onSubmit = async (data) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/teacher-admissions/apply",
        data
      );
      toast.success(res.data.message || "Đăng ký thành công!");
      reset();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Có lỗi xảy ra khi nộp hồ sơ!");
    }
  };

  const inputClass =
    "w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400";
  const errorClass = "text-red-500 text-sm mt-1";

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-lg mt-10 pt-[100px]">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-600">
        Đăng ký giảng viên
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* ================= Thông tin cá nhân ================= */}
        <section className="p-4 bg-gray-50 rounded-md shadow-inner">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">
            Thông tin cá nhân
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Họ tên */}
            <div>
              <label className="block font-medium mb-1">Họ và tên *</label>
              <input
                {...register("fullName", { required: "Vui lòng nhập họ và tên" })}
                className={inputClass}
              />
              {errors.fullName && (
                <p className={errorClass}>{errors.fullName.message}</p>
              )}
            </div>

            {/* Giới tính */}
            <div>
              <label className="block font-medium mb-1">Giới tính *</label>
              <select
                {...register("gender", { required: "Vui lòng chọn giới tính" })}
                className={inputClass}
              >
                <option value="">-- Chọn giới tính --</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
              {errors.gender && (
                <p className={errorClass}>{errors.gender.message}</p>
              )}
            </div>

            {/* Ngày sinh */}
            <div>
              <label className="block font-medium mb-1">Ngày sinh *</label>
              <input
                type="date"
                {...register("dob", { required: "Vui lòng chọn ngày sinh" })}
                className={inputClass}
              />
              {errors.dob && <p className={errorClass}>{errors.dob.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block font-medium mb-1">Email *</label>
              <input
                type="email"
                {...register("email", {
                  required: "Vui lòng nhập email",
                  pattern: { value: /^\S+@\S+$/i, message: "Email không hợp lệ" },
                })}
                className={inputClass}
              />
              {errors.email && (
                <p className={errorClass}>{errors.email.message}</p>
              )}
            </div>

            {/* Số điện thoại */}
            <div>
              <label className="block font-medium mb-1">Số điện thoại *</label>
              <input
                type="tel"
                {...register("phone", {
                  required: "Vui lòng nhập số điện thoại",
                  pattern: {
                    value: /^[0-9]{9,11}$/,
                    message: "Số điện thoại không hợp lệ",
                  },
                })}
                className={inputClass}
              />
              {errors.phone && (
                <p className={errorClass}>{errors.phone.message}</p>
              )}
            </div>

            {/* Địa chỉ */}
            <div>
              <label className="block font-medium mb-1">Địa chỉ *</label>
              <input
                {...register("address", { required: "Vui lòng nhập địa chỉ" })}
                className={inputClass}
              />
              {errors.address && (
                <p className={errorClass}>{errors.address.message}</p>
              )}
            </div>
          </div>
        </section>

        {/* ================= Thông tin chuyên môn ================= */}
        <section className="p-4 bg-gray-50 rounded-md shadow-inner">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">
            Thông tin chuyên môn
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Trình độ học vấn */}
            <div>
              <label className="block font-medium mb-1">Trình độ học vấn *</label>
              <select
                {...register("degree", { required: "Vui lòng chọn trình độ" })}
                className={inputClass}
              >
                <option value="">-- Chọn trình độ --</option>
                <option value="Cử nhân">Cử nhân</option>
                <option value="Thạc sĩ">Thạc sĩ</option>
                <option value="Tiến sĩ">Tiến sĩ</option>
              </select>
              {errors.degree && (
                <p className={errorClass}>{errors.degree.message}</p>
              )}
            </div>

            {/* Khoa */}
            <div>
              <label className="block font-medium mb-1">Khoa *</label>
              <select
                {...register("facultyId", { required: "Vui lòng chọn khoa" })}
                className={inputClass}
              >
                <option value="">-- Chọn khoa --</option>
                {faculties.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name}
                  </option>
                ))}
              </select>
              {errors.facultyId && (
                <p className={errorClass}>{errors.facultyId.message}</p>
              )}
            </div>

            {/* Ngành giảng dạy */}
            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Ngành giảng dạy *</label>
              <select
                multiple
                {...register("majorIds", {
                  required: "Vui lòng chọn ít nhất một ngành",
                })}
                className={`${inputClass} h-32`}
                disabled={!selectedFaculty} // ⛔ Chưa chọn khoa thì disable
              >
                {filteredMajors.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
              {errors.majorIds && (
                <p className={errorClass}>{errors.majorIds.message}</p>
              )}
              <p className="text-gray-500 text-sm mt-1">
                Giữ Ctrl (Windows) hoặc Command (Mac) để chọn nhiều ngành.
              </p>
            </div>
          </div>
        </section>

        {/* ================= Nút nộp hồ sơ ================= */}
        <div className="text-center">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition duration-200"
          >
            Nộp hồ sơ
          </button>
        </div>
      </form>
    </div>
  );
}
