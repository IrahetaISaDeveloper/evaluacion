import subjectModel from "../models/subjectModel.js";

// SELECT
export const getSubjects = async (req, res) => {
  const subjects = await subjectModel.find().populate("teacher_id", "name lastName email");
  res.json(subjects);
};

// INSERT
export const insertSubject = async (req, res) => {
  const { subjectName, teacher_id, isAvailable } = req.body;
  const newSubject = new subjectModel({ subjectName, teacher_id, isAvailable });
  await newSubject.save();
  res.json({ message: "Subject saved" });
};

// UPDATE
export const updateSubject = async (req, res) => {
  const { subjectName, teacher_id, isAvailable } = req.body;
  await subjectModel.findByIdAndUpdate(
    req.params.id,
    { subjectName, teacher_id, isAvailable },
    { new: true }
  );
  res.json({ message: "Subject updated" });
};

// DELETE
export const deleteSubject = async (req, res) => {
  await subjectModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Subject deleted" });
};
