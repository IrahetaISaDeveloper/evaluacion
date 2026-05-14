/*
Campos:
name
lastName
email
password
birthdate
speciality_id
carnet
phone
isVerified
loginAttempts
timeOut
*/

import { Schema, model } from "mongoose";

const studentSchema = new Schema(
  {
    name: {
      type: String,
    },
    lastName: {
      type: String,
    },
    email: {
      type: String,
      unique: true,
    },
    password: {
      type: String,
    },
    birthdate: {
      type: Date,
    },
    speciality_id: {
      type: Schema.Types.ObjectId,
      ref: "Specialty",
    },
    carnet: {
      type: String,
    },
    phone: {
      type: String,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationCode: {
      type: String,
    },
    recoveryCode: {
      type: String,
    },
    recoveryCodeExpires: {
      type: Date,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    timeOut: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

export default model("Student", studentSchema);
