import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function SearchUsers() {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!query.trim()) {
      setUsers([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/users/search?query=${encodeURIComponent(
          query.trim()
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setUsers(response.data.users || []);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error("Search Users Error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to search users"
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const getInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || "U";
  };

  if (!token) {
    return null;
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <button
            style={styles.backButton}
            onClick={() => navigate("/")}
          >
            ← Back
          </button>

          <h1 style={styles.title}>Find People</h1>

          <div style={styles.headerSpace}></div>
        </div>

        <div style={styles.searchCard}>
          <form onSubmit={handleSearch} style={styles.form}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or username..."
              style={styles.input}
            />

            <button
              type="submit"
              disabled={loading || !query.trim()}
              style={{
                ...styles.searchButton,
                opacity:
                  loading || !query.trim() ? 0.6 : 1,
              }}
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {!loading && query && users.length === 0 && !error && (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>🔎</div>
            <h2>No users found</h2>
            <p>
              Try searching with another name or username.
            </p>
          </div>
        )}

        <div style={styles.results}>
          {users.map((person) => (
            <div
              key={person._id}
              style={styles.userCard}
              onClick={() =>
                navigate(`/users/${person._id}`)
              }
            >
              <div style={styles.avatar}>
                {person.profilePicture ? (
                  <img
                    src={person.profilePicture}
                    alt={person.name || "User"}
                    style={styles.avatarImage}
                  />
                ) : (
                  getInitial(person.name)
                )}
              </div>

              <div style={styles.userInfo}>
                <h3 style={styles.name}>
                  {person.name || "Unknown User"}
                </h3>

                <p style={styles.username}>
                  @{person.username || "user"}
                </p>

                {person.bio && (
                  <p style={styles.bio}>
                    {person.bio}
                  </p>
                )}
              </div>

              <button
                style={styles.viewButton}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/users/${person._id}`);
                }}
              >
                View Profile
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #f5f7fb, #eef2ff)",
    padding: "30px 20px",
  },

  container: {
    maxWidth: "850px",
    margin: "0 auto",
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "25px",
  },

  backButton: {
    border: "none",
    background: "#ffffff",
    padding: "10px 16px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
    boxShadow:
      "0 5px 15px rgba(0,0,0,0.06)",
  },

  title: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "800",
    background:
      "linear-gradient(90deg, #4f46e5, #9333ea)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  headerSpace: {
    width: "80px",
  },

  searchCard: {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "18px",
    boxShadow:
      "0 10px 30px rgba(0,0,0,0.06)",
    marginBottom: "20px",
  },

  form: {
    display: "flex",
    gap: "10px",
  },

  input: {
    flex: 1,
    padding: "14px 16px",
    border: "1px solid #ddd",
    borderRadius: "11px",
    outline: "none",
    fontSize: "15px",
  },

  searchButton: {
    border: "none",
    background:
      "linear-gradient(90deg, #4f46e5, #7c3aed)",
    color: "#ffffff",
    padding: "0 24px",
    borderRadius: "11px",
    cursor: "pointer",
    fontWeight: "700",
  },

  results: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },

  userCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "18px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    cursor: "pointer",
    boxShadow:
      "0 7px 22px rgba(0,0,0,0.06)",
  },

  avatar: {
    width: "58px",
    height: "58px",
    borderRadius: "50%",
    background:
      "linear-gradient(135deg, #4f46e5, #9333ea)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    fontWeight: "800",
    flexShrink: 0,
    overflow: "hidden",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  userInfo: {
    flex: 1,
    minWidth: 0,
  },

  name: {
    margin: 0,
    fontSize: "16px",
  },

  username: {
    margin: "4px 0",
    color: "#777",
    fontSize: "13px",
  },

  bio: {
    margin: "6px 0 0",
    color: "#555",
    fontSize: "13px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  viewButton: {
    border: "none",
    background: "#eef2ff",
    color: "#4f46e5",
    padding: "9px 14px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },

  empty: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "55px 20px",
    textAlign: "center",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.05)",
  },

  emptyIcon: {
    fontSize: "45px",
  },

  error: {
    background: "#fff1f2",
    color: "#be123c",
    padding: "14px",
    borderRadius: "10px",
    marginBottom: "15px",
  },
};

export default SearchUsers;