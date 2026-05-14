import express from "express";
import {
  getStudents,
  updateStudent,
  deleteStudent,
  registerStudent,
  verifyStudentEmail,
  loginStudent,
  logoutStudent,
  sendRecoveryCodeStudent,
  verifyRecoveryCodeStudent,
  resetPasswordStudent,
} from "../controller/studentController.js";

const router = express.Router();

// CRUD
router.route("/").get(getStudents);

router.route("/:id").put(updateStudent).delete(deleteStudent);

// Auth
router.post("/register", registerStudent);
router.post("/verify-email", verifyStudentEmail);
router.post("/login", loginStudent);
router.post("/logout", logoutStudent);

// Recuperación de contraseña
router.post("/recovery/send-code", sendRecoveryCodeStudent);
router.post("/recovery/verify-code", verifyRecoveryCodeStudent);
router.post("/recovery/reset-password", resetPasswordStudent);

export default router;
