import specialtyModel from "../models/specialtyModel.js";

// SELECT
export const getSpecialties = async (req, res) => {
  const specialties = await specialtyModel.find();
  res.json(specialties);
};

// INSERT
export const insertSpecialty = async (req, res) => {
  const { specialtyName, isAvailable } = req.body;
  const newSpecialty = new specialtyModel({ specialtyName, isAvailable });
  await newSpecialty.save();
  res.json({ message: "Specialty saved" });
};

// UPDATE
export const updateSpecialty = async (req, res) => {
  const { specialtyName, isAvailable } = req.body;
  await specialtyModel.findByIdAndUpdate(
    req.params.id,
    { specialtyName, isAvailable },
    { new: true }
  );
  res.json({ message: "Specialty updated" });
};

// DELETE
export const deleteSpecialty = async (req, res) => {
  await specialtyModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Specialty deleted" });
};
