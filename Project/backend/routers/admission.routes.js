// routes/admission.routes.js
const express = require("express");
const router = express.Router();
const {
  applyAdmission,
  approveAdmission,
  rejectAdmission,
  getAllAdmissions,
  importAdmissions
} = require("../controllers/admission.controller");

// Sinh viên nộp hồ sơ
router.post("/apply", applyAdmission);

// Admin xem danh sách hồ sơ
router.get("/", getAllAdmissions);

// Admin duyệt hồ sơ
router.put("/:id/approve", approveAdmission);

// Admin từ chối hồ sơ
router.put("/:id/reject", rejectAdmission);

//Admin import excel
router.post("/import", importAdmissions);

module.exports = router;
