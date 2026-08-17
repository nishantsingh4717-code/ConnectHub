import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

function Profile() {
  const [user, setUser] = useState(null);
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    bio: "",
    profilePicture: "",
  });

  const token = localStorage.getItem("token");

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  const fetchProfile = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/users/profile`,
        authConfig
      );

      if (response.data.success) {
        const profile = response.data.user;

        setUser(profile);

        setFormData({
          name: profile.name || "",
          username: profile.username || "",
          bio: profile.bio || "",
          profilePicture: profile.profilePicture || "",
        });
      }
    } catch (err) {
      console.error("Profile Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  }, [authConfig, token]);

  const fetchSavedPosts = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const response = await axios.get(
        `${API_URL}/users/saved-posts`,
        authConfig
      );

      if (response.data.success) {
        setSavedPosts(response.data.posts || []);
      }
    } catch (err) {
      console.error("Saved Posts Error:", err);
    }
  }, [authConfig, token]);

  useEffect(() => {
    if (token) {
      fetchProfile();
      fetchSavedPosts();
    }
  }, [token, fetchProfile, fetchSavedPosts]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await axios.put(
        `${API_URL}/users/profile`,
        formData,
        authConfig
      );

      if (response.data.success) {
        const updatedUser = response.data.user;

        setUser(updatedUser);

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );

        setFormData({
          name: updatedUser.name || "",
          username: updatedUser.username || "",
          bio: updatedUser.bio || "",
          profilePicture:
            updatedUser.profilePicture || "",
        });

        setEditing(false);
      }
    } catch (err) {
      console.error("Update Profile Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSavePost = async (postId) => {
    try {
      const response = await axios.post(
        `${API_URL}/users/posts/${postId}/save`,
        {},
        authConfig
      );

      if (response.data.success) {
        setSavedPosts((prev) =>
          prev.filter((post) => post._id !== postId)
        );
      }
    } catch (err) {
      console.error("Save Post Error:", err);
    }
  };

  if (!token) {
    return (
      <div style={styles.center}>
        <div style={styles.loginCard}>
          <div style={styles.loginIcon}>🔐</div>

          <h2>Please login first</h2>

          <p>
            Login to view your ConnectHub profile.
          </p>

          <a href="/login" style={styles.loginButton}>
            Login
          </a>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={styles.center}>
        <div style={styles.loadingCard}>
          <div style={styles.loader}>⏳</div>
          <h3>Loading profile...</h3>
          <p>Please wait a moment.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={styles.center}>
        <div style={styles.loginCard}>
          <div style={styles.loginIcon}>⚠️</div>

          <h2>Unable to load profile</h2>

          <p>{error}</p>

          <button
            onClick={fetchProfile}
            style={styles.retryButton}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const firstLetter =
    user.name?.charAt(0).toUpperCase() || "U";

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={styles.hero}>
          <div style={styles.heroOverlay} />

          <div style={styles.heroContent}>
            <div style={styles.profileAvatar}>
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt="Profile"
                  style={styles.avatarImage}
                />
              ) : (
                firstLetter
              )}
            </div>

            <div style={styles.heroText}>
              <h1 style={styles.heroName}>
                {user.name || "User"}
              </h1>

              <p style={styles.heroUsername}>
                @{user.username || "username"}
              </p>
            </div>
          </div>
        </div>

        <div style={styles.profileCard}>
          {!editing ? (
            <>
              <div style={styles.profileTop}>
                <div>
                  <span style={styles.memberBadge}>
                    ✨ ConnectHub Member
                  </span>

                  <h2 style={styles.profileHeading}>
                    {user.name || "User"}
                  </h2>

                  <p style={styles.profileUsername}>
                    @{user.username || "username"}
                  </p>
                </div>

                <button
                  onClick={() => setEditing(true)}
                  style={styles.editButton}
                >
                  ✏️ Edit Profile
                </button>
              </div>

              <div style={styles.bioBox}>
                <span style={styles.bioIcon}>
                  💭
                </span>

                <p style={styles.bio}>
                  {user.bio ||
                    "No bio added yet. Tell people something about yourself!"}
                </p>
              </div>

              <div style={styles.stats}>
                <div style={styles.statCard}>
                  <div style={styles.statIcon}>
                    👥
                  </div>

                  <div>
                    <strong style={styles.statNumber}>
                      {user.followers?.length || 0}
                    </strong>

                    <span style={styles.statLabel}>
                      Followers
                    </span>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIcon}>
                    ➡️
                  </div>

                  <div>
                    <strong style={styles.statNumber}>
                      {user.following?.length || 0}
                    </strong>

                    <span style={styles.statLabel}>
                      Following
                    </span>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIcon}>
                    🔖
                  </div>

                  <div>
                    <strong style={styles.statNumber}>
                      {savedPosts.length}
                    </strong>

                    <span style={styles.statLabel}>
                      Saved Posts
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <form
              onSubmit={handleUpdateProfile}
              style={styles.form}
            >
              <div style={styles.formHeader}>
                <div>
                  <h2 style={styles.formTitle}>
                    Edit Profile
                  </h2>

                  <p style={styles.formSubtitle}>
                    Update your ConnectHub profile
                  </p>
                </div>

                <div style={styles.formIcon}>
                  ✨
                </div>
              </div>

              {error && (
                <div style={styles.error}>
                  ⚠️ {error}
                </div>
              )}

              <label style={styles.label}>
                Full Name
              </label>

              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                style={styles.input}
              />

              <label style={styles.label}>
                Username
              </label>

              <input
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter username"
                style={styles.input}
              />

              <label style={styles.label}>
                Bio
              </label>

              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                maxLength={160}
                placeholder="Write something about yourself..."
                style={styles.formTextarea}
              />

              <div style={styles.characterCount}>
                {formData.bio.length}/160
              </div>

              <label style={styles.label}>
                Profile Picture URL
              </label>

              <input
                name="profilePicture"
                value={formData.profilePicture}
                onChange={handleChange}
                placeholder="https://..."
                style={styles.input}
              />

              <div style={styles.formButtons}>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setError("");
                  }}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    ...styles.saveButton,
                    opacity: saving ? 0.6 : 1,
                  }}
                >
                  {saving
                    ? "Saving..."
                    : "💾 Save Changes"}
                </button>
              </div>
            </form>
          )}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                🔖 Saved Posts
              </h2>

              <p style={styles.sectionSubtitle}>
                Posts you saved for later
              </p>
            </div>

            <div style={styles.postCount}>
              {savedPosts.length}
            </div>
          </div>

          {savedPosts.length === 0 ? (
            <div style={styles.empty}>
              <div style={styles.emptyIcon}>
                🔖
              </div>

              <h3 style={styles.emptyTitle}>
                No saved posts
              </h3>

              <p style={styles.emptyText}>
                When you save a post, it will appear
                here.
              </p>
            </div>
          ) : (
            <div style={styles.savedGrid}>
              {savedPosts.map((post) => (
                <div
                  key={post._id}
                  style={styles.postCard}
                >
                  <div style={styles.postHeader}>
                    <div style={styles.authorArea}>
                      <div style={styles.authorAvatar}>
                        {post.author?.name
                          ?.charAt(0)
                          .toUpperCase() || "U"}
                      </div>

                      <div>
                        <strong
                          style={styles.authorName}
                        >
                          {post.author?.name ||
                            "Unknown User"}
                        </strong>

                        <span
                          style={styles.postUsername}
                        >
                          @{post.author?.username ||
                            "user"}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        handleSavePost(post._id)
                      }
                      style={styles.unsaveButton}
                    >
                      🔖
                    </button>
                  </div>

                  <p style={styles.postContent}>
                    {post.content}
                  </p>

                  {post.image && (
                    <img
                      src={post.image}
                      alt="Post"
                      style={styles.postImage}
                    />
                  )}

                  <div style={styles.postFooter}>
                    <span>
                      ❤️ {post.likes?.length || 0}
                    </span>

                    <span>
                      💬{" "}
                      {post.comments?.length || 0}
                    </span>

                    <span style={styles.savedLabel}>
                      🔖 Saved
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "calc(100vh - 70px)",
    background:
      "linear-gradient(135deg,#f5f7ff,#eef2ff,#faf5ff)",
    padding: "35px 20px 60px",
  },

  container: {
    maxWidth: "900px",
    margin: "0 auto",
  },

  hero: {
    height: "230px",
    borderRadius: "24px 24px 0 0",
    position: "relative",
    overflow: "hidden",
    background:
      "linear-gradient(135deg,#111827,#312e81,#7c3aed)",
    boxShadow:
      "0 15px 40px rgba(79,70,229,0.2)",
  },

  heroOverlay: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at 80% 20%,rgba(255,255,255,0.2),transparent 35%)",
  },

  heroContent: {
    position: "absolute",
    left: "40px",
    bottom: "28px",
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },

  profileAvatar: {
    width: "120px",
    height: "120px",
    borderRadius: "50%",
    background:
      "linear-gradient(135deg,#4f46e5,#9333ea)",
    border: "6px solid #ffffff",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "44px",
    fontWeight: "800",
    overflow: "hidden",
    boxShadow:
      "0 10px 30px rgba(0,0,0,0.25)",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  heroText: {
    color: "#ffffff",
  },

  heroName: {
    margin: 0,
    fontSize: "30px",
    fontWeight: "800",
  },

  heroUsername: {
    margin: "5px 0 0",
    opacity: 0.85,
  },

  profileCard: {
    background: "#ffffff",
    padding: "32px 35px",
    borderRadius: "0 0 24px 24px",
    boxShadow:
      "0 12px 35px rgba(0,0,0,0.08)",
  },

  profileTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "20px",
  },

  memberBadge: {
    display: "inline-block",
    background: "#eef2ff",
    color: "#4f46e5",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "700",
    marginBottom: "10px",
  },

  profileHeading: {
    margin: 0,
    fontSize: "25px",
  },

  profileUsername: {
    margin: "5px 0 0",
    color: "#6b7280",
  },

  editButton: {
    border: "none",
    background:
      "linear-gradient(135deg,#111827,#374151)",
    color: "#ffffff",
    padding: "11px 18px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "700",
  },

  bioBox: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
    marginTop: "25px",
    background: "#f8faff",
    border: "1px solid #eef2ff",
    padding: "15px",
    borderRadius: "13px",
  },

  bioIcon: {
    fontSize: "20px",
  },

  bio: {
    margin: 0,
    color: "#4b5563",
    lineHeight: "1.6",
    fontSize: "14px",
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: "14px",
    marginTop: "22px",
  },

  statCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "15px",
    borderRadius: "14px",
    background: "#fafafa",
    border: "1px solid #eeeeee",
  },

  statIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    background: "#eef2ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  statNumber: {
    display: "block",
    fontSize: "18px",
  },

  statLabel: {
    display: "block",
    fontSize: "11px",
    color: "#6b7280",
    marginTop: "2px",
  },

  section: {
    marginTop: "32px",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "22px",
  },

  sectionSubtitle: {
    margin: "5px 0 0",
    color: "#777",
    fontSize: "13px",
  },

  postCount: {
    minWidth: "38px",
    height: "38px",
    borderRadius: "12px",
    background: "#4f46e5",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  savedGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },

  postCard: {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "17px",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
    border: "1px solid #f0f0f0",
  },

  postHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  authorArea: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  authorAvatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    background:
      "linear-gradient(135deg,#4f46e5,#9333ea)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  authorName: {
    display: "block",
    fontSize: "14px",
  },

  postUsername: {
    display: "block",
    color: "#888",
    fontSize: "12px",
    marginTop: "2px",
  },

  unsaveButton: {
    border: "none",
    background: "#fff7ed",
    color: "#ea580c",
    padding: "9px 12px",
    borderRadius: "9px",
    cursor: "pointer",
  },

  postContent: {
    lineHeight: "1.7",
    color: "#374151",
    fontSize: "14px",
    margin: "18px 0 15px",
    whiteSpace: "pre-wrap",
  },

  postImage: {
    width: "100%",
    maxHeight: "420px",
    objectFit: "cover",
    borderRadius: "12px",
    marginBottom: "12px",
  },

  postFooter: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    paddingTop: "13px",
    borderTop: "1px solid #eeeeee",
    color: "#777",
    fontSize: "12px",
  },

  savedLabel: {
    marginLeft: "auto",
    color: "#4f46e5",
    fontWeight: "700",
  },

  empty: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "60px 25px",
    textAlign: "center",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.05)",
  },

  emptyIcon: {
    fontSize: "40px",
    marginBottom: "10px",
  },

  emptyTitle: {
    margin: "0 0 8px",
  },

  emptyText: {
    margin: 0,
    color: "#777",
    fontSize: "13px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  formHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },

  formTitle: {
    margin: 0,
    fontSize: "24px",
  },

  formSubtitle: {
    margin: "5px 0 0",
    color: "#777",
    fontSize: "13px",
  },

  formIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "#eef2ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },

  label: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#374151",
    marginTop: "8px",
  },

  input: {
    padding: "12px 14px",
    border: "1px solid #dfe3eb",
    borderRadius: "10px",
    fontSize: "14px",
    outline: "none",
    background: "#fafbff",
  },

  formTextarea: {
    minHeight: "100px",
    padding: "12px 14px",
    border: "1px solid #dfe3eb",
    borderRadius: "10px",
    resize: "vertical",
    fontSize: "14px",
    outline: "none",
    fontFamily: "inherit",
    background: "#fafbff",
  },

  characterCount: {
    textAlign: "right",
    color: "#999",
    fontSize: "11px",
  },

  formButtons: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "18px",
  },

  cancelButton: {
    border: "1px solid #ddd",
    background: "#ffffff",
    padding: "10px 18px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  saveButton: {
    border: "none",
    background:
      "linear-gradient(135deg,#4f46e5,#7c3aed)",
    color: "#ffffff",
    padding: "10px 20px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },

  error: {
    background: "#fff1f2",
    color: "#be123c",
    padding: "11px 13px",
    borderRadius: "9px",
    fontSize: "13px",
  },

  center: {
    minHeight: "80vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(135deg,#f5f7ff,#eef2ff)",
    padding: "20px",
  },

  loginCard: {
    background: "#ffffff",
    padding: "40px",
    borderRadius: "20px",
    textAlign: "center",
    maxWidth: "380px",
    width: "100%",
    boxShadow:
      "0 15px 40px rgba(0,0,0,0.08)",
  },

  loginIcon: {
    fontSize: "45px",
  },

  loginButton: {
    display: "inline-block",
    marginTop: "15px",
    background:
      "linear-gradient(135deg,#4f46e5,#7c3aed)",
    color: "#ffffff",
    textDecoration: "none",
    padding: "11px 25px",
    borderRadius: "9px",
    fontWeight: "700",
  },

  loadingCard: {
    background: "#ffffff",
    padding: "40px",
    borderRadius: "18px",
    textAlign: "center",
    boxShadow:
      "0 10px 30px rgba(0,0,0,0.08)",
  },

  loader: {
    fontSize: "35px",
  },

  retryButton: {
    border: "none",
    background: "#4f46e5",
    color: "#ffffff",
    padding: "10px 20px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },
};

export default Profile;