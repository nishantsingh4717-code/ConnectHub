const User = require("../models/User");
const Post = require("../models/Post");
const Notification = require("../models/Notification");

// =====================================================
// GET MY PROFILE
// =====================================================
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get My Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load profile",
    });
  }
};

// =====================================================
// UPDATE MY PROFILE
// =====================================================
const updateProfile = async (req, res) => {
  try {
    const { name, username, bio, profilePicture } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    if (username !== undefined) {
      const newUsername = username.trim();

      if (!newUsername) {
        return res.status(400).json({
          success: false,
          message: "Username cannot be empty",
        });
      }

      const existingUser = await User.findOne({
        username: newUsername,
        _id: { $ne: req.user.id },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Username already exists",
        });
      }

      user.username = newUsername;
    }

    if (bio !== undefined) {
      user.bio = bio.trim();
    }

    if (profilePicture !== undefined) {
      user.profilePicture = profilePicture.trim();
    }

    await user.save();

    const updatedUser = await User.findById(req.user.id).select(
      "-password"
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
};

// =====================================================
// GET USER PROFILE BY ID
// =====================================================
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate({
        path: "posts",
        options: {
          sort: {
            createdAt: -1,
          },
        },
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get User Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load user profile",
    });
  }
};

// =====================================================
// FOLLOW / UNFOLLOW USER
// =====================================================
const followUser = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const targetUserId = req.params.id;

    // Prevent self follow
    if (currentUserId.toString() === targetUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Make sure arrays exist
    if (!currentUser.following) {
      currentUser.following = [];
    }

    if (!targetUser.followers) {
      targetUser.followers = [];
    }

    const alreadyFollowing = currentUser.following.some(
      (id) => id.toString() === targetUserId.toString()
    );

    // =================================================
    // UNFOLLOW
    // =================================================
    if (alreadyFollowing) {
      currentUser.following =
        currentUser.following.filter(
          (id) =>
            id.toString() !== targetUserId.toString()
        );

      targetUser.followers =
        targetUser.followers.filter(
          (id) =>
            id.toString() !== currentUserId.toString()
        );

      await currentUser.save();
      await targetUser.save();

      return res.status(200).json({
        success: true,
        following: false,
        message: "User unfollowed successfully",
      });
    }

    // =================================================
    // FOLLOW
    // =================================================

    currentUser.following.push(targetUserId);
    targetUser.followers.push(currentUserId);

    await currentUser.save();
    await targetUser.save();

    // =================================================
    // CREATE FOLLOW NOTIFICATION
    // =================================================

    await Notification.create({
      recipient: targetUserId,
      sender: currentUserId,
      type: "follow",
      message: "started following you",
    });

    return res.status(200).json({
      success: true,
      following: true,
      message: "User followed successfully",
    });
  } catch (error) {
    console.error("Follow User Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to follow user",
    });
  }
};

// =====================================================
// GET SAVED POSTS
// =====================================================
const getSavedPosts = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: "savedPosts",
        populate: {
          path: "author",
          select: "name username profilePicture",
        },
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      posts: user.savedPosts || [],
    });
  } catch (error) {
    console.error("Get Saved Posts Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load saved posts",
    });
  }
};

// =====================================================
// SAVE / UNSAVE POST
// =====================================================
const toggleSavePost = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const postId = req.params.postId;

    const post = await Post.findById(postId);

    if (!user || !post) {
      return res.status(404).json({
        success: false,
        message: "User or post not found",
      });
    }

    if (!user.savedPosts) {
      user.savedPosts = [];
    }

    const alreadySaved = user.savedPosts.some(
      (id) => id.toString() === postId.toString()
    );

    if (alreadySaved) {
      user.savedPosts = user.savedPosts.filter(
        (id) => id.toString() !== postId.toString()
      );

      await user.save();

      return res.status(200).json({
        success: true,
        saved: false,
        message: "Post removed from saved posts",
      });
    }

    user.savedPosts.push(postId);

    await user.save();

    res.status(200).json({
      success: true,
      saved: true,
      message: "Post saved successfully",
    });
  } catch (error) {
    console.error("Toggle Save Post Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save post",
    });
  }
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  getMyProfile,
  updateProfile,
  getUserProfile,
  followUser,
  getSavedPosts,
  toggleSavePost,
};