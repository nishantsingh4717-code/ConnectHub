const Post = require("../models/Post");
const User = require("../models/User");
const Notification = require("../models/Notification");

// =====================================================
// CREATE POST
// =====================================================

const createPost = async (req, res) => {
  try {
    const { content, image } = req.body;

    if (!content || content.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Post content is required",
      });
    }

    const post = await Post.create({
      author: req.user._id,
      content: content.trim(),
      image: image || "",
    });

    // Add post to user's posts array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { posts: post._id },
    });

    const populatedPost = await Post.findById(post._id)
      .populate(
        "author",
        "name username profilePicture"
      )
      .populate(
        "comments.user",
        "name username profilePicture"
      );

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      post: populatedPost,
    });
  } catch (error) {
    console.error("Create Post Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while creating post",
    });
  }
};

// =====================================================
// GET ALL POSTS
// =====================================================

const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate(
        "author",
        "name username profilePicture"
      )
      .populate(
        "comments.user",
        "name username profilePicture"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: posts.length,
      posts,
    });
  } catch (error) {
    console.error("Get Posts Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching posts",
    });
  }
};

// =====================================================
// LIKE / UNLIKE POST
// =====================================================

const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const currentUser = await User.findById(req.user._id);

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const userId = req.user._id.toString();

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userId
    );

    // =================================================
    // UNLIKE
    // =================================================

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId
      );

      await post.save();

      return res.status(200).json({
        success: true,
        message: "Post unliked successfully",
        liked: false,
        likesCount: post.likes.length,
      });
    }

    // =================================================
    // LIKE
    // =================================================

    post.likes.push(req.user._id);

    await post.save();

    // =================================================
    // LIKE NOTIFICATION
    // =================================================

    if (
      post.author.toString() !== userId
    ) {
      await Notification.create({
        recipient: post.author,
        sender: req.user._id,
        type: "like",
        post: post._id,
        message: "liked your post",
      });
    }

    res.status(200).json({
      success: true,
      message: "Post liked successfully",
      liked: true,
      likesCount: post.likes.length,
    });
  } catch (error) {
    console.error("Like Post Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while liking post",
    });
  }
};

// =====================================================
// ADD COMMENT
// =====================================================

const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Comment text is required",
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const currentUser = await User.findById(req.user._id);

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Add comment
    post.comments.push({
      user: req.user._id,
      text: text.trim(),
    });

    await post.save();

    // =================================================
    // COMMENT NOTIFICATION
    // =================================================

    if (
      post.author.toString() !==
      req.user._id.toString()
    ) {
      await Notification.create({
        recipient: post.author,
        sender: req.user._id,
        type: "comment",
        post: post._id,
        message: "commented on your post",
      });
    }

    const updatedPost = await Post.findById(post._id)
      .populate(
        "author",
        "name username profilePicture"
      )
      .populate(
        "comments.user",
        "name username profilePicture"
      );

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      post: updatedPost,
    });
  } catch (error) {
    console.error("Add Comment Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while adding comment",
    });
  }
};

// =====================================================
// UPDATE POST
// =====================================================

const updatePost = async (req, res) => {
  try {
    const { content, image } = req.body;

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (
      post.author.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own post",
      });
    }

    if (content !== undefined) {
      if (content.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Post content cannot be empty",
        });
      }

      post.content = content.trim();
    }

    if (image !== undefined) {
      post.image = image;
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate(
        "author",
        "name username profilePicture"
      )
      .populate(
        "comments.user",
        "name username profilePicture"
      );

    res.status(200).json({
      success: true,
      message: "Post updated successfully",
      post: updatedPost,
    });
  } catch (error) {
    console.error("Update Post Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while updating post",
    });
  }
};

// =====================================================
// DELETE POST
// =====================================================

const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (
      post.author.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own post",
      });
    }

    // Remove post from author's posts array
    await User.findByIdAndUpdate(
      req.user._id,
      {
        $pull: {
          posts: post._id,
        },
      }
    );

    // Delete related notifications
    await Notification.deleteMany({
      post: post._id,
    });

    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Delete Post Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while deleting post",
    });
  }
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  createPost,
  getAllPosts,
  toggleLike,
  addComment,
  updatePost,
  deletePost,
};