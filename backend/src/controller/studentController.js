import studentModel from "../models/studentModel.js";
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
export const getStudents = async (req, res) => {
  const students = await studentModel
    .find()
    .select("-password -verificationCode -recoveryCode -recoveryCodeExpires")
    .populate("speciality_id", "specialtyName isAvailable");
  res.json(students);
};

// UPDATE
export const updateStudent = async (req, res) => {
  const { name, lastName, email, birthdate, speciality_id, carnet, phone } = req.body;
  await studentModel.findByIdAndUpdate(
    req.params.id,
    { name, lastName, email, birthdate, speciality_id, carnet, phone },
    { new: true }
  );
  res.json({ message: "Student updated" });
};

// DELETE
export const deleteStudent = async (req, res) => {
  await studentModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Student deleted" });
};

// ── REGISTRO ──────────────────────────────────────────────────────────────────

export const registerStudent = async (req, res) => {
  try {
    const { name, lastName, email, password, birthdate, speciality_id, carnet, phone } =
      req.body;

    // Verificar si el correo ya existe
    const existingStudent = await studentModel.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Encriptar contraseña
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Generar código de verificación (6 dígitos)
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const newStudent = new studentModel({
      name,
      lastName,
      email,
      password: hashedPassword,
      birthdate,
      speciality_id,
      carnet,
      phone,
      verificationCode,
      isVerified: false,
    });

    await newStudent.save();

    // Enviar correo de verificación
    await sendMail(
      email,
      "Verificación de correo - Instituto Ricaldone",
      HTMLVerificationEmail(verificationCode)
    );

    res.json({
      message: "Student registered. Please check your email to verify your account.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── VERIFICAR EMAIL ───────────────────────────────────────────────────────────

export const verifyStudentEmail = async (req, res) => {
  try {
    const { email, code } = req.body;

    const student = await studentModel.findOne({ email });
    if (!student) return res.status(404).json({ message: "Student not found" });

    if (student.isVerified) {
      return res.status(400).json({ message: "Email already verified" });
    }

    if (student.verificationCode !== code) {
      return res.status(400).json({ message: "Invalid verification code" });
    }

    await studentModel.findByIdAndUpdate(student._id, {
      isVerified: true,
      verificationCode: null,
    });

    res.json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────────────────────

export const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await studentModel.findOne({ email });
    if (!student) return res.status(404).json({ message: "Student not found" });

    if (!student.isVerified) {
      return res.status(403).json({ message: "Please verify your email before logging in" });
    }

    // Verificar bloqueo por intentos fallidos
    if (student.timeOut && new Date() < new Date(student.timeOut)) {
      const remaining = Math.ceil(
        (new Date(student.timeOut) - new Date()) / 60000
      );
      return res.status(403).json({
        message: `Account locked. Try again in ${remaining} minute(s).`,
      });
    }

    const isMatch = await bcryptjs.compare(password, student.password);

    if (!isMatch) {
      const newAttempts = student.loginAttempts + 1;

      if (newAttempts >= MAX_ATTEMPTS) {
        const unlockTime = new Date(Date.now() + TIMEOUT_MINUTES * 60 * 1000);
        await studentModel.findByIdAndUpdate(student._id, {
          loginAttempts: newAttempts,
          timeOut: unlockTime,
        });
        return res.status(403).json({
          message: `Too many failed attempts. Account locked for ${TIMEOUT_MINUTES} minutes.`,
        });
      }

      await studentModel.findByIdAndUpdate(student._id, {
        loginAttempts: newAttempts,
      });

      return res
        .status(401)
        .json({ message: `Invalid password. Attempt ${newAttempts}/${MAX_ATTEMPTS}.` });
    }

    // Login exitoso — resetear intentos
    await studentModel.findByIdAndUpdate(student._id, {
      loginAttempts: 0,
      timeOut: null,
    });

    // Generar JWT
    const token = jwt.sign(
      { id: student._id, email: student.email, role: "student" },
      config.JWT.secret,
      { expiresIn: "8h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // cambiar a true en producción con HTTPS
      sameSite: "lax",
      maxAge: 8 * 60 * 60 * 1000, // 8 horas
    });

    res.json({ message: "Login successful", student: { id: student._id, name: student.name, email: student.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── LOGOUT ────────────────────────────────────────────────────────────────────

export const logoutStudent = async (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Session closed successfully" });
};

// ── RECUPERACIÓN DE CONTRASEÑA ────────────────────────────────────────────────

// Paso 1: Enviar código de recuperación
export const sendRecoveryCodeStudent = async (req, res) => {
  try {
    const { email } = req.body;

    const student = await studentModel.findOne({ email });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const recoveryCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

    await studentModel.findByIdAndUpdate(student._id, {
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

// Paso 2: Verificar código de recuperación
export const verifyRecoveryCodeStudent = async (req, res) => {
  try {
    const { email, code } = req.body;

    const student = await studentModel.findOne({ email });
    if (!student) return res.status(404).json({ message: "Student not found" });

    if (student.recoveryCode !== code) {
      return res.status(400).json({ message: "Invalid recovery code" });
    }

    if (new Date() > new Date(student.recoveryCodeExpires)) {
      return res.status(400).json({ message: "Recovery code has expired" });
    }

    res.json({ message: "Code verified. You can now reset your password." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Paso 3: Cambiar contraseña
export const resetPasswordStudent = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    const student = await studentModel.findOne({ email });
    if (!student) return res.status(404).json({ message: "Student not found" });

    if (student.recoveryCode !== code) {
      return res.status(400).json({ message: "Invalid recovery code" });
    }

    if (new Date() > new Date(student.recoveryCodeExpires)) {
      return res.status(400).json({ message: "Recovery code has expired" });
    }

    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    await studentModel.findByIdAndUpdate(student._id, {
      password: hashedPassword,
      recoveryCode: null,
      recoveryCodeExpires: null,
    });

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
