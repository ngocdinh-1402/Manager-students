const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const admissionSchema = new Schema({
  fullName: { type: String, required: true },
  gender: { type: String, enum: ["male", "female"], required: true },
  dob: { type: Date, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  identityNumber: { type: String, required: true },

  highSchoolProvince: { type: String, required: true },
  highSchoolName: { type: String, required: true },
  priorityArea: { type: String },
  priorityType: { type: String },
  graduationYear: { type: Number, required: true },

  // Thông tin người nhận giấy báo trúng tuyển
  receiverName: { type: String, required: true },
  receiverProvince: { type: String, required: true },
  receiverDistrict: { type: String, required: true },
  receiverWard: { type: String, required: true },
  receiverAddress: { type: String },

  // 🔗 Thông tin đăng ký học
  facultyId: { type: Schema.Types.ObjectId, ref: "Faculty", required: true }, 
  majorId: { type: Schema.Types.ObjectId, ref: "Major", required: true },
  idCardImages: [{ type: String }],              // CCCD: có thể có mặt trước/sau
  highSchoolDiplomaImages: [{ type: String }],
  status: { type: String, enum: ["Đang xử lý", "Chấp nhận", "Từ chối"], default: "Đang xử lý" },
  note: { type: String },

  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("AdmissionApplication", admissionSchema, "admissions");
