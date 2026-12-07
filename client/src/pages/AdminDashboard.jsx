
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAdminDashboard } from "../services/admin";
import { Link } from "react-router-dom";
import "./admin-dashboard.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getAdminDashboard();
            setData(result);
        } catch (err) {
            const status = err.response?.status;

            if (status === 401) {
                localStorage.removeItem("token");
                navigate("/login", { replace: true });
                return;
            }

            if (status === 403) {
                setError("You do not have permission to view this page.");
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
    };

    const stats = data?.stats;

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

    return (
        <div className="admin-page">
            <header className="admin-navbar">
                <a href="/dashboard" className="admin-brand">
                    <span className="admin-logo-icon">G</span>
                    <span>Graspify AI</span>
                    <span className="admin-badge">ADMIN</span>
                </a>

                <div className="admin-nav-actions">
                    <button
                        className="admin-refresh-button"
                        onClick={loadDashboard}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "↻ Refresh"}
                    </button>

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
                    <h1>Admin Dashboard</h1>
                    <p>
                        Monitor users, documents, and processing activity
                        across Graspify AI.
                    </p>
                </section>

                {error && (
                    <div className="admin-error" role="alert">
                        <span>{error}</span>

                        <button onClick={loadDashboard}>
                            Try again
                        </button>
                    </div>
                )}

                {loading && !data ? (
                    <div className="admin-state">
                        Loading dashboard data...
                    </div>
                ) : data ? (
                    <>
                        <section className="admin-stats-grid">
                            <StatCard
                                label="Total Users"
                                value={stats.totalUsers}
                                icon="♙"
                                color="blue"
                            />

                            <StatCard
                                label="Total Documents"
                                value={stats.totalDocuments}
                                icon="▤"
                                color="purple"
                            />

                            <StatCard
                                label="Pending Documents"
                                value={stats.pendingDocuments}
                                icon="◷"
                                color="orange"
                            />

                            <StatCard
                                label="Failed Documents"
                                value={stats.failedDocuments}
                                icon="!"
                                color="green"
                            />
                        </section>

                        <section className="admin-secondary-stats">
                            {/* <div>
                                <span>Pending Documents</span>
                                <strong>{stats.pendingDocuments}</strong>
                            </div> */}

                            <div>
                                <span>Recently Registered</span>
                                <strong>{data.recentUsers.length}</strong>
                            </div>

                            <div>
                                <span>Recent Uploads</span>
                                <strong>{data.recentDocuments.length}</strong>
                            </div>
                        </section>

                        <section className="admin-panel">

                            <div className="admin-section-heading admin-users-heading">
                                <div>
                                    <h2>Recent Users</h2>
                                    <p>Latest registered user accounts</p>
                                </div>

                                <Link to="/admin/users" className="admin-manage-users-btn">
                                    Manage Users →
                                </Link>
                            </div>

                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Verification</th>
                                            <th>Joined</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {data.recentUsers.length ? (
                                            data.recentUsers.map((user) => (
                                                <tr key={user._id}>
                                                    <td className="admin-name-cell">
                                                        {user.name}
                                                    </td>
                                                    <td>{user.email}</td>
                                                    <td>
                                                        <span
                                                            className={`admin-status ${user.isVerified
                                                                ? "status-completed"
                                                                : "status-pending"
                                                                }`}
                                                        >
                                                            {user.isVerified
                                                                ? "Verified"
                                                                : "Unverified"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {formatDate(user.createdAt)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4">
                                                    No users found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="admin-panel">
                            <div className="admin-section-heading admin-users-heading">
                                <div>
                                    <h2>Recent Documents</h2>
                                    <p>Latest uploaded study materials</p>
                                </div>
                                <Link
                                    to="/admin/documents"
                                    className="admin-manage-users-btn"
                                >
                                    Manage Documents →
                                </Link>
                            </div>

                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Document</th>
                                            <th>Uploaded By</th>
                                            <th>Size</th>
                                            <th>Status</th>
                                            <th>Uploaded</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {data.recentDocuments.length ? (
                                            data.recentDocuments.map((doc) => (
                                                <tr key={doc._id}>
                                                    <td className="admin-name-cell">
                                                        {doc.title}
                                                    </td>
                                                    <td>
                                                        {doc.uploadedBy?.name || "Unknown"}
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
                                                        {formatDate(doc.createdAt)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5">
                                                    No documents found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                ) : null}
            </main>
        </div>
    );
}

function StatCard({ label, value, icon, color }) {
    return (
        <article className="admin-stat-card">
            <div className={`admin-stat-icon ${color}`}>
                {icon}
            </div>

            <p>{label}</p>
            <strong>{value ?? 0}</strong>
        </article>
    );
}

export default AdminDashboard;
