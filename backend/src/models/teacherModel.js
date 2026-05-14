/*
Campos:
name
lastName
email
password
phone
hireDate
isActive
isVerified
loginAttempts
timeOut
*/

import { Schema, model } from "mongoose";

const teacherSchema = new Schema(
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
    phone: {
      type: String,
    },
    hireDate: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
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

export default model("Teacher", teacherSchema);
