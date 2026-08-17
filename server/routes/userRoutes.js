const express = require("express");

const {
  getMyProfile,
  updateProfile,
  getUserProfile,
  followUser,
  getSavedPosts,
  toggleSavePost,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", authMiddleware, getMyProfile);

router.put("/profile", authMiddleware, updateProfile);

router.get("/saved-posts", authMiddleware, getSavedPosts);

router.post(
  "/posts/:postId/save",
  authMiddleware,
  toggleSavePost
);

router.get("/:id", authMiddleware, getUserProfile);

router.post(
  "/:id/follow",
  authMiddleware,
  followUser
);

module.exports = router;