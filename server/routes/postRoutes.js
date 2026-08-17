const express = require("express");

const router = express.Router();

const {
  createPost,
  getAllPosts,
  toggleLike,
  addComment,
  updatePost,
  deletePost,
} = require("../controllers/postController");

const authMiddleware = require("../middleware/authMiddleware");

// Get all posts
router.get("/", authMiddleware, getAllPosts);

// Create post
router.post("/", authMiddleware, createPost);

// Like / Unlike
router.put("/:id/like", authMiddleware, toggleLike);

// Add comment
router.post("/:id/comment", authMiddleware, addComment);

// Update post
router.put("/:id", authMiddleware, updatePost);

// Delete post
router.delete("/:id", authMiddleware, deletePost);

module.exports = router;