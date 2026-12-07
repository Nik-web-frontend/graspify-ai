
import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { adminOnly } from "../middleware/admin.middleware.js";
import {
    getAdminDashboard,
    getAdminUsers,
    getAdminDocuments,
    updateAdminDocumentStatus,
    updateAdminUserStatus
} from "../controllers/admin.controller.js";

const router = express.Router();

// Both authentication and admin authorization are required.
router.use(protect, adminOnly);

router.get("/dashboard", getAdminDashboard);
router.get("/users", getAdminUsers);
router.get("/documents", getAdminDocuments);
router.patch("/users/:userId/status", updateAdminUserStatus);
router.patch("/documents/:documentId/status", updateAdminDocumentStatus);

export default router;
