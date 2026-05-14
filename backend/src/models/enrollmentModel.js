/*
Campos:
student_id
amount
paymentDate
method
status
referenceNumber
*/

import { Schema, model } from "mongoose";

const enrollmentSchema = new Schema(
  {
    student_id: {
      type: Schema.Types.ObjectId,
      ref: "Student",
    },
    amount: {
      type: Number,
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    method: {
      type: String,
    },
    status: {
      type: String,
      default: "pending",
    },
    referenceNumber: {
      type: String,
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

export default model("Enrollment", enrollmentSchema);
