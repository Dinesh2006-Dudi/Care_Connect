import { Router } from "express";
import Appointment from "../models/Appointment";

const router = Router();


// ================= BOOK APPOINTMENT =================
router.post("/book", async (req, res) => {
  try {

    const appointment = new Appointment(req.body);

    await appointment.save();

    res.json({ message: "Appointment booked successfully" });

  } catch {
    res.status(500).json({ error: "Booking failed" });
  }
});


// ================= PATIENT VIEW APPOINTMENTS =================

router.get("/patient/:name", async (req, res) => {
  try {

    const appointments = await Appointment.find({
      patientName: req.params.name
    });

    res.json(appointments);

  } catch (err) {
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});

// ================= DOCTOR VIEW APPOINTMENTS =================
router.get("/doctor/:doctorName", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctorName: req.params.doctorName
    });

    res.json(appointments);

  } catch (err) {
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});


// ================= GET ALL APPOINTMENTS (Receptionist/Admin) =================
router.get("/", async (req, res) => {
  try {
    const appointments = await Appointment.find();
    res.json(appointments);

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;

/* ================= DOCTOR APPOINTMENTS ================= */

router.get("/doctor/:doctorName", async (req,res)=>{

const doctorName = req.params.doctorName;

const appointments = await Appointment.find({
doctorName: { $regex: doctorName, $options: "i" }
});

res.json(appointments);

});
/* ================= UPDATE STATUS ================= */

router.put("/status/:id", async (req, res) => {

  const { status } = req.body;

  await Appointment.findByIdAndUpdate(
    req.params.id,
    { status }
  );

  res.json({ message: "Status Updated" });

});