import express from "express";
import {
  getSubjects,
  insertSubject,
  updateSubject,
  deleteSubject,
} from "../controller/subjectController.js";

const router = express.Router();

router.route("/").get(getSubjects).post(insertSubject);

router.route("/:id").put(updateSubject).delete(deleteSubject);

export default router;
