import express from "express";
import {
  getSpecialties,
  insertSpecialty,
  updateSpecialty,
  deleteSpecialty,
} from "../controller/specialtyController.js";

const router = express.Router();

router.route("/").get(getSpecialties).post(insertSpecialty);

router.route("/:id").put(updateSpecialty).delete(deleteSpecialty);

export default router;
