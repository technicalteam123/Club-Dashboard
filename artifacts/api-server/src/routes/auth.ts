import { Router } from "express";
import { createSession, deleteSession, getUserFromReq } from "../lib/sessions.js";
import { logger } from "../lib/logger.js";
import { users } from "../store/index.js";

const router = Router();

function safeUser(u: (typeof users)[0]) {
  const { password: _, ...rest } = u;
  return rest;
}

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  const token = createSession(user.id);
  if (!token) {
    logger.error("SESSION_SECRET must be at least 32 bytes for signed sessions");
    res.status(503).json({ error: "Sign-in is temporarily unavailable" });
    return;
  }
  res.json({ user: safeUser(user), token });
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  deleteSession(req);
  res.json({ message: "Logged out successfully" });
});

// GET /api/auth/me
router.get("/me", (req, res) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  res.json(safeUser(user));
});

export default router;
