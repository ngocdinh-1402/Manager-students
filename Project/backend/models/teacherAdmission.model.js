const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const teacherAdmissionSchema = new Schema({
  fullName: { type: String, required: true },
  gender: { type: String, enum: ["male", "female"], required: true },
  dob: { type: Date, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  address: { type: String },

  degree: { type: String, required: true }, // Cử nhân, Thạc sĩ, Tiến sĩ
  facultyId: { type: Schema.Types.ObjectId, ref: "Faculty", required: true },
  majorIds: [{ type: Schema.Types.ObjectId, ref: "Major" }],

  cvFile: { type: String }, // link CV upload
  avatarUrl: { type: String },

  status: { type: String, enum: ["Đang xử lý", "Chấp nhận", "Từ chối"], default: "Đang xử lý" },
  note: { type: String },

  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("TeacherAdmission", teacherAdmissionSchema, "teacher_admissions");
