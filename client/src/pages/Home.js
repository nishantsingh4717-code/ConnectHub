import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Home() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [content, setContent] = useState("");
  const [creatingPost, setCreatingPost] = useState(false);

  const [activeComment, setActiveComment] = useState(null);
  const [commentText, setCommentText] = useState("");

  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }, [navigate]);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await axios.get(
        `${API_URL}/posts`,
        authConfig
      );

      if (response.data.success) {
        setPosts(response.data.posts || []);
      }
    } catch (err) {
      console.error("Fetch Posts Error:", err);

      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load posts"
      );
    } finally {
      setLoading(false);
    }
  }, [authConfig, handleLogout, navigate, token]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleCreatePost = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      return;
    }

    try {
      setCreatingPost(true);

      const response = await axios.post(
        `${API_URL}/posts`,
        {
          content: content.trim(),
        },
        authConfig
      );

      if (response.data.success) {
        setPosts((prev) => [
          response.data.post,
          ...prev,
        ]);

        setContent("");
      }
    } catch (err) {
      console.error("Create Post Error:", err);

      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      alert(
        err.response?.data?.message ||
          "Unable to create post"
      );
    } finally {
      setCreatingPost(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const response = await axios.post(
        `${API_URL}/posts/${postId}/like`,
        {},
        authConfig
      );

      if (response.data.success) {
        setPosts((prevPosts) =>
          prevPosts.map((post) => {
            if (post._id !== postId) {
              return post;
            }

            const currentUserId =
              user?.id?.toString();

            let updatedLikes = [
              ...(post.likes || []),
            ];

            const index =
              updatedLikes.findIndex(
                (id) =>
                  id.toString() ===
                  currentUserId
              );

            if (response.data.liked) {
              if (
                index === -1 &&
                currentUserId
              ) {
                updatedLikes.push(
                  currentUserId
                );
              }
            } else {
              if (index !== -1) {
                updatedLikes.splice(
                  index,
                  1
                );
              }
            }

            return {
              ...post,
              likes: updatedLikes,
            };
          })
        );
      }
    } catch (err) {
      console.error("Like Error:", err);

      if (err.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const handleComment = async (postId) => {
    if (!commentText.trim()) {
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/posts/${postId}/comments`,
        {
          text: commentText.trim(),
        },
        authConfig
      );

      if (response.data.success) {
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post._id === postId
              ? response.data.post
              : post
          )
        );

        setCommentText("");
        setActiveComment(null);
      }
    } catch (err) {
      console.error("Comment Error:", err);

      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      alert(
        err.response?.data?.message ||
          "Unable to add comment"
      );
    }
  };

  const handleDeletePost = async (postId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await axios.delete(
        `${API_URL}/posts/${postId}`,
        authConfig
      );

      if (response.data.success) {
        setPosts((prevPosts) =>
          prevPosts.filter(
            (post) => post._id !== postId
          )
        );
      }
    } catch (err) {
      console.error(
        "Delete Post Error:",
        err
      );

      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      alert(
        err.response?.data?.message ||
          "Unable to delete post"
      );
    }
  };

  const handleSearch = async (e) => {
    const value = e.target.value;

    setSearch(value);

    if (!value.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setSearching(true);

      const response = await axios.get(
        `${API_URL}/users/search?query=${encodeURIComponent(
          value
        )}`,
        authConfig
      );

      if (response.data.success) {
        setSearchResults(
          response.data.users || []
        );
      }
    } catch (err) {
      console.error("Search Error:", err);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const isPostLiked = (post) => {
    const currentUserId =
      user?.id?.toString();

    if (!currentUserId) {
      return false;
    }

    return (post.likes || []).some(
      (id) =>
        id.toString() === currentUserId
    );
  };

  if (!token) {
    return null;
  }

  return (
    <div style={styles.page}>

      <nav style={styles.navbar}>

        <div
          style={styles.logo}
          onClick={() => navigate("/")}
        >
          ConnectHub
        </div>

        <div style={styles.navLinks}>

          <button
            style={styles.navButton}
            onClick={() => navigate("/")}
          >
            🏠 Home
          </button>

          <button
            style={styles.navButton}
            onClick={() =>
              navigate("/notifications")
            }
          >
            🔔 Notifications
          </button>

          <button
            style={styles.navButton}
            onClick={() =>
              navigate("/profile")
            }
          >
            👤 Profile
          </button>

          <button
            style={styles.logoutButton}
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>
      </nav>

      <div style={styles.main}>

        <aside style={styles.sidebar}>

          <div style={styles.profileCard}>

            <div style={styles.avatar}>
              {user?.name
                ? user.name
                    .charAt(0)
                    .toUpperCase()
                : "U"}
            </div>

            <h3 style={styles.profileName}>
              {user?.name || "User"}
            </h3>

            <p style={styles.username}>
              @{user?.username || "username"}
            </p>

            <button
              style={styles.profileButton}
              onClick={() =>
                navigate("/profile")
              }
            >
              View Profile
            </button>

          </div>

          <div style={styles.sideCard}>

            <h4 style={styles.sideTitle}>
              Quick Links
            </h4>

            <button
              style={styles.sideLink}
              onClick={() =>
                navigate("/notifications")
              }
            >
              🔔 Notifications
            </button>

            <button
              style={styles.sideLink}
              onClick={() =>
                navigate("/saved-posts")
              }
            >
              🔖 Saved Posts
            </button>

            <button
              style={styles.sideLink}
              onClick={() =>
                navigate("/search")
              }
            >
              🔎 Find People
            </button>

          </div>

        </aside>

        <main style={styles.feed}>

          <div style={styles.searchWrapper}>

            <input
              value={search}
              onChange={handleSearch}
              placeholder="Search people..."
              style={styles.searchInput}
            />

            {search &&
              searchResults.length > 0 && (
                <div
                  style={styles.searchResults}
                >
                  {searchResults.map(
                    (person) => (
                      <div
                        key={person._id}
                        style={
                          styles.searchPerson
                        }
                        onClick={() =>
                          navigate(
                            `/users/${person._id}`
                          )
                        }
                      >

                        <div
                          style={
                            styles.smallAvatar
                          }
                        >
                          {person.name
                            ?.charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>

                          <strong>
                            {person.name}
                          </strong>

                          <div
                            style={
                              styles.searchUsername
                            }
                          >
                            @{person.username}
                          </div>

                        </div>

                      </div>
                    )
                  )}
                </div>
              )}

            {searching && (
              <div
                style={
                  styles.searchLoading
                }
              >
                Searching...
              </div>
            )}

          </div>

          <div style={styles.createCard}>

            <div style={styles.createTop}>

              <div style={styles.avatar}>
                {user?.name
                  ?.charAt(0)
                  .toUpperCase() || "U"}
              </div>

              <textarea
                value={content}
                onChange={(e) =>
                  setContent(e.target.value)
                }
                placeholder={`What's on your mind, ${
                  user?.name || "User"
                }?`}
                style={styles.textarea}
                maxLength={500}
              />

            </div>

            <div style={styles.createBottom}>

              <span
                style={styles.characterCount}
              >
                {content.length}/500
              </span>

              <button
                onClick={handleCreatePost}
                disabled={
                  creatingPost ||
                  !content.trim()
                }
                style={{
                  ...styles.postButton,
                  opacity:
                    creatingPost ||
                    !content.trim()
                      ? 0.6
                      : 1,
                }}
              >
                {creatingPost
                  ? "Posting..."
                  : "Post"}
              </button>

            </div>

          </div>

          {loading && (
            <div
              style={styles.centerMessage}
            >
              <div style={styles.spinner}>
                ⏳
              </div>

              <p>Loading posts...</p>
            </div>
          )}

          {error && !loading && (
            <div style={styles.errorCard}>

              <h3>
                Something went wrong
              </h3>

              <p>{error}</p>

              <button
                onClick={fetchPosts}
                style={styles.retryButton}
              >
                Try Again
              </button>

            </div>
          )}

          {!loading &&
            !error &&
            posts.length === 0 && (
              <div style={styles.emptyCard}>

                <div
                  style={styles.emptyIcon}
                >
                  ✨
                </div>

                <h2>No posts yet</h2>

                <p>
                  Be the first person to
                  share something with
                  ConnectHub.
                </p>

              </div>
            )}

          {!loading &&
            !error &&
            posts.map((post) => {

              const liked =
                isPostLiked(post);

              const isOwner =
                post.author?._id?.toString() ===
                user?.id?.toString();

              return (
                <article
                  key={post._id}
                  style={styles.postCard}
                >

                  <div
                    style={styles.postHeader}
                  >

                    <div
                      style={styles.postUser}
                      onClick={() =>
                        post.author?._id &&
                        navigate(
                          `/users/${post.author._id}`
                        )
                      }
                    >

                      <div
                        style={styles.avatar}
                      >
                        {post.author?.name
                          ?.charAt(0)
                          .toUpperCase() ||
                          "U"}
                      </div>

                      <div>

                        <h3
                          style={
                            styles.postAuthor
                          }
                        >
                          {post.author?.name ||
                            "Unknown User"}
                        </h3>

                        <p
                          style={
                            styles.postUsername
                          }
                        >
                          @
                          {post.author
                            ?.username ||
                            "user"}
                        </p>

                      </div>

                    </div>

                    {isOwner && (
                      <button
                        style={
                          styles.deleteButton
                        }
                        onClick={() =>
                          handleDeletePost(
                            post._id
                          )
                        }
                        title="Delete post"
                      >
                        🗑️
                      </button>
                    )}

                  </div>

                  <p
                    style={styles.postContent}
                  >
                    {post.content}
                  </p>

                  {post.image && (
                    <img
                      src={post.image}
                      alt="Post"
                      style={styles.postImage}
                    />
                  )}

                  <div
                    style={styles.postStats}
                  >

                    <span>
                      ❤️{" "}
                      {post.likes?.length ||
                        0}{" "}
                      likes
                    </span>

                    <span>
                      💬{" "}
                      {post.comments?.length ||
                        0}{" "}
                      comments
                    </span>

                  </div>

                  <div style={styles.actions}>

                    <button
                      style={{
                        ...styles.actionButton,
                        color: liked
                          ? "#e63946"
                          : "#555",
                      }}
                      onClick={() =>
                        handleLike(
                          post._id
                        )
                      }
                    >
                      {liked
                        ? "❤️ Liked"
                        : "♡ Like"}
                    </button>

                    <button
                      style={
                        styles.actionButton
                      }
                      onClick={() =>
                        setActiveComment(
                          activeComment ===
                            post._id
                            ? null
                            : post._id
                        )
                      }
                    >
                      💬 Comment
                    </button>

                  </div>

                  {activeComment ===
                    post._id && (
                    <div
                      style={
                        styles.commentBox
                      }
                    >

                      <input
                        value={commentText}
                        onChange={(e) =>
                          setCommentText(
                            e.target.value
                          )
                        }
                        placeholder="Write a comment..."
                        style={
                          styles.commentInput
                        }
                        maxLength={300}
                        onKeyDown={(e) => {
                          if (
                            e.key ===
                              "Enter" &&
                            commentText.trim()
                          ) {
                            handleComment(
                              post._id
                            );
                          }
                        }}
                      />

                      <button
                        style={
                          styles.commentButton
                        }
                        onClick={() =>
                          handleComment(
                            post._id
                          )
                        }
                      >
                        Send
                      </button>

                    </div>
                  )}

                  {post.comments?.length >
                    0 && (
                    <div
                      style={
                        styles.comments
                      }
                    >

                      {post.comments
                        .slice(-3)
                        .map((comment) => (
                          <div
                            key={
                              comment._id
                            }
                            style={
                              styles.comment
                            }
                          >

                            <div
                              style={
                                styles.commentAvatar
                              }
                            >
                              {comment.user?.name
                                ?.charAt(0)
                                .toUpperCase() ||
                                "U"}
                            </div>

                            <div
                              style={
                                styles.commentContent
                              }
                            >

                              <strong>
                                {comment.user
                                  ?.name ||
                                  "User"}
                              </strong>

                              <p
                                style={
                                  styles.commentText
                                }
                              >
                                {comment.text}
                              </p>

                            </div>

                          </div>
                        ))}

                    </div>
                  )}

                  <div
                    style={styles.postDate}
                  >
                    {new Date(
                      post.createdAt
                    ).toLocaleString()}
                  </div>

                </article>
              );
            })}

        </main>

        <aside
          style={styles.rightSidebar}
        >

          <div style={styles.infoCard}>

            <h3>
              Welcome to ConnectHub 👋
            </h3>

            <p>
              Connect with people, share
              your thoughts and discover
              new posts.
            </p>

          </div>

          <div style={styles.infoCard}>

            <h3>
              ConnectHub Features
            </h3>

            <div style={styles.feature}>
              ❤️ Like posts
            </div>

            <div style={styles.feature}>
              💬 Comment
            </div>

            <div style={styles.feature}>
              👥 Follow people
            </div>

            <div style={styles.feature}>
              🔔 Notifications
            </div>

            <div style={styles.feature}>
              🔖 Save posts
            </div>

          </div>

        </aside>

      </div>

    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #f5f7fb, #eef2ff)",
    color: "#222",
  },

  navbar: {
    height: "70px",
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 40px",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow:
      "0 2px 12px rgba(0,0,0,0.05)",
  },

  logo: {
    fontSize: "25px",
    fontWeight: "800",
    cursor: "pointer",
    background:
      "linear-gradient(90deg, #4f46e5, #9333ea)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  navButton: {
    border: "none",
    background: "transparent",
    padding: "10px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },

  logoutButton: {
    border: "none",
    background: "#111827",
    color: "#ffffff",
    padding: "10px 17px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },

  main: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "30px 20px",
    display: "grid",
    gridTemplateColumns:
      "230px minmax(400px, 650px) 260px",
    gap: "25px",
    alignItems: "start",
  },

  sidebar: {
    position: "sticky",
    top: "95px",
  },

  profileCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "25px 18px",
    textAlign: "center",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
    marginBottom: "20px",
  },

  avatar: {
    width: "52px",
    height: "52px",
    borderRadius: "50%",
    background:
      "linear-gradient(135deg, #4f46e5, #9333ea)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    fontSize: "20px",
    flexShrink: 0,
  },

  profileName: {
    margin: "12px 0 4px",
    fontSize: "17px",
  },

  username: {
    margin: 0,
    color: "#777",
    fontSize: "13px",
  },

  profileButton: {
    width: "100%",
    marginTop: "18px",
    padding: "10px",
    border: "none",
    borderRadius: "8px",
    background: "#eef2ff",
    color: "#4f46e5",
    cursor: "pointer",
    fontWeight: "700",
  },

  sideCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "18px",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
  },

  sideTitle: {
    marginTop: 0,
    marginBottom: "12px",
  },

  sideLink: {
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "11px 5px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "14px",
  },

  feed: {
    minWidth: 0,
  },

  searchWrapper: {
    position: "relative",
    marginBottom: "18px",
  },

  searchInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px 18px",
    border: "1px solid #ddd",
    borderRadius: "14px",
    outline: "none",
    fontSize: "14px",
    background: "#ffffff",
  },

  searchResults: {
    position: "absolute",
    top: "55px",
    left: 0,
    right: 0,
    background: "#ffffff",
    borderRadius: "12px",
    boxShadow:
      "0 10px 30px rgba(0,0,0,0.12)",
    zIndex: 20,
    overflow: "hidden",
  },

  searchPerson: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 15px",
    cursor: "pointer",
    borderBottom:
      "1px solid #eee",
  },

  smallAvatar: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "#4f46e5",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
  },

  searchUsername: {
    color: "#777",
    fontSize: "12px",
    marginTop: "3px",
  },

  searchLoading: {
    position: "absolute",
    top: "55px",
    width: "100%",
    boxSizing: "border-box",
    background: "#ffffff",
    padding: "15px",
    borderRadius: "12px",
    boxShadow:
      "0 10px 30px rgba(0,0,0,0.1)",
    zIndex: 20,
  },

  createCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "20px",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
    marginBottom: "20px",
  },

  createTop: {
    display: "flex",
    gap: "15px",
  },

  textarea: {
    flex: 1,
    minHeight: "80px",
    resize: "vertical",
    border: "none",
    outline: "none",
    fontSize: "15px",
    fontFamily: "inherit",
    padding: "8px",
  },

  createBottom: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop:
      "1px solid #eee",
    paddingTop: "14px",
    marginTop: "10px",
  },

  characterCount: {
    color: "#888",
    fontSize: "12px",
  },

  postButton: {
    border: "none",
    borderRadius: "9px",
    padding: "10px 22px",
    background:
      "linear-gradient(90deg, #4f46e5, #7c3aed)",
    color: "#ffffff",
    cursor: "pointer",
    fontWeight: "700",
  },

  postCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "20px",
    marginBottom: "18px",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
  },

  postHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  postUser: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    cursor: "pointer",
  },

  postAuthor: {
    margin: 0,
    fontSize: "15px",
  },

  postUsername: {
    margin: "3px 0 0",
    color: "#888",
    fontSize: "12px",
  },

  deleteButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "17px",
  },

  postContent: {
    fontSize: "15px",
    lineHeight: 1.6,
    margin: "18px 0 15px",
    whiteSpace: "pre-wrap",
  },

  postImage: {
    width: "100%",
    borderRadius: "12px",
    maxHeight: "500px",
    objectFit: "cover",
  },

  postStats: {
    display: "flex",
    justifyContent: "space-between",
    padding: "13px 0",
    color: "#777",
    fontSize: "13px",
    borderBottom:
      "1px solid #eee",
  },

  actions: {
    display: "flex",
    gap: "10px",
    marginTop: "8px",
  },

  actionButton: {
    flex: 1,
    border: "none",
    background: "transparent",
    padding: "11px",
    cursor: "pointer",
    borderRadius: "8px",
    fontWeight: "600",
  },

  commentBox: {
    display: "flex",
    gap: "8px",
    marginTop: "12px",
  },

  commentInput: {
    flex: 1,
    padding: "11px 13px",
    border: "1px solid #ddd",
    borderRadius: "9px",
    outline: "none",
  },

  commentButton: {
    border: "none",
    borderRadius: "9px",
    padding: "0 16px",
    background: "#4f46e5",
    color: "#ffffff",
    cursor: "pointer",
  },

  comments: {
    marginTop: "15px",
    paddingTop: "12px",
    borderTop:
      "1px solid #eee",
  },

  comment: {
    display: "flex",
    gap: "10px",
    marginBottom: "12px",
  },

  commentAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "#e0e7ff",
    color: "#4f46e5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "13px",
    flexShrink: 0,
  },

  commentContent: {
    background: "#f5f6fa",
    borderRadius: "10px",
    padding: "8px 12px",
    flex: 1,
  },

  commentText: {
    margin: "4px 0 0",
    fontSize: "14px",
    lineHeight: 1.4,
  },

  postDate: {
    marginTop: "12px",
    color: "#999",
    fontSize: "11px",
  },

  rightSidebar: {
    position: "sticky",
    top: "95px",
  },

  infoCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "20px",
    marginBottom: "18px",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
  },

  feature: {
    padding: "8px 0",
    fontSize: "14px",
    color: "#555",
  },

  centerMessage: {
    textAlign: "center",
    background: "#ffffff",
    borderRadius: "16px",
    padding: "50px",
  },

  spinner: {
    fontSize: "30px",
  },

  errorCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "35px",
    textAlign: "center",
    marginBottom: "20px",
  },

  retryButton: {
    border: "none",
    background: "#4f46e5",
    color: "#ffffff",
    padding: "10px 18px",
    borderRadius: "8px",
    cursor: "pointer",
  },

  emptyCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "60px 20px",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "45px",
  },
};

export default Home;