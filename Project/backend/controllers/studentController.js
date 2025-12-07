const Student = require("../models/Student.model");
const User = require("../models/User.model");

// ✅ Tạo sinh viên mới kèm tài khoản User
exports.createStudent = async (req, res) => {
  try {
    const { username, email, password, phone, ...studentData } = req.body;

    // Tạo User trước
    const user = new User({
      username,
      email,
      password,
      phone,
      role: "student",
    });
    await user.save();

    // Tạo Student, liên kết userId
    const student = new Student({
      ...studentData,
      userId: user._id,
      email,
      phone,
    });
    await student.save();

    res.status(201).json({ success: true, data: { student, user } });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: err.message });
  }
};

// ✅ Lấy danh sách sinh viên
exports.getStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20, majorId, facultyId } = req.query;
    const filter = {};
    if (majorId) filter.majorId = majorId;
    if (facultyId) filter.facultyId = facultyId;

    const students = await Student.find(filter)
      .populate("facultyId", "name")
      .populate("majorId", "name")
      .populate("enrolledCourses", "code name credit")
      .populate("userId", "username email phone isActive"); // 👈 thêm populate userId

    const total = await Student.countDocuments(filter);
    console.log(students)
    res.json({ success: true, data: students, total, page: parseInt(page) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Lấy 1 sinh viên
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("facultyId", "name")
      .populate("majorId", "name")
      .populate("enrolledCourses", "code name credit")
      .populate("userId", "username email phone isActive");

    if (!student)
      return res.status(404).json({ success: false, message: "Student not found" });

    res.json({ success: true, data: student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Update sinh viên + đồng bộ User
exports.updateStudent = async (req, res) => {
  try {
    // Nếu client gửi userId là object (chứa username, email, password)
    let username, email, phone, password;
    let studentData = { ...req.body };

    if (req.body.userId && typeof req.body.userId === "object") {
      username = req.body.userId.username;
      email = req.body.userId.email;
      phone = req.body.userId.phone;
      password = req.body.userId.password;
      delete studentData.userId; // Xóa để tránh Mongoose cast lỗi
    } else {
      ({ username, email, phone, password, ...studentData } = req.body);
    }

    const student = await Student.findById(req.params.id);
    if (!student)
      return res
        .status(404)
        .json({ success: false, message: "Student not found" });

    // Cập nhật Student
    Object.assign(student, studentData, { email, phone });
    await student.save();

    // Cập nhật thông tin User liên kết
    if (student.userId) {
      const user = await User.findById(student.userId);
      if (!user) throw new Error("User not found");

      if (username) user.username = username;
      if (email) user.email = email;
      if (phone) user.phone = phone;
      if (password && password.trim() !== "") {
        user.password = password; // Sẽ hash lại nhờ pre-save hook
      }

      await user.save();
    }

    res.json({ success: true, data: student });
  } catch (err) {
    console.error("Update student error:", err);
    res.status(400).json({ success: false, message: err.message });
  }
};


// ✅ Xoá sinh viên + xoá luôn User
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student)
      return res.status(404).json({ success: false, message: "Student not found" });

    if (student.userId) {
      await User.findByIdAndDelete(student.userId);
    }

    res.json({ success: true, message: "Student & User deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};
// Lấy sinh viên theo userId
exports.getStudentByUserId = async (req, res) => {
  try {
    const userId = req.params.userId; // user._id từ sessionStorage
    if (!userId) return res.status(400).json({ success: false, message: "UserId required" });

    const student = await Student.findOne({ userId })
      .populate("facultyId", "name")
      .populate("majorId", "name")
      .populate("enrolledCourses", "code name credit")
      .populate("userId", "username email phone isActive");

    if (!student)
      return res.status(404).json({ success: false, message: "Student not found" });

    res.json({ success: true, data: student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};
