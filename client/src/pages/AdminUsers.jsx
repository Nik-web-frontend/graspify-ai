
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    getAdminUsers,
    updateAdminUserStatus,
} from "../services/admin";
import "./admin-dashboard.css";

function AdminUsers() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [actionMessage, setActionMessage] = useState("");
    const [updatingUserId, setUpdatingUserId] = useState(null);

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const result = await getAdminUsers();
                setUsers(result.users || []);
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
                        ? "You do not have permission to view users."
                        : err.response?.data?.message ||
                        "Unable to load users."
                );
            } finally {
                setLoading(false);
            }
        };

        loadUsers();
    }, [navigate]);

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return users;

        return users.filter((user) =>
            `${user.name} ${user.email}`.toLowerCase().includes(query)
        );
    }, [users, search]);

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const handleToggleUserStatus = async (user) => {
        console.log("Disable/Enable clicked:", user);
        const nextDisabledState = !user.isDisabled;
        const action = nextDisabledState ? "disable" : "enable";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${user.name}'s account?`
        );

        if (!confirmed) return;

        setUpdatingUserId(user._id);
        setActionError("");
        setActionMessage("");

        try {
            const result = await updateAdminUserStatus(
                user._id,
                nextDisabledState
            );
            console.log("Sending status update:", user._id, nextDisabledState);

            setUsers((currentUsers) =>
                currentUsers.map((currentUser) =>
                    currentUser._id === user._id
                        ? { ...currentUser, ...result.user }
                        : currentUser
                )
            );

            setActionMessage(result.message);
        } catch (err) {
            console.error("Status update failed:", err);
            const status = err.response?.status;

            if (status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login", { replace: true });
                return;
            }

            setActionError(
                err.response?.data?.message ||
                "Unable to update user status."
            );
        } finally {
            setUpdatingUserId(null);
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
                    <h1>Manage Users</h1>
                    <p>
                        View accounts and manage user access to Graspify AI.
                    </p>
                </section>

                <section className="admin-panel">
                    <div className="admin-section-heading">
                        <div>
                            <h2>Registered Users ({filteredUsers.length})</h2>
                            <p>Search by name or email and manage account status.</p>
                        </div>
                    </div>

                    <div style={{ padding: "20px 24px" }}>
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search users..."
                            aria-label="Search users by name or email"
                            style={{
                                width: "100%",
                                maxWidth: "420px",
                                padding: "12px 14px",
                                border: "1px solid #cbd5e1",
                                borderRadius: "8px",
                                fontSize: "14px",
                                outlineColor: "#2563eb",
                            }}
                        />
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
                        <div className="admin-state">Loading users...</div>
                    ) : error ? (
                        <div className="admin-error" role="alert">
                            {error}
                        </div>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Joined</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredUsers.length > 0 ? (
                                        filteredUsers.map((user) => (
                                            <tr key={user._id}>
                                                <td className="admin-name-cell">
                                                    {user.name}
                                                </td>
                                                <td>{user.email}</td>
                                                <td>{formatDate(user.createdAt)}</td>
                                                <td>
                                                    <span
                                                        className={`admin-status-badge ${user.isDisabled
                                                            ? "admin-status-disabled"
                                                            : "admin-status-enabled"
                                                            }`}
                                                    >
                                                        {user.isDisabled
                                                            ? "Disabled"
                                                            : "Enabled"}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className={
                                                            user.isDisabled
                                                                ? "admin-enable-button"
                                                                : "admin-disable-button"
                                                        }
                                                        disabled={
                                                            updatingUserId === user._id
                                                        }
                                                        onClick={() =>
                                                            handleToggleUserStatus(user)
                                                        }
                                                    >
                                                        {updatingUserId === user._id
                                                            ? "Updating..."
                                                            : user.isDisabled
                                                                ? "Enable"
                                                                : "Disable"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5">
                                                {users.length
                                                    ? "No users match your search."
                                                    : "No registered users found."}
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

export default AdminUsers;
