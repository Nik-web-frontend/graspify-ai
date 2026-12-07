import mongoose from "mongoose";
import User from "../models/user.model.js";
import Document from "../models/document.model.js";

export const getAdminDashboard = async (req, res) => {
    try {
        const [
            totalUsers,
            totalDocuments,
            verifiedUsers,
            pendingDocuments,
            failedDocuments,
            recentUsers,
            recentDocuments,
        ] = await Promise.all([
            User.countDocuments({ role: "user" }),
            Document.countDocuments(),
            User.countDocuments({ role: "user", isVerified: true }),
            Document.countDocuments({ processingStatus: "pending" }),
            Document.countDocuments({ processingStatus: "failed" }),

            User.find({ role: "user" })
                .select("name email isVerified createdAt")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            Document.find()
                .select("title originalFileName processingStatus fileSize createdAt uploadedBy")
                .populate("uploadedBy", "name email")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),
        ]);

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalDocuments,
                verifiedUsers,
                pendingDocuments,
                failedDocuments,
            },
            recentUsers,
            recentDocuments,
        });
    } catch (error) {
        console.error("Admin dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load admin dashboard.",
        });
    }
};

export const getAdminUsers = async (req, res) => {
    try {
        const users = await User.find({ role: "user" })
            .select("name email avatar isVerified isDisabled createdAt")
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.status(200).json({
            success: true,
            count: users.length,
            users,
        });
    } catch (error) {
        console.error("Admin users error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch users.",
        });
    }
};


export const getAdminDocuments = async (req, res) => {
    try {
        const documents = await Document.find()
            .select(
                "title originalFileName fileSize mimeType processingStatus isDisabled createdAt uploadedBy"
            )
            .populate("uploadedBy", "name email")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: documents.length,
            documents,
        });
    } catch (error) {
        console.error("Admin documents error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch documents.",
        });
    }
};

export const updateAdminUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { isDisabled } = req.body;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        if (typeof isDisabled !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isDisabled must be true or false.",
            });
        }

        const user = await User.findOneAndUpdate(
            { _id: userId, role: "user" },
            { $set: { isDisabled } },
            { returnDocument: "after", runValidators: true }).select("name email role isDisabled");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Regular user not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: `User ${isDisabled ? "disabled" : "enabled"} successfully.`,
            user,
        });
    } catch (error) {
        console.error("Update user status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update user status.",
        });
    }
};

export const updateAdminDocumentStatus = async (req, res) => {
    try {
        const { documentId } = req.params;
        const { isDisabled } = req.body;

        if (!mongoose.isValidObjectId(documentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID.",
            });
        }

        if (typeof isDisabled !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isDisabled must be true or false.",
            });
        }

        const document = await Document.findByIdAndUpdate(
            documentId,
            { $set: { isDisabled } },
            { returnDocument: "after", runValidators: true }).select("title originalFileName processingStatus isDisabled");

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: `Document ${isDisabled ? "disabled" : "enabled"} successfully.`,
            document,
        });
    } catch (error) {
        console.error("Update document status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update document status.",
        });
    }
};