import { Router } from "express";
import Appointment from "../models/appointment";

const router = Router();

/* ===============================
   GET DOCTOR APPOINTMENTS
================================ */
router.get("/:doctorName", async (req, res) => {

  const doctorName = req.params.doctorName;

  const appointments = await Appointment.find({
    doctorName
  });

  res.json(appointments);
});


/* ===============================
   UPDATE STATUS
================================ */
router.put("/status/:id", async (req, res) => {

  const { status } = req.body;

  await Appointment.findByIdAndUpdate(
    req.params.id,
    { status }
  );

  res.json({ message: "Updated" });
});

export default router;