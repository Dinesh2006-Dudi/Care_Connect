import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth";
import doctorRoutes from "./routes/doctors";
import appointmentRoutes from "./routes/appointment";
import doctorPanelRoutes from "./routes/doctorPanel"; //  already imported

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);

const PORT = 5000;

mongoose.connect("mongodb://127.0.0.1:27017/hospitalDB")
.then(() => {
  console.log("MongoDB Connected");
  app.listen(PORT, () => {
    console.log("Server running on port 5000");
  });
})
.catch((err) => {
  console.log("MongoDB Error:", err);
});