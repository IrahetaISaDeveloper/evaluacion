/*
Campos:
specialtyName
isAvailable
*/

import { Schema, model } from "mongoose";

const specialtySchema = new Schema(
  {
    specialtyName: {
      type: String,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

export default model("Specialty", specialtySchema);
