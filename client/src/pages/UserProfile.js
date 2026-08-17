import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [error, setError] = useState("");
  const [followLoading, setFollowLoading] = useState(false);

  const token = localStorage.getItem("token");

  const currentUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const currentUserId =
    currentUser?.id || currentUser?._id || null;

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  const fetchUserProfile = useCallback(async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/users/${id}`,
        authConfig
      );

      if (response.data.success) {
        const userData = response.data.user;

        setProfile(userData);

        const followers = userData.followers || [];

        setFollowing(
          followers.some(
            (follower) =>
              follower?.toString() ===
              currentUserId?.toString()
          )
        );
      }
    } catch (err) {
      console.error("User Profile Error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load user profile"
      );
    } finally {
      setLoading(false);
    }
  }, [
    id,
    authConfig,
    currentUserId,
    navigate,
    token,
  ]);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  const handleFollow = async () => {
    if (followLoading) {
      return;
    }

    try {
      setFollowLoading(true);

      const response = await axios.post(
        `${API_URL}/users/${id}/follow`,
        {},
        authConfig
      );

      if (response.data.success) {
        const isNowFollowing =
          response.data.following;

        setFollowing(isNowFollowing);

        setProfile((prev) => {
          if (!prev) {
            return prev;
          }

          let followers = [
            ...(prev.followers || []),
          ];

          if (isNowFollowing) {
            const exists = followers.some(
              (follower) =>
                follower?.toString() ===
                currentUserId?.toString()
            );

            if (!exists && currentUserId) {
              followers.push(currentUserId);
            }
          } else {
            followers = followers.filter(
              (follower) =>
                follower?.toString() !==
                currentUserId?.toString()
            );
          }

          return {
            ...prev,
            followers,
          };
        });
      }
    } catch (err) {
      console.error("Follow Error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      alert(
        err.response?.data?.message ||
          "Unable to follow user"
      );
    } finally {
      setFollowLoading(false);
    }
  };

  if (!token) {
    return null;
  }

  if (loading) {
    return (
      <div style={styles.center}>
        <div style={styles.loader}>⏳</div>
        <h2>Loading profile...</h2>
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={styles.center}>
        <div style={styles.errorCard}>
          <div style={styles.errorIcon}>😕</div>

          <h2>User Not Found</h2>

          <p>
            {error ||
              "This profile is unavailable."}
          </p>

          <button
            onClick={() => navigate("/")}
            style={styles.primaryButton}
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const isOwnProfile =
    currentUserId?.toString() ===
    profile._id?.toString();

  const posts = profile.posts || [];

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={styles.topBar}>
          <button
            style={styles.backButton}
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>

          <button
            style={styles.homeButton}
            onClick={() => navigate("/")}
          >
            🏠 Home
          </button>
        </div>

        <div style={styles.cover}>
          <div style={styles.avatarWrapper}>
            {profile.profilePicture ? (
              <img
                src={profile.profilePicture}
                alt="Profile"
                style={styles.avatarImage}
              />
            ) : (
              <div style={styles.avatar}>
                {profile.name
                  ?.charAt(0)
                  .toUpperCase() || "U"}
              </div>
            )}
          </div>
        </div>

        <div style={styles.profileCard}>

          <div style={styles.profileHeader}>
            <div>
              <h1 style={styles.name}>
                {profile.name || "User"}
              </h1>

              <p style={styles.username}>
                @{profile.username || "username"}
              </p>
            </div>

            {!isOwnProfile && (
              <button
                onClick={handleFollow}
                disabled={followLoading}
                style={{
                  ...styles.followButton,
                  background: following
                    ? "#eef2ff"
                    : "linear-gradient(90deg,#4f46e5,#9333ea)",
                  color: following
                    ? "#4f46e5"
                    : "#fff",
                  border: following
                    ? "1px solid #c7d2fe"
                    : "none",
                  opacity: followLoading ? 0.7 : 1,
                }}
              >
                {followLoading
                  ? "Please wait..."
                  : following
                  ? "✓ Following"
                  : "+ Follow"}
              </button>
            )}

            {isOwnProfile && (
              <button
                onClick={() =>
                  navigate("/profile")
                }
                style={styles.editButton}
              >
                Edit Profile
              </button>
            )}
          </div>

          <p style={styles.bio}>
            {profile.bio ||
              "No bio added yet."}
          </p>

          <div style={styles.stats}>

            <div style={styles.stat}>
              <strong>
                {profile.followers?.length ||
                  0}
              </strong>
              <span>Followers</span>
            </div>

            <div style={styles.stat}>
              <strong>
                {profile.following?.length ||
                  0}
              </strong>
              <span>Following</span>
            </div>

            <div style={styles.stat}>
              <strong>
                {posts.length}
              </strong>
              <span>Posts</span>
            </div>

          </div>
        </div>

        <div style={styles.section}>

          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>
              Posts
            </h2>

            <span style={styles.postCount}>
              {posts.length} posts
            </span>
          </div>

          {posts.length === 0 ? (
            <div style={styles.emptyCard}>
              <div style={styles.emptyIcon}>
                📝
              </div>

              <h3>No Posts Yet</h3>

              <p>
                This user hasn't shared any
                posts yet.
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <div
                key={post._id}
                style={styles.postCard}
              >

                <div style={styles.postHeader}>

                  <div style={styles.postUser}>

                    <div
                      style={
                        styles.smallAvatar
                      }
                    >
                      {profile.name
                        ?.charAt(0)
                        .toUpperCase() || "U"}
                    </div>

                    <div>
                      <strong>
                        {profile.name ||
                          "User"}
                      </strong>

                      <div
                        style={
                          styles.postUsername
                        }
                      >
                        @
                        {profile.username ||
                          "user"}
                      </div>
                    </div>

                  </div>

                </div>

                <p
                  style={
                    styles.postContent
                  }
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

                <div style={styles.postStats}>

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

                <div style={styles.postDate}>
                  {post.createdAt
                    ? new Date(
                        post.createdAt
                      ).toLocaleString()
                    : ""}
                </div>

              </div>
            ))
          )}

        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg,#f5f7fb,#eef2ff)",
    padding: "25px 20px",
  },

  container: {
    maxWidth: "850px",
    margin: "0 auto",
  },

  topBar: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "18px",
  },

  backButton: {
    border: "none",
    background: "#fff",
    padding: "10px 16px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
    boxShadow:
      "0 4px 15px rgba(0,0,0,0.05)",
  },

  homeButton: {
    border: "none",
    background: "#111827",
    color: "#fff",
    padding: "10px 16px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
  },

  cover: {
    height: "210px",
    borderRadius: "22px 22px 0 0",
    background:
      "linear-gradient(135deg,#111827,#4f46e5,#9333ea)",
    position: "relative",
  },

  avatarWrapper: {
    position: "absolute",
    bottom: "-60px",
    left: "35px",
    width: "120px",
    height: "120px",
    borderRadius: "50%",
    border: "6px solid #fff",
    overflow: "hidden",
    background: "#111827",
  },

  avatar: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: "45px",
    fontWeight: "800",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  profileCard: {
    background: "#fff",
    padding: "80px 35px 30px",
    borderRadius: "0 0 22px 22px",
    boxShadow:
      "0 10px 35px rgba(0,0,0,0.07)",
  },

  profileHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
  },

  name: {
    margin: 0,
    fontSize: "29px",
    fontWeight: "800",
  },

  username: {
    margin: "5px 0 0",
    color: "#777",
    fontSize: "14px",
  },

  bio: {
    color: "#555",
    lineHeight: 1.6,
    marginTop: "20px",
  },

  followButton: {
    padding: "11px 22px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "14px",
  },

  editButton: {
    border: "none",
    background: "#111827",
    color: "#fff",
    padding: "11px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "700",
  },

  stats: {
    display: "flex",
    gap: "55px",
    marginTop: "25px",
    paddingTop: "20px",
    borderTop: "1px solid #eee",
  },

  stat: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },

  section: {
    marginTop: "30px",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },

  sectionTitle: {
    margin: 0,
  },

  postCount: {
    color: "#777",
  },

  postCard: {
    background: "#fff",
    borderRadius: "17px",
    padding: "20px",
    marginBottom: "16px",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
  },

  postHeader: {
    display: "flex",
    alignItems: "center",
  },

  postUser: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  smallAvatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background:
      "linear-gradient(135deg,#4f46e5,#9333ea)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  postUsername: {
    color: "#888",
    fontSize: "12px",
    marginTop: "2px",
  },

  postContent: {
    fontSize: "15px",
    lineHeight: 1.6,
    margin: "18px 0",
    whiteSpace: "pre-wrap",
  },

  postImage: {
    width: "100%",
    maxHeight: "500px",
    objectFit: "cover",
    borderRadius: "12px",
  },

  postStats: {
    display: "flex",
    justifyContent: "space-between",
    borderTop: "1px solid #eee",
    paddingTop: "12px",
    marginTop: "15px",
    color: "#777",
    fontSize: "13px",
  },

  postDate: {
    marginTop: "12px",
    color: "#aaa",
    fontSize: "11px",
  },

  emptyCard: {
    background: "#fff",
    borderRadius: "17px",
    padding: "55px 20px",
    textAlign: "center",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
  },

  emptyIcon: {
    fontSize: "45px",
  },

  center: {
    minHeight: "80vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  loader: {
    fontSize: "35px",
  },

  errorCard: {
    background: "#fff",
    padding: "40px",
    borderRadius: "18px",
    textAlign: "center",
    boxShadow:
      "0 10px 30px rgba(0,0,0,0.08)",
  },

  errorIcon: {
    fontSize: "45px",
  },

  primaryButton: {
    border: "none",
    background:
      "linear-gradient(90deg,#4f46e5,#9333ea)",
    color: "#fff",
    padding: "11px 22px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },
};

export default UserProfile;