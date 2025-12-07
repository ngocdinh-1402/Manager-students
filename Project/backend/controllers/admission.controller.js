// controllers/admission.controller.js
const Admission = require("../models/admissions.model");
const User = require("../models/User.model");
const Student = require("../models/Student.model");

// Sinh viên nộp hồ sơ
// controllers/admission.controller.js
exports.applyAdmission = async (req, res) => {
  try {
    const {
      email,
      identityNumber,
      idCardImages,
      highSchoolDiplomaImages,
      ...rest
    } = req.body;

    // Kiểm tra trùng email hoặc CCCD
    const existing = await Admission.findOne({
      $or: [{ email }, { identityNumber }],
    });
    if (existing)
      return res.status(400).json({ message: "Email hoặc CMND/CCCD đã nộp hồ sơ!" });

    const application = new Admission({
      ...rest,
      email,
      identityNumber,
      idCardImages: idCardImages || [],
      highSchoolDiplomaImages: highSchoolDiplomaImages || [],
    });

    await application.save();

    res.status(201).json({
      success: true,
      message: "Gửi hồ sơ thành công! Chờ xét duyệt.",
      data: application,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.approveAdmission = async (req, res) => {
  try {
    const { id } = req.params;
    const admission = await Admission.findById(id);
    if (!admission)
      return res.status(404).json({ message: "Hồ sơ không tồn tại" });
    if (admission.status !== "Đang xử lý")
      return res.status(400).json({ message: "Hồ sơ đã xử lý" });

    // ✅ Tạo User
    const username = admission.email.split("@")[0];
    const password = "123456"; // mật khẩu mặc định

    const user = new User({
      username,
      email: admission.email,
      password,
      role: "student",
      phone: admission.phone,
    });
    await user.save();

    // ✅ Sinh MSSV dựa vào CCCD + SĐT + Năm sinh
    let yearPart = "";
    let cccdPart = "";
    let phonePart = "";

    try {
      if (admission.dob) {
        const year = new Date(admission.dob).getFullYear();
        yearPart = year.toString().slice(-2); 
      }
      if (admission.idNumber) {
        const idNum = admission.idNumber.toString();
        cccdPart = idNum.slice(0, 4); // lấy 4 số đầu
      }
      if (admission.phone) {
        const phone = admission.phone.toString();
        phonePart = phone.slice(-4); // lấy 4 số cuối
      }
    } catch (e) {
      console.warn("Lỗi khi sinh MSSV:", e);
    }

    const studentCode = `SV ${yearPart}${cccdPart}${phonePart}` || `SV${Date.now()}`;

    // ✅ Tạo Student
    const student = new Student({
      userId: user._id,
      studentCode,
      fullName: admission.fullName,
      dob: admission.dob,
      gender: admission.gender,
      address: admission.receiverAddress,
      email: admission.email,
      phone: admission.phone,
      facultyId: admission.facultyId,
      majorId: admission.majorId,
      courseYear: admission.graduationYear + 1,
      idCardImages: admission.idCardImages,
      highSchoolDiplomaImages: admission.highSchoolDiplomaImages,
    });
    await student.save();

    // ✅ Cập nhật trạng thái hồ sơ
    admission.status = "Chấp nhận";
    await admission.save();

    res.json({
      success: true,
      message: "Duyệt hồ sơ thành công! Tài khoản sinh viên đã được tạo.",
      data: { student, user },
    });
  } catch (err) {
    console.error("approveAdmission error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};


// Admin từ chối hồ sơ
exports.rejectAdmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { note } = req.body;

    const admission = await Admission.findById(id);
    if (!admission) return res.status(404).json({ message: "Hồ sơ không tồn tại" });
    if (admission.status !== "Đang xử lý") return res.status(400).json({ message: "Hồ sơ đã xử lý" });

    admission.status = "Từ chối"; // đúng enum
    admission.note = note || "";
    await admission.save();

    res.json({ success: true, message: "Hồ sơ đã bị từ chối.", data: admission });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Lấy danh sách hồ sơ (Admin)
exports.getAllAdmissions = async (req, res) => {
  try {
    const admissions = await Admission.find()
      .populate("facultyId", "name")
      .populate("majorId", "name")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: admissions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};
// Thêm vào cuối file
exports.importAdmissions = async (req, res) => {
  try {
    const applications = req.body;
    
    if (!Array.isArray(applications) || applications.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Dữ liệu không hợp lệ' 
      });
    }

    const validApplications = [];
    const errors = [];

    for (let i = 0; i < applications.length; i++) {
      const item = applications[i];
      try {
        // Kiểm tra các trường bắt buộc
        const requiredFields = ['fullName', 'email', 'identityNumber', 'dateOfBirth', 'gender', 'facultyId', 'majorId'];
        const missingFields = requiredFields.filter(field => !item[field]);
        
        if (missingFields.length > 0) {
          errors.push(`Dòng ${i + 2}: Thiếu các trường bắt buộc: ${missingFields.join(', ')}`);
          continue;
        }

        // Kiểm tra email và CCCD đã tồn tại chưa
        const existing = await Admission.findOne({
          $or: [
            { email: item.email },
            { identityNumber: item.identityNumber }
          ]
        });

        if (existing) {
          errors.push(`Dòng ${i + 2}: Email hoặc CCCD đã tồn tại`);
          continue;
        }

        // Thêm vào danh sách hợp lệ
        validApplications.push({
          ...item,
          dateOfBirth: new Date(item.dateOfBirth),
          status: 'pending',
        });
      } catch (error) {
        errors.push(`Dòng ${i + 2}: ${error.message}`);
      }
    }

    if (validApplications.length === 0 && errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Không có dữ liệu nào được import',
        errors
      });
    }

    // Lưu các bản ghi hợp lệ
    const savedApplications = await Admission.insertMany(validApplications);

    res.status(201).json({
      success: true,
      message: `Đã import thành công ${savedApplications.length}/${applications.length} hồ sơ`,
      count: savedApplications.length,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (err) {
    console.error('Lỗi khi import dữ liệu:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Có lỗi xảy ra khi import dữ liệu',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};