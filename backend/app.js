import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

// Routes
import studentRoutes from "./src/routes/students.js";
import teacherRoutes from "./src/routes/teachers.js";
import specialtyRoutes from "./src/routes/specialty.js";
import subjectRoutes from "./src/routes/subjects.js";
import enrollmentRoutes from "./src/routes/enrollments.js";

// Ejecutar express
const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());

// Endpoints
app.use("/api/students", studentRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/specialties", specialtyRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/enrollments", enrollmentRoutes);

export default app;
