import enrollmentModel from "../models/enrollmentModel.js";

// SELECT
export const getEnrollments = async (req, res) => {
  const enrollments = await enrollmentModel
    .find()
    .populate("student_id", "name lastName email carnet");
  res.json(enrollments);
};

// INSERT
export const insertEnrollment = async (req, res) => {
  const { student_id, amount, paymentDate, method, status, referenceNumber } = req.body;
  const newEnrollment = new enrollmentModel({
    student_id,
    amount,
    paymentDate,
    method,
    status,
    referenceNumber,
  });
  await newEnrollment.save();
  res.json({ message: "Enrollment saved" });
};

// UPDATE
export const updateEnrollment = async (req, res) => {
  const { student_id, amount, paymentDate, method, status, referenceNumber } = req.body;
  await enrollmentModel.findByIdAndUpdate(
    req.params.id,
    { student_id, amount, paymentDate, method, status, referenceNumber },
    { new: true }
  );
  res.json({ message: "Enrollment updated" });
};

// DELETE
export const deleteEnrollment = async (req, res) => {
  await enrollmentModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Enrollment deleted" });
};
