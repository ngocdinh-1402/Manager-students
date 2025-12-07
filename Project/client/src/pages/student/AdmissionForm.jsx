import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';  // Đảm bảo đã cài đặt
import * as XLSX from 'xlsx';
import { Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';

export default function AdmissionForm() {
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
  const [idCardImages, setIdCardImages] = useState([]);
  const [diplomaImages, setDiplomaImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const selectedFacultyId = watch("facultyId");

  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  // Lấy dữ liệu khoa và ngành
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resFaculties, resMajors] = await Promise.all([
          axios.get("http://localhost:5000/api/faculties"),
          axios.get("http://localhost:5000/api/majors"),
        ]);
        setFaculties(resFaculties.data);
        setMajors(resMajors.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  // Lọc ngành theo khoa được chọn
  const filteredMajors = selectedFacultyId
    ? majors.filter((m) => m.facultyId._id === selectedFacultyId)
    : [];

  // Reset ngành khi đổi khoa
  useEffect(() => {
    setValue("majorId", "");
  }, [selectedFacultyId, setValue]);

  const handleImageUpload = async (event, type) => {
    const files = event.target.files;
    if (!files.length) return;

    const formData = new FormData();
    for (const file of files) formData.append("images", file);

    try {
      setUploading(true);
      const res = await axios.post("http://localhost:5000/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (type === "idCard") setIdCardImages(res.data.images);
      if (type === "diploma") setDiplomaImages(res.data.images);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        idCardImages,
        highSchoolDiplomaImages: diplomaImages,
      };
      const res = await axios.post("http://localhost:5000/api/admissions/apply", payload);
     toast.success(res.data.message);
      reset();
      setIdCardImages([]);
      setDiplomaImages([]);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const inputClass =
    "w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400";
  const errorClass = "text-red-500 text-sm mt-1";

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-lg mt-10 pt-[100px]">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-600">
        Đăng ký tuyển sinh
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <section className="p-4 bg-gray-50 rounded-md shadow-inner">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">
            Thông tin sinh viên
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">Họ tên *</label>
              <input {...register("fullName", { required: "Vui lòng nhập họ tên" })} className={inputClass} />
              {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Giới tính *</label>
              <select {...register("gender", { required: "Vui lòng chọn giới tính" })} className={inputClass}>
                <option value="">-- Chọn giới tính --</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
              {errors.gender && <p className={errorClass}>{errors.gender.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Ngày sinh *</label>
              <input type="date" {...register("dob", { required: "Vui lòng chọn ngày sinh" })} className={inputClass} />
              {errors.dob && <p className={errorClass}>{errors.dob.message}</p>}
            </div>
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
              {errors.email && <p className={errorClass}>{errors.email.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Số điện thoại *</label>
              <input
                type="tel"
                {...register("phone", {
                  required: "Vui lòng nhập số điện thoại",
                  pattern: { value: /^[0-9]{9,11}$/, message: "Số điện thoại không hợp lệ" },
                })}
                className={inputClass}
              />
              {errors.phone && <p className={errorClass}>{errors.phone.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Số CMND/CCCD *</label>
              <input {...register("identityNumber", { required: "Vui lòng nhập số CCCD" })} className={inputClass} />
              {errors.identityNumber && <p className={errorClass}>{errors.identityNumber.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Tỉnh/TP trường THPT *</label>
              <input {...register("highSchoolProvince", { required: "Vui lòng nhập tỉnh" })} className={inputClass} />
              {errors.highSchoolProvince && <p className={errorClass}>{errors.highSchoolProvince.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Tên trường THPT *</label>
              <input {...register("highSchoolName", { required: "Vui lòng nhập tên trường" })} className={inputClass} />
              {errors.highSchoolName && <p className={errorClass}>{errors.highSchoolName.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Năm tốt nghiệp *</label>
              <input
                type="number"
                {...register("graduationYear", { required: "Vui lòng nhập năm tốt nghiệp" })}
                className={inputClass}
              />
              {errors.graduationYear && <p className={errorClass}>{errors.graduationYear.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Khoa đăng ký *</label>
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
              {errors.facultyId && <p className={errorClass}>{errors.facultyId.message}</p>}
            </div>
            <div>
              <label className="block font-medium mb-1">Ngành đăng ký *</label>
              <select
                {...register("majorId", { required: "Vui lòng chọn ngành" })}
                className={inputClass}
                disabled={!selectedFacultyId}
              >
                <option value="">
                  {selectedFacultyId ? "-- Chọn ngành --" : "Chọn khoa trước để xem ngành"}
                </option>
                {filteredMajors.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
              {errors.majorId && <p className={errorClass}>{errors.majorId.message}</p>}
            </div>
          </div>
        </section>

        <section className="p-4 bg-gray-50 rounded-md shadow-inner">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Người nhận giấy báo trúng tuyển</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: "Họ tên", name: "receiverName" },
              { label: "Tỉnh/Thành phố", name: "receiverProvince" },
              { label: "Quận/Huyện", name: "receiverDistrict" },
              { label: "Phường/Xã", name: "receiverWard" },
            ].map((field) => (
              <div key={field.name}>
                <label className="block font-medium mb-1">{field.label} *</label>
                <input
                  {...register(field.name, { required: `Vui lòng nhập ${field.label.toLowerCase()}` })}
                  className={inputClass}
                />
                {errors[field.name] && <p className={errorClass}>{errors[field.name].message}</p>}
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Số nhà, đường phố</label>
              <input {...register("receiverAddress")} className={inputClass} />
            </div>
          </div>
        </section>

        <section className="p-4 bg-gray-50 rounded-md shadow-inner">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Ảnh hồ sơ</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium mb-2">Ảnh CCCD (2 mặt)</label>
              <input type="file" multiple accept="image/*" onChange={(e) => handleImageUpload(e, "idCard")} className={inputClass} />
              <div className="flex gap-2 mt-2 flex-wrap">
                {idCardImages.map((url, i) => (
                  <img key={i} src={url} alt="" className="w-16 h-16 object-cover rounded-md border shadow-sm" />
                ))}
              </div>
            </div>
            <div>
              <label className="block font-medium mb-2">Ảnh bằng tốt nghiệp</label>
              <input type="file" multiple accept="image/*" onChange={(e) => handleImageUpload(e, "diploma")} className={inputClass} />
              <div className="flex gap-2 mt-2 flex-wrap">
                {diplomaImages.map((url, i) => (
                  <img key={i} src={url} alt="" className="w-16 h-16 object-cover rounded-md border shadow-sm" />
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="text-center">
          <button
            type="submit"
            disabled={uploading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition duration-200"
          >
            {uploading ? "Đang tải ảnh..." : "Nộp hồ sơ"}
          </button>
        </div>
        <div className="flex justify-between mt-6">

  </div>
      </form>
    </div>
  );
}
