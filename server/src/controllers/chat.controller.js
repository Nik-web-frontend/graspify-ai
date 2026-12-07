import {
    createChat as createChatService,
    renameChat as renameChatService,
    deleteChat as deleteChatService
} from "../services/chat.service.js";
import {
    askQuestionInChat,
    getChatMessages,
    getUserChats,
    getChatById,
    createSummary,
    createNotes,
    createFlashcards,
    createQuiz
} from "../services/chat.service.js";

export const createChat = async (req, res) => {
    try {
        const chat = await createChatService({
            user: req.user,
        });

        res.status(201).json({
            success: true,
            message: "Chat created successfully.",
            chat,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const askQuestion = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { question } = req.body;

        const response = await askQuestionInChat({
            chatId,
            question,
        });

        res.status(200).json(response);

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { chatId } = req.params;

        const messages = await getChatMessages(chatId);

        res.status(200).json({
            success: true,
            messages,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const getChats = async (req, res) => {
    try {
        const chats = await getUserChats(req.user._id);

        res.status(200).json({
            success: true,
            chats,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const getChat = async (req, res) => {
    try {
        const { chatId } = req.params;

        const chat = await getChatById(
            chatId,
            req.user._id
        );

        res.status(200).json({
            success: true,
            chat,
        });

    } catch (error) {
        res.status(404).json({
            success: false,
            message: error.message,
        });
    }
};

export const renameChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Chat title is required.",
            });
        }

        const chat = await renameChatService({
            chatId,
            userId: req.user._id,
            title: title.trim(),
        });

        res.status(200).json({
            success: true,
            message: "Chat renamed successfully.",
            chat,
        });

    } catch (error) {
        res.status(404).json({
            success: false,
            message: error.message,
        });
    }
};

export const deleteChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                success: false,
                message: "Password is required to delete a chat.",
            });
        }

        await deleteChatService({
            chatId,
            userId: req.user._id,
            password,
        });

        res.status(200).json({
            success: true,
            message: "Chat deleted successfully.",
        });

    } catch (error) {
        const statusCode = error.statusCode || 500;

        res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to delete chat.",
        });
    }
};;

export const createSummaryController = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { documentIds } = req.body;

        const summary = await createSummary({
            chatId,
            documentIds,
            user: req.user,
        });

        res.status(200).json({
            success: true,
            summary,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const createNotesController = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { documentIds } = req.body;

        const notes = await createNotes({
            chatId,
            documentIds,
            user: req.user,
        });

        res.status(200).json({
            success: true,
            notes,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const createFlashcardsController = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { documentIds } = req.body;

        const flashcards = await createFlashcards({
            chatId,
            documentIds,
            user: req.user,
        });

        res.status(200).json({
            success: true,
            flashcards,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};


export const createQuizController = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { documentIds } = req.body;

        const quiz = await createQuiz({
            chatId,
            documentIds,
            user: req.user,
        });

        res.status(200).json({
            success: true,
            quiz,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
