import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import dashboardRouter from "./dashboard.js";
import appointmentsRouter from "./appointments.js";
import doctorsRouter, { listDoctorPatients, getDoctorDashboard } from "./doctors.js";
import reportsRouter from "./reports.js";
import communityRouter from "./community.js";
import messagesRouter from "./messages.js";
import webinarsRouter from "./webinars.js";
import financeRouter from "./finance.js";
import adminRouter, { createSupportTicket } from "./admin.js";

const router: IRouter = Router();

// All routes now prefixed with /api
router.use("/api/healthz", healthRouter);
router.use("/api/auth", authRouter);
router.use("/api/dashboard", dashboardRouter);
router.use("/api/appointments", appointmentsRouter);
router.use("/api/doctors", doctorsRouter);
router.get("/api/doctor/patients", listDoctorPatients);
router.get("/api/doctor/dashboard", getDoctorDashboard);
router.use("/api/reports", reportsRouter);
router.use("/api/community", communityRouter);
router.use("/api/messages", messagesRouter);
router.use("/api/webinars", webinarsRouter);
router.use("/api/finance", financeRouter);
router.use("/api/admin", adminRouter); // Admin routes protected by wixAuth inside admin.ts
router.post("/api/support/tickets", createSupportTicket);

export default router;