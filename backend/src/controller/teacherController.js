import teacherModel from "../models/teacherModel.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../../config.js";
import { sendMail } from "../utils/sendMail.js";
import HTMLVerificationEmail from "../utils/HTMLVerificationEmail.js";
import HTMLRecoveryEmail from "../utils/HTMLRecoveryEmail.js";

const MAX_ATTEMPTS = 5;
const TIMEOUT_MINUTES = 15;

// ── CRUD ──────────────────────────────────────────────────────────────────────

// SELECT
export const getTeachers = async (req, res) => {
  const teachers = await teacherModel
    .find()
    .select("-password -verificationCode -recoveryCode -recoveryCodeExpires");
  res.json(teachers);
};

// UPDATE
export const updateTeacher = async (req, res) => {
  const { name, lastName, email, phone, hireDate, isActive } = req.body;
  await teacherModel.findByIdAndUpdate(
    req.params.id,
    { name, lastName, email, phone, hireDate, isActive },
    { new: true }
  );
  res.json({ message: "Teacher updated" });
};

// DELETE
export const deleteTeacher = async (req, res) => {
  await teacherModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Teacher deleted" });
};

// ── REGISTRO ──────────────────────────────────────────────────────────────────

export const registerTeacher = async (req, res) => {
  try {
    const { name, lastName, email, password, phone, hireDate } = req.body;

    const existingTeacher = await teacherModel.findOne({ email });
    if (existingTeacher) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const newTeacher = new teacherModel({
      name,
      lastName,
      email,
      password: hashedPassword,
      phone,
      hireDate,
      verificationCode,
      isVerified: false,
    });

    await newTeacher.save();

    await sendMail(
      email,
      "Verificación de correo - Instituto Ricaldone",
      HTMLVerificationEmail(verificationCode)
    );

    res.json({
      message: "Teacher registered. Please check your email to verify your account.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── VERIFICAR EMAIL ───────────────────────────────────────────────────────────

export const verifyTeacherEmail = async (req, res) => {
  try {
    const { email, code } = req.body;

    const teacher = await teacherModel.findOne({ email });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    if (teacher.isVerified) {
      return res.status(400).json({ message: "Email already verified" });
    }

    if (teacher.verificationCode !== code) {
      return res.status(400).json({ message: "Invalid verification code" });
    }

    await teacherModel.findByIdAndUpdate(teacher._id, {
      isVerified: true,
      verificationCode: null,
    });

    res.json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────────────────────

export const loginTeacher = async (req, res) => {
  try {
    const { email, password } = req.body;

    const teacher = await teacherModel.findOne({ email });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    if (!teacher.isVerified) {
      return res.status(403).json({ message: "Please verify your email before logging in" });
    }

    // Verificar bloqueo
    if (teacher.timeOut && new Date() < new Date(teacher.timeOut)) {
      const remaining = Math.ceil(
        (new Date(teacher.timeOut) - new Date()) / 60000
      );
      return res.status(403).json({
        message: `Account locked. Try again in ${remaining} minute(s).`,
      });
    }

    const isMatch = await bcryptjs.compare(password, teacher.password);

    if (!isMatch) {
      const newAttempts = teacher.loginAttempts + 1;

      if (newAttempts >= MAX_ATTEMPTS) {
        const unlockTime = new Date(Date.now() + TIMEOUT_MINUTES * 60 * 1000);
        await teacherModel.findByIdAndUpdate(teacher._id, {
          loginAttempts: newAttempts,
          timeOut: unlockTime,
        });
        return res.status(403).json({
          message: `Too many failed attempts. Account locked for ${TIMEOUT_MINUTES} minutes.`,
        });
      }

      await teacherModel.findByIdAndUpdate(teacher._id, {
        loginAttempts: newAttempts,
      });

      return res
        .status(401)
        .json({ message: `Invalid password. Attempt ${newAttempts}/${MAX_ATTEMPTS}.` });
    }

    // Login exitoso
    await teacherModel.findByIdAndUpdate(teacher._id, {
      loginAttempts: 0,
      timeOut: null,
    });

    const token = jwt.sign(
      { id: teacher._id, email: teacher.email, role: "teacher" },
      config.JWT.secret,
      { expiresIn: "8h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 8 * 60 * 60 * 1000,
    });

    res.json({ message: "Login successful", teacher: { id: teacher._id, name: teacher.name, email: teacher.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── LOGOUT ────────────────────────────────────────────────────────────────────

export const logoutTeacher = async (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Session closed successfully" });
};

// ── RECUPERACIÓN DE CONTRASEÑA ────────────────────────────────────────────────

// Paso 1: Enviar código
export const sendRecoveryCodeTeacher = async (req, res) => {
  try {
    const { email } = req.body;

    const teacher = await teacherModel.findOne({ email });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    const recoveryCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    await teacherModel.findByIdAndUpdate(teacher._id, {
      recoveryCode,
      recoveryCodeExpires: expires,
    });

    await sendMail(
      email,
      "Recuperación de contraseña - Instituto Ricaldone",
      HTMLRecoveryEmail(recoveryCode)
    );

    res.json({ message: "Recovery code sent to your email" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Paso 2: Verificar código
export const verifyRecoveryCodeTeacher = async (req, res) => {
  try {
    const { email, code } = req.body;

    const teacher = await teacherModel.findOne({ email });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    if (teacher.recoveryCode !== code) {
      return res.status(400).json({ message: "Invalid recovery code" });
    }

    if (new Date() > new Date(teacher.recoveryCodeExpires)) {
      return res.status(400).json({ message: "Recovery code has expired" });
    }

    res.json({ message: "Code verified. You can now reset your password." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Paso 3: Cambiar contraseña
export const resetPasswordTeacher = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    const teacher = await teacherModel.findOne({ email });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    if (teacher.recoveryCode !== code) {
      return res.status(400).json({ message: "Invalid recovery code" });
    }

    if (new Date() > new Date(teacher.recoveryCodeExpires)) {
      return res.status(400).json({ message: "Recovery code has expired" });
    }

    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    await teacherModel.findByIdAndUpdate(teacher._id, {
      password: hashedPassword,
      recoveryCode: null,
      recoveryCodeExpires: null,
    });

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
