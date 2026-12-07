
import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api",
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export const getAdminDashboard = async () => {
    const response = await API.get("/admin/dashboard");
    return response.data;
};

export const getAdminUsers = async () => {
    const response = await API.get("/admin/users");
    return response.data;
};


export const getAdminDocuments = async () => {
    const response = await API.get("/admin/documents");
    return response.data;
};
export const updateAdminUserStatus = async (userId, isDisabled) => {
    const response = await API.patch(
        `/admin/users/${userId}/status`,
        { isDisabled }
    );

    return response.data;
};

export const updateAdminDocumentStatus = async (documentId, isDisabled) => {
    const response = await API.patch(
        `/admin/documents/${documentId}/status`,
        { isDisabled }
    );

    return response.data;
};