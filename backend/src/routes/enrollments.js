import express from "express";
import {
  getEnrollments,
  insertEnrollment,
  updateEnrollment,
  deleteEnrollment,
} from "../controller/enrollmentController.js";

const router = express.Router();

router.route("/").get(getEnrollments).post(insertEnrollment);

router.route("/:id").put(updateEnrollment).delete(deleteEnrollment);

export default router;
