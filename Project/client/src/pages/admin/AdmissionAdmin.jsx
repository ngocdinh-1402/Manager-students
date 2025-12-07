import React, { useEffect, useState, useRef  } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";    // Thư viện đọc file Excel
import { Upload } from "lucide-react"; // Icon import

export default function AdmissionAdmin() {

  const [importing, setImporting] = useState(false);  // Trạng thái đang import
  const fileInputRef = useRef(null);  // Tham chiếu đến input file ẩn

  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/admissions");
      setApplications(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lấy danh sách hồ sơ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleDecision = async (id, action) => {
    try {
      const url = `http://localhost:5000/api/admissions/${id}/${
        action === "Chấp nhận" ? "approve" : "reject"
      }`;
      await axios.put(url, {});
      toast.success(
        action === "Chấp nhận"
          ? "Duyệt hồ sơ thành công!"
          : "Từ chối hồ sơ thành công!"
      );
      fetchApplications();
      setSelectedApp(null);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi cập nhật trạng thái");
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h1 className="text-2xl font-bold mb-6 text-blue-700 text-center">
        📋 Quản lý hồ sơ tuyển sinh
      </h1>

      <p className="mb-4 text-gray-700 font-medium">
        Tổng số hồ sơ: {applications.length}
      </p>

      {loading ? (
        <p className="text-center py-6">Đang tải...</p>
      ) : (
        <div className="overflow-x-auto shadow-lg rounded-lg">
          <table className="w-full text-gray-700 border-collapse">
            <thead className="bg-blue-100 text-left">
              <tr>
                <th className="border px-4 py-2">STT</th>
                <th className="border px-4 py-2">Họ tên</th>
                <th className="border px-4 py-2">Email</th>
                <th className="border px-4 py-2">Khoa</th>
                <th className="border px-4 py-2">Ngành</th>
                <th className="border px-4 py-2">Ngày đăng ký</th>
                <th className="border px-4 py-2">Trạng thái</th>
                <th className="border px-4 py-2">Hành động</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {applications.map((app, index) => (
                <tr
                  key={app._id}
                  className="hover:bg-gray-50 transition"
                >
                  <td className="border px-4 py-2">{index + 1}</td>
                  <td className="border px-4 py-2">{app.fullName}</td>
                  <td className="border px-4 py-2">{app.email}</td>
                  <td className="border px-4 py-2">{app.facultyId?.name || "-"}</td>
                  <td className="border px-4 py-2">{app.majorId?.name || "-"}</td>
                  <td className="border px-4 py-2">
                    {new Date(app.createdAt).toLocaleString()}
                  </td>
                  <td
                    className={`border px-4 py-2 font-bold ${
                      app.status === "Chấp nhận"
                        ? "text-green-600"
                        : app.status === "Từ chối"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {app.status || "Đang xử lý"}
                  </td>
                  <td className="border px-4 py-2 flex gap-2">
                    <button
                      onClick={() => setSelectedApp(app)}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      🔍 Xem
                    </button>
                    {app.status === "Đang xử lý" && (
                      <>
                        <button
                          onClick={() => handleDecision(app._id, "Chấp nhận")}
                          className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                          ✅ Duyệt
                        </button>
                        <button
                          onClick={() => handleDecision(app._id, "Từ chối")}
                          className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                        >
                          ❌ Từ chối
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal chi tiết hồ sơ */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-20 z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-4xl relative animate-fade-in overflow-y-auto max-h-[90vh]">
            <h2 className="text-2xl font-bold mb-4 text-blue-700">
              {selectedApp.fullName}
            </h2>
            <button
              onClick={() => setSelectedApp(null)}
              className="absolute top-4 right-4 px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300 transition text-lg"
            >
              ✖
            </button>

            <p className="mb-2 text-gray-600">
              <span className="font-medium">Ngày đăng ký:</span>{" "}
              {new Date(selectedApp.createdAt).toLocaleString()}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p>
                  <span className="font-medium">Họ tên:</span>{" "}
                  {selectedApp.fullName}
                </p>
                <p>
                  <span className="font-medium">Giới tính:</span>{" "}
                  {selectedApp.gender}
                </p>
                <p>
                  <span className="font-medium">Ngày sinh:</span>{" "}
                  {new Date(selectedApp.dob).toLocaleDateString()}
                </p>
                <p>
                  <span className="font-medium">Email:</span>{" "}
                  {selectedApp.email}
                </p>
                <p>
                  <span className="font-medium">Số điện thoại:</span>{" "}
                  {selectedApp.phone}
                </p>
                <p>
                  <span className="font-medium">CMND/CCCD:</span>{" "}
                  {selectedApp.identityNumber}
                </p>
              </div>

              <div>
                <p>
                  <span className="font-medium">Trường THPT:</span>{" "}
                  {selectedApp.highSchoolName}, {selectedApp.highSchoolProvince}
                </p>
                <p>
                  <span className="font-medium">Khu vực ưu tiên:</span>{" "}
                  {selectedApp.priorityArea || "Không"}
                </p>
                <p>
                  <span className="font-medium">Đối tượng ưu tiên:</span>{" "}
                  {selectedApp.priorityType || "Không"}
                </p>
                <p>
                  <span className="font-medium">Năm tốt nghiệp:</span>{" "}
                  {selectedApp.graduationYear}
                </p>
                <p>
                  <span className="font-medium">Người nhận giấy báo:</span>{" "}
                  {selectedApp.receiverName}
                </p>
                <p>
                  <span className="font-medium">Địa chỉ nhận:</span>{" "}
                  {selectedApp.receiverAddress},{" "}
                  {selectedApp.receiverWard}, {selectedApp.receiverDistrict},{" "}
                  {selectedApp.receiverProvince}
                </p>
                <p>
                  <span className="font-medium">Khoa đăng ký:</span>{" "}
                  {selectedApp.facultyId?.name}
                </p>
                <p>
                  <span className="font-medium">Ngành đăng ký:</span>{" "}
                  {selectedApp.majorId?.name}
                </p>
              </div>
            </div>

            {/* 🖼️ Ảnh CCCD & Bằng tốt nghiệp */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-blue-600 mb-3">
                📄 Ảnh giấy tờ
              </h3>

              {/* CCCD */}
              <div className="mb-4">
                <p className="font-medium mb-2 text-gray-700">CCCD / CMND:</p>
                {selectedApp.idCardImages?.length ? (
                  <div className="grid grid-cols-2 gap-3">
                    {selectedApp.idCardImages.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={`CCCD ${i + 1}`}
                        className="w-32 h-32 object-cover rounded-md border shadow-sm cursor-pointer hover:scale-105 transition"
                        onClick={() => window.open(img, "_blank")}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">Không có ảnh CCCD</p>
                )}
              </div>

              {/* Bằng tốt nghiệp */}
              <div>
                <p className="font-medium mb-2 text-gray-700">Bằng tốt nghiệp THPT:</p>
                {selectedApp.highSchoolDiplomaImages?.length ? (
                  <div className="grid grid-cols-2 gap-3">
                    {selectedApp.highSchoolDiplomaImages.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={`Bằng tốt nghiệp ${i + 1}`}
                        className="w-32 h-32 object-cover rounded-md border shadow-sm cursor-pointer hover:scale-105 transition"
                        onClick={() => window.open(img, "_blank")}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">Không có ảnh bằng tốt nghiệp</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
