import express from "express";
import {
  getTeachers,
  updateTeacher,
  deleteTeacher,
  registerTeacher,
  verifyTeacherEmail,
  loginTeacher,
  logoutTeacher,
  sendRecoveryCodeTeacher,
  verifyRecoveryCodeTeacher,
  resetPasswordTeacher,
} from "../controller/teacherController.js";

const router = express.Router();

// CRUD
router.route("/").get(getTeachers);

router.route("/:id").put(updateTeacher).delete(deleteTeacher);

// Auth
router.post("/register", registerTeacher);
router.post("/verify-email", verifyTeacherEmail);
router.post("/login", loginTeacher);
router.post("/logout", logoutTeacher);

// Recuperación de contraseña
router.post("/recovery/send-code", sendRecoveryCodeTeacher);
router.post("/recovery/verify-code", verifyRecoveryCodeTeacher);
router.post("/recovery/reset-password", resetPasswordTeacher);

export default router;
