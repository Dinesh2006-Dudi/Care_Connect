import { Router } from "express";
import User from "../models/User";

const router = Router();

/* ================= REGISTER ================= */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // simple validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "All fields required" });
    }

    // check existing
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "User already exists" });
    }

    // create user
    await User.create({
      name,
      email,
      password,
      role
    });

    return res.json({ message: "Registered Successfully" });

  } catch (err) {
    console.log("REGISTER ERROR:", err);
    return res.status(500).json({ error: "Registration Failed" });
  }
});

/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    if (user.password !== password) {
      return res.status(400).json({ error: "Wrong password" });
    }

    if (user.role !== role) {
      return res.status(400).json({ error: "Wrong role selected" });
    }

    return res.json({
      name: user.name,
      role: user.role
    });

  } catch (err) {
    console.log("LOGIN ERROR:", err);
    return res.status(500).json({ error: "Login Failed" });
  }
});

export default router;