const TeacherAdmission = require("../models/teacherAdmission.model");
const Teacher = require("../models/Teacher.model");
const User = require("../models/User.model");

// 📨 Giảng viên nộp hồ sơ
exports.applyTeacherAdmission = async (req, res) => {
  try {
    const { email, phone } = req.body;

    const exists = await TeacherAdmission.findOne({ $or: [{ email }, { phone }] });
    if (exists)
      return res.status(400).json({ message: "Email hoặc SĐT đã nộp hồ sơ!" });

    const newApp = new TeacherAdmission(req.body);
    await newApp.save();

    res.status(201).json({
      success: true,
      message: "Gửi hồ sơ thành công! Chờ xét duyệt.",
      data: newApp,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ Admin chấp nhận hồ sơ
exports.approveTeacherAdmission = async (req, res) => {
  try {
    const { id } = req.params;
    const admission = await TeacherAdmission.findById(id);
    if (!admission) return res.status(404).json({ message: "Hồ sơ không tồn tại!" });
    if (admission.status !== "Đang xử lý")
      return res.status(400).json({ message: "Hồ sơ đã xử lý!" });

    // 🔐 Tạo tài khoản User
    const username = admission.email.split("@")[0];
    const password = "123456"; // mặc định

    const user = new User({
      username,
      email: admission.email,
      password,
      role: "teacher",
      phone: admission.phone,
    });
    await user.save();

    // 👨‍🏫 Tạo hồ sơ Teacher
    const teacher = new Teacher({
      userId: user._id,
      teacherCode: `GV${Date.now()}`,
      fullName: admission.fullName,
      dob: admission.dob,
      gender: admission.gender,
      address: admission.address,
      phone: admission.phone,
      email: admission.email,
      degree: admission.degree,
      facultyId: admission.facultyId,
      majorIds: admission.majorIds,
    });
    await teacher.save();

    // ✅ Cập nhật trạng thái hồ sơ
    admission.status = "Chấp nhận";
    await admission.save();

    res.json({
      success: true,
      message: "Duyệt hồ sơ giảng viên thành công!",
      data: { teacher, user },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ❌ Admin từ chối hồ sơ
exports.rejectTeacherAdmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { note } = req.body;
    const admission = await TeacherAdmission.findById(id);
    if (!admission) return res.status(404).json({ message: "Không tìm thấy hồ sơ!" });

    admission.status = "Từ chối";
    admission.note = note || "";
    await admission.save();

    res.json({ success: true, message: "Đã từ chối hồ sơ.", data: admission });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// 📋 Lấy tất cả hồ sơ
exports.getAllTeacherAdmissions = async (req, res) => {
  try {
    const list = await TeacherAdmission.find()
      .populate("facultyId", "name")
      .populate("majorIds", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
