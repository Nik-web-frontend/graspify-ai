
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    getAdminDocuments,
    updateAdminDocumentStatus,
} from "../services/admin";
import "./admin-dashboard.css";

function AdminDocuments() {
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [actionMessage, setActionMessage] = useState("");
    const [updatingDocumentId, setUpdatingDocumentId] = useState(null);

    useEffect(() => {
        const loadDocuments = async () => {
            try {
                const result = await getAdminDocuments();
                setDocuments(result.documents || []);
            } catch (err) {
                const status = err.response?.status;

                if (status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login", { replace: true });
                    return;
                }

                setError(
                    status === 403
                        ? "You do not have permission to view documents."
                        : err.response?.data?.message ||
                          "Unable to load documents."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDocuments();
    }, [navigate]);

    const filteredDocuments = useMemo(() => {
        const query = search.trim().toLowerCase();

        return documents.filter((doc) => {
            const matchesSearch = [
                doc.title,
                doc.originalFileName,
                doc.uploadedBy?.name,
                doc.uploadedBy?.email,
            ].some((value) => value?.toLowerCase().includes(query));

            const matchesStatus =
                statusFilter === "all" ||
                doc.processingStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [documents, search, statusFilter]);

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatSize = (bytes) => {
        if (typeof bytes !== "number") return "—";
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const handleToggleDocumentStatus = async (doc) => {
        const nextDisabledState = !doc.isDisabled;
        const action = nextDisabledState ? "disable" : "enable";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} "${doc.title}"?`
        );

        if (!confirmed) return;

        setUpdatingDocumentId(doc._id);
        setActionError("");
        setActionMessage("");

        try {
            const result = await updateAdminDocumentStatus(
                doc._id,
                nextDisabledState
            );

            setDocuments((currentDocuments) =>
                currentDocuments.map((currentDoc) =>
                    currentDoc._id === doc._id
                        ? { ...currentDoc, ...result.document }
                        : currentDoc
                )
            );

            setActionMessage(result.message);
        } catch (err) {
            const status = err.response?.status;

            if (status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login", { replace: true });
                return;
            }

            setActionError(
                err.response?.data?.message ||
                "Unable to update document status."
            );
        } finally {
            setUpdatingDocumentId(null);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    };

    return (
        <div className="admin-page">
            <header className="admin-navbar">
                <Link to="/admin" className="admin-brand">
                    <span className="admin-logo-icon">G</span>
                    <span>Graspify AI</span>
                    <span className="admin-badge">ADMIN</span>
                </Link>

                <div className="admin-nav-actions">
                    <Link to="/admin" className="admin-refresh-button">
                        Dashboard
                    </Link>

                    <button
                        className="admin-logout-button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="admin-main">
                <section className="admin-welcome">
                    <span className="admin-eyebrow">ADMINISTRATION</span>
                    <h1>Manage Documents</h1>
                    <p>
                        Manage uploaded PDFs and monitor their processing status.
                    </p>
                </section>

                <section className="admin-stats-grid">
                    <StatCard
                        label="Total Documents"
                        value={documents.length}
                        color="blue"
                    />
                    <StatCard
                        label="Completed"
                        value={documents.filter(
                            (doc) => doc.processingStatus === "completed"
                        ).length}
                        color="green"
                    />
                    <StatCard
                        label="Pending"
                        value={documents.filter(
                            (doc) => doc.processingStatus === "pending"
                        ).length}
                        color="orange"
                    />
                    <StatCard
                        label="Failed"
                        value={documents.filter(
                            (doc) => doc.processingStatus === "failed"
                        ).length}
                        color="purple"
                    />
                </section>

                <section className="admin-panel">
                    <div className="admin-section-heading">
                        <div>
                            <h2>
                                Uploaded Documents ({filteredDocuments.length})
                            </h2>
                            <p>Search, filter, and manage uploaded documents.</p>
                        </div>
                    </div>

                    <div className="admin-document-filters">
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search title or uploader..."
                            aria-label="Search documents"
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label="Filter by processing status"
                        >
                            <option value="all">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                        </select>
                    </div>

                    {actionMessage && (
                        <div className="admin-success" role="status">
                            {actionMessage}
                        </div>
                    )}

                    {actionError && (
                        <div className="admin-error" role="alert">
                            {actionError}
                        </div>
                    )}

                    {loading ? (
                        <div className="admin-state">Loading documents...</div>
                    ) : error ? (
                        <div className="admin-error" role="alert">
                            {error}
                        </div>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Document</th>
                                        <th>Uploaded By</th>
                                        <th>File Size</th>
                                        <th>Processing</th>
                                        <th>Access</th>
                                        <th>Uploaded On</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredDocuments.length ? (
                                        filteredDocuments.map((doc) => (
                                            <tr key={doc._id}>
                                                <td className="admin-name-cell">
                                                    <div>{doc.title}</div>
                                                    <small className="admin-file-name">
                                                        {doc.originalFileName}
                                                    </small>
                                                </td>

                                                <td>
                                                    <div>
                                                        {doc.uploadedBy?.name || "Unknown"}
                                                    </div>
                                                    <small className="admin-file-name">
                                                        {doc.uploadedBy?.email || ""}
                                                    </small>
                                                </td>

                                                <td>{formatSize(doc.fileSize)}</td>

                                                <td>
                                                    <span
                                                        className={`admin-status status-${doc.processingStatus}`}
                                                    >
                                                        {doc.processingStatus}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`admin-status-badge ${
                                                            doc.isDisabled
                                                                ? "admin-status-disabled"
                                                                : "admin-status-enabled"
                                                        }`}
                                                    >
                                                        {doc.isDisabled
                                                            ? "Disabled"
                                                            : "Enabled"}
                                                    </span>
                                                </td>

                                                <td>{formatDate(doc.createdAt)}</td>

                                                <td>
                                                    <button
                                                        type="button"
                                                        className={
                                                            doc.isDisabled
                                                                ? "admin-enable-button"
                                                                : "admin-disable-button"
                                                        }
                                                        disabled={
                                                            updatingDocumentId === doc._id
                                                        }
                                                        onClick={() =>
                                                            handleToggleDocumentStatus(doc)
                                                        }
                                                    >
                                                        {updatingDocumentId === doc._id
                                                            ? "Updating..."
                                                            : doc.isDisabled
                                                              ? "Enable"
                                                              : "Disable"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7">
                                                No matching documents found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

function StatCard({ label, value, color }) {
    return (
        <article className="admin-stat-card">
            <div className={`admin-stat-icon ${color}`}>▤</div>
            <p>{label}</p>
            <strong>{value}</strong>
        </article>
    );
}

export default AdminDocuments;
