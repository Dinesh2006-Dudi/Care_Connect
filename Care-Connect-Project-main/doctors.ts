import { Router } from "express";
import Doctor from "../models/Doctor";
import User from "../models/User";

const router = Router();

/* ================= ADD DOCTOR ================= */
router.post("/", async (req, res) => {
  try {
    const { name, specialization, timings } = req.body;

    if (!name || !specialization || !timings) {
      return res.status(400).json({ error: "All fields required" });
    }

    // 1️⃣ Save doctor in Doctor collection
    const newDoctor = await Doctor.create({
      name,
      specialization,
      timings
    });

    // 2️⃣ Generate login credentials
    const cleanName = name.toLowerCase().replace(/\s+/g, "");
    const email = `${cleanName}@gmail.com`;
    const password = cleanName;

    // 3️⃣ Create login in User collection if not exists
    const existingUser = await User.findOne({ email });

    if (!existingUser) {
      await User.create({
        name,
        email,
        password,
        role: "Doctor"
      });
    }

    return res.json({
      message: "Doctor Added & Login Created",
      loginEmail: email,
      loginPassword: password
    });

  } catch (err) {
    console.log("ADD DOCTOR ERROR:", err);
    return res.status(500).json({ error: "Failed to add doctor" });
  }
});


/* ================= GET DOCTORS ================= */
router.get("/", async (req, res) => {
  try {
    const doctors = await Doctor.find();
    res.json(doctors);
  } catch {
    res.status(500).json({ error: "Failed to fetch doctors" });
  }
});


/* ================= DELETE DOCTOR ================= */
router.delete("/:id", async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);

    if (!doctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }

    const cleanName = doctor.name.toLowerCase().replace(/\s+/g, "");
    const email = `${cleanName}@gmail.com`;

    await User.findOneAndDelete({ email });

    res.json({ message: "Doctor deleted successfully" });

  } catch {
    res.status(500).json({ error: "Delete failed" });
  }
});

export default router;