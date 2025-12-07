const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/teacherAdmission.controller");

router.post("/apply", ctrl.applyTeacherAdmission);
router.get("/", ctrl.getAllTeacherAdmissions);
router.put("/:id/approve", ctrl.approveTeacherAdmission);
router.put("/:id/reject", ctrl.rejectTeacherAdmission);

module.exports = router;
