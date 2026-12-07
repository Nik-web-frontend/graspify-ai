import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { createChat, getChats, renameChat, deleteChat }
  from "../services/chat";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileLines } from "@fortawesome/free-solid-svg-icons";

import { faRectangleList } from "@fortawesome/free-solid-svg-icons";

import { faLayerGroup } from "@fortawesome/free-solid-svg-icons";


import { faBrain } from "@fortawesome/free-solid-svg-icons";

const Sidebar = ({
  chatId,
  refreshTrigger = 0,
  hasDocuments = false,
  onSummaryClick,
  onNotesClick,
  onFlashcardsClick,
  onQuizClick,
}) => {
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);

  const [menuChatId, setMenuChatId] = useState(null);
  const [renamingChatId, setRenamingChatId] = useState(null);
  const [renameTitle, setRenameTitle] = useState("");

  const [deleteChatData, setDeleteChatData] = useState(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingChat, setDeletingChat] = useState(false);

  const handleCreateChat = async () => {
    try {
      const response = await createChat();

      console.log(response);

      navigate(`/chats/${response.chat._id}`);

    } catch (error) {
      console.error(
        error.response?.data || error.message
      );
    }
  };

  const fetchChats = async () => {
    try {
      const response = await getChats();

      setChats(response.chats);

    } catch (error) {
      console.error(
        error.response?.data || error.message
      );
    }
  };

  useEffect(() => {
    fetchChats();
  }, [refreshTrigger]);

  const handleRename = async (chat) => {
    const newTitle = renameTitle.trim();

    if (!newTitle) {
      return;
    }

    try {
      const response = await renameChat(
        chat._id,
        newTitle
      );

      setChats((prevChats) =>
        prevChats.map((item) =>
          item._id === chat._id
            ? response.chat
            : item
        )
      );

      setRenamingChatId(null);
      setRenameTitle("");
      setMenuChatId(null);

    } catch (error) {
      console.error(
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
        "Failed to rename chat."
      );
    }
  };


  const handleDelete = (chat) => {
    setDeleteChatData(chat);
    setDeletePassword("");
    setDeleteError("");
    setMenuChatId(null);
  };

  const closeDeleteModal = () => {
    if (deletingChat) return;

    setDeleteChatData(null);
    setDeletePassword("");
    setDeleteError("");
  };

  const confirmDeleteChat = async () => {
    if (!deleteChatData) return;

    if (!deletePassword.trim()) {
      setDeleteError("Please enter your password.");
      return;
    }

    try {
      setDeletingChat(true);
      setDeleteError("");

      // The service and backend will be updated next
      await deleteChat(deleteChatData._id, deletePassword);

      setChats((prevChats) =>
        prevChats.filter(
          (item) => item._id !== deleteChatData._id
        )
      );

      if (deleteChatData._id === chatId) {
        navigate("/dashboard", { replace: true });
      }

      setDeleteChatData(null);
      setDeletePassword("");
    } catch (error) {
      setDeleteError(
        error.response?.data?.message ||
        "Failed to delete chat. Please try again."
      );
    } finally {
      setDeletingChat(false);
    }
  };


  return (
    <aside className="dashboard-sidebar">

      {/* New Chat */}
      <button
        className="new-chat-button"
        onClick={handleCreateChat}
      >
        + New Chat
      </button>


      {/* Recent Chats */}
      <div className="sidebar-section">

        <p className="sidebar-section-title">
          Recent Chats
        </p>

        <div className="chat-list">

          {chats.length > 0 ? (

            chats.map((chat) => (

              <div
                key={chat._id}
                className={`sidebar-chat-wrapper ${chat._id === chatId ? "active" : ""
                  }`}
              >
                {renamingChatId === chat._id ? (
                  <div className="chat-rename-box">
                    <input
                      type="text"
                      value={renameTitle}
                      onChange={(e) =>
                        setRenameTitle(e.target.value)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleRename(chat);
                        }

                        if (e.key === "Escape") {
                          setRenamingChatId(null);
                          setRenameTitle("");
                        }
                      }}
                      autoFocus
                    />

                    <button
                      onClick={() => handleRename(chat)}
                    >
                      ✓
                    </button>

                    <button
                      onClick={() => {
                        setRenamingChatId(null);
                        setRenameTitle("");
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      className="sidebar-chat"
                      onClick={() =>
                        navigate(`/chats/${chat._id}`)
                      }
                    >
                      {/* <span className="chat-icon">
                        💬
                      </span> */}

                      <span className="chat-title">
                        {chat.title}
                      </span>
                    </button>

                    <button
                      className="chat-menu-button"
                      onClick={(e) => {
                        e.stopPropagation();

                        setMenuChatId(
                          menuChatId === chat._id
                            ? null
                            : chat._id
                        );
                      }}
                    >
                      ⋯
                    </button>

                    {menuChatId === chat._id && (
                      <div className="chat-menu">
                        <button
                          onClick={() => {
                            setRenamingChatId(chat._id);
                            setRenameTitle(chat.title);
                            setMenuChatId(null);
                          }}
                        >
                          Rename
                        </button>

                        <button
                          className="delete-chat-option"
                          onClick={() => handleDelete(chat)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

            ))

          ) : (

            <p className="no-chats">
              No chats yet
            </p>

          )}

        </div>

      </div>


      {/* Study Tools */}
      <div className="sidebar-section study-tools">

        <p className="sidebar-section-title">
          Study Tools
        </p>

        <button
          className="sidebar-tool"
          onClick={onSummaryClick}
          disabled={!chatId || !hasDocuments}
        >
          <FontAwesomeIcon icon={faFileLines} style={{ color: "rgb(116, 192, 252)", fontSize: "18px" }} />
          <span>Summaries</span>
        </button>

        <button
          className="sidebar-tool"
          onClick={onNotesClick}
          disabled={!chatId || !hasDocuments}
        >
          <FontAwesomeIcon icon={faRectangleList} style={{ color: "rgb(116, 192, 252)", fontSize: "18px" }} />
          <span>Notes</span>
        </button>


        <button
          className="sidebar-tool"
          onClick={onFlashcardsClick}
          disabled={!chatId || !hasDocuments}
        >
          <FontAwesomeIcon icon={faLayerGroup} style={{ color: "rgb(116, 192, 252)", fontSize: "18px" }} />
          <span>Flashcards</span>
        </button>



        <button
          className="sidebar-tool"
          onClick={onQuizClick}
          disabled={!chatId || !hasDocuments}
          title={
            !hasDocuments
              ? "Upload a document first"
              : "Generate a quiz"
          }
        >
          <FontAwesomeIcon icon={faBrain} style={{ color: "rgb(116, 192, 252)", fontSize: "18px" }} />
          <span>Quizzes</span>
        </button>


      </div>


      {/* Bottom */}
      {/* <div className="sidebar-bottom">

        <button className="sidebar-tool">
          ⚙️
          <span>Settings</span>
        </button>

      </div> */}

      {deleteChatData && (
        <div
          className="delete-modal-overlay"
          onClick={closeDeleteModal}
        >
          <div
            className="delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="delete-modal-icon">
              🗑️
            </div>

            <div className="delete-modal-content">
              <h3>
                Delete chat?
              </h3>

              <p>
                Are you sure you want to permanently
                delete{" "}
                <strong>
                  "{deleteChatData.title}"
                </strong>
                ?
              </p>

              <span className="delete-modal-warning">
                This will delete the chat, messages,
                and uploaded study material.
              </span>


              <div className="delete-password-field">
                <label htmlFor="delete-chat-password">
                  Confirm your account password
                </label>

                <input
                  id="delete-chat-password"
                  type="password"
                  value={deletePassword}
                  onChange={(e) => {
                    setDeletePassword(e.target.value);
                    setDeleteError("");
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={deletingChat}
                  autoFocus
                />

                {deleteError && (
                  <p className="delete-password-error" role="alert">
                    {deleteError}
                  </p>
                )}
              </div>

            </div>

            <div className="delete-modal-actions">
              <button
                className="cancel-delete-button"
                onClick={closeDeleteModal}
              >
                Cancel
              </button>

              <button
                className="confirm-delete-button"
                onClick={confirmDeleteChat}
                disabled={deletingChat}
              >
                {deletingChat ? "Verifying..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </aside>
  );
};

export default Sidebar;