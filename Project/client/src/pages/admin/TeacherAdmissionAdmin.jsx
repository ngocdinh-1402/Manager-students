import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function TeacherAdmissionAdmin() {
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🧭 Lấy danh sách hồ sơ giảng viên
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/teacher-admissions");
      setApplications(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi tải danh sách hồ sơ giảng viên!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // ✅ Duyệt hoặc Từ chối hồ sơ
  const handleDecision = async (id, action) => {
    try {
      const url = `http://localhost:5000/api/teacher-admissions/${id}/${
        action === "Chấp nhận" ? "approve" : "reject"
      }`;
      await axios.put(url, {});
      toast.success(action === "Chấp nhận" ? "Đã duyệt hồ sơ!" : "Đã từ chối hồ sơ!");
      fetchApplications();
      setSelectedApp(null);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi cập nhật trạng thái!");
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h1 className="text-3xl font-bold mb-4 text-center text-blue-700">
        👩‍🏫 Quản lý hồ sơ đăng ký giảng viên
      </h1>

      <p className="mb-4 font-medium text-gray-700">
        Tổng số hồ sơ: {applications.length}
      </p>

      {loading ? (
        <p className="text-center text-gray-500 py-6">Đang tải dữ liệu...</p>
      ) : (
        <div className="overflow-x-auto shadow-xl rounded-2xl border border-gray-200">
          <table className="w-full border-collapse text-gray-700">
            <thead className="bg-blue-100">
              <tr>
                <th className="border px-4 py-2 text-left">STT</th>
                <th className="border px-4 py-2 text-left">Họ tên</th>
                <th className="border px-4 py-2 text-left">Email</th>
                <th className="border px-4 py-2 text-left">Khoa</th>
                <th className="border px-4 py-2 text-left">Bằng cấp</th>
                <th className="border px-4 py-2 text-left">Ngày đăng ký</th>
                <th className="border px-4 py-2 text-left">Trạng thái</th>
                <th className="border px-4 py-2 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {applications.map((app, index) => (
                <tr key={app._id} className="hover:bg-gray-50 transition">
                  <td className="border px-4 py-2">{index + 1}</td>
                  <td className="border px-4 py-2">{app.fullName}</td>
                  <td className="border px-4 py-2">{app.email}</td>
                  <td className="border px-4 py-2">{app.facultyId?.name || "—"}</td>
                  <td className="border px-4 py-2">{app.degree}</td>
                  <td className="border px-4 py-2">{new Date(app.createdAt).toLocaleString()}</td>
                  <td className={`border px-4 py-2 font-semibold ${
                    app.status === "Chấp nhận" ? "text-green-600" :
                    app.status === "Từ chối" ? "text-red-600" : "text-yellow-600"
                  }`}>
                    {app.status}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        🔍 Xem
                      </button>
                      {app.status === "Đang xử lý" && (
                        <>
                          <button
                            onClick={() => handleDecision(app._id, "Chấp nhận")}
                            className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          >
                            ✅ Duyệt
                          </button>
                          <button
                            onClick={() => handleDecision(app._id, "Từ chối")}
                            className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600"
                          >
                            ❌ Từ chối
                          </button>
                        </>
                      )}
                    </div>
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
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-4xl relative animate-fade-in overflow-y-auto max-h-[90vh]">
            <h2 className="text-2xl font-bold mb-4 text-blue-700">
              Hồ sơ: {selectedApp.fullName}
            </h2>
            <button
              onClick={() => setSelectedApp(null)}
              className="absolute top-4 right-4 px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              ✖
            </button>

            <p className="mb-2 text-gray-600">
              <span className="font-medium">Ngày đăng ký:</span>{" "}
              {new Date(selectedApp.createdAt).toLocaleString()}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
              <div>
                <p><span className="font-medium">Họ tên:</span> {selectedApp.fullName}</p>
                <p><span className="font-medium">Giới tính:</span> {selectedApp.gender === "male" ? "Nam" : "Nữ"}</p>
                <p><span className="font-medium">Ngày sinh:</span> {new Date(selectedApp.dob).toLocaleDateString()}</p>
                <p><span className="font-medium">Email:</span> {selectedApp.email}</p>
                <p><span className="font-medium">Số điện thoại:</span> {selectedApp.phone}</p>
                <p><span className="font-medium">Địa chỉ:</span> {selectedApp.address || "—"}</p>
              </div>

              <div>
                <p><span className="font-medium">Bằng cấp:</span> {selectedApp.degree}</p>
                <p><span className="font-medium">Khoa:</span> {selectedApp.facultyId?.name}</p>
                <p>
                  <span className="font-medium">Ngành giảng dạy:</span>{" "}
                  {selectedApp.majorIds?.length
                    ? selectedApp.majorIds.map((m) => m.name).join(", ")
                    : "—"}
                </p>
                {selectedApp.cvFile && (
                  <p>
                    <span className="font-medium">CV:</span>{" "}
                    <a
                      href={selectedApp.cvFile}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 underline"
                    >
                      Tải xuống
                    </a>
                  </p>
                )}
              </div>
            </div>

            {/* 🖼️ Ảnh nếu có */}
            {selectedApp.idCardImages?.length || selectedApp.degreeCertificateImages?.length ? (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-blue-600 mb-3">📄 Ảnh giấy tờ</h3>
                {selectedApp.idCardImages?.length && (
                  <div className="mb-4">
                    <p className="font-medium mb-2">CCCD/CMND:</p>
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
                  </div>
                )}
                {selectedApp.degreeCertificateImages?.length && (
                  <div>
                    <p className="font-medium mb-2">Bằng cấp:</p>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedApp.degreeCertificateImages.map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt={`Bằng cấp ${i + 1}`}
                          className="w-32 h-32 object-cover rounded-md border shadow-sm cursor-pointer hover:scale-105 transition"
                          onClick={() => window.open(img, "_blank")}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            {selectedApp.note && (
              <div className="mt-4 bg-gray-100 p-3 rounded-lg">
                <p className="font-medium text-gray-800">Ghi chú:</p>
                <p>{selectedApp.note}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
