import postModel from "../models/postModel.js";
import userModel from "../models/userModel.js";

import {
  validateRequiredFields,
  convertToObjectId,
} from "../helpers/blogHelper.js";

import { upload } from "../middlewares/uploadImageAndVideo.js";
import commentModel from "../models/commentModel.js";
import User from "../models/userModel.js";

export const createPostController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).send({
        success: false,
        message: "Error in uploading files",
        error: err.message,
      });
    }

    try {
      const userId = req.user._id;
      const { content, tags, status } = req.body;
      let { mentions } = req.body;

      // Validate required fields
      const validationError = validateRequiredFields(req.body, [
        "content",
        "status",
      ]);
      if (validationError) {
        return res.status(400).send(validationError);
      }

      // Ensure mentions is an array
      mentions = Array.isArray(mentions) ? mentions : [];

      // Convert mentions from usernames to user IDs concurrently
      const mentionUserIds = await Promise.all(
        mentions.map(async (username) => {
          const user = await userModel.findOne({ username });
          return user ? user._id : null;
        })
      ).then((ids) => ids.filter((id) => id !== null));

      // Store the image and video paths
      const imageUploadResult = req.files["image"]
        ? req.files["image"].map((file) => file.path)
        : [];
      const videoUploadResult = req.files["video"]
        ? req.files["video"].map((file) => file.path)
        : [];

      const newPost = new postModel({
        user: convertToObjectId(userId),
        mentions: mentionUserIds,
        imageURL: imageUploadResult,
        videoURL: videoUploadResult,
        tags,
        content,
        status,
      });

      await newPost.save();
      const user = await userModel.findById(req.user._id);
      if (user) {
        user.uploadedPosts.push(newPost._id);
        await user.save();
      }

      res.status(201).send({
        success: true,
        message: "Post uploaded successfully",
        newPost,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in creating post",
        error: error.message,
      });
    }
  });
};

// Edit Post Controller

export const editPostController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).send({
        success: false,
        message: "Error in uploading files",
        error: err.message,
      });
    }

    try {
      const { id } = req.params;
      const userId = req.user._id;
      const { content, tags, status } = req.body;
      let { mentions } = req.body;

      // Ensure mentions is an array
      mentions = Array.isArray(mentions) ? mentions : [];

      // Find the existing post
      const postExist = await postModel.findById(id);
      if (!postExist) {
        return res.status(404).send({
          success: false,
          message: "Post Doesn't Exist",
        });
      }

      // Check if the user owns the post
      if (postExist.user.toString() !== userId.toString()) {
        return res.status(403).send({
          success: false,
          message: "You are not authorized to edit this post",
        });
      }

      // Convert mentions from usernames to user IDs concurrently
      const mentionUserIds = await Promise.all(
        mentions.map(async (username) => {
          const user = await userModel.findOne({ username });
          return user ? user._id : null;
        })
      ).then((ids) => ids.filter((id) => id !== null));

      // Save current content to edit history
      postExist.editHistory.push({
        previousContent: postExist.content,
        editedAt: new Date(),
      });

      // Update post fields only if new data is provided, otherwise retain the existing data
      postExist.content = content || postExist.content;
      postExist.tags = tags || postExist.tags;
      postExist.status = status || postExist.status;
      postExist.mentions =
        mentionUserIds.length > 0 ? mentionUserIds : postExist.mentions;

      // Handle file uploads and retain existing URLs if no new files are uploaded
      const imageUploadResult =
        req.files && req.files["image"]
          ? req.files["image"].map((file) => file.path)
          : [];
      const videoUploadResult =
        req.files && req.files["video"]
          ? req.files["video"].map((file) => file.path)
          : [];

      // Keep existing image and video URLs if new ones are not uploaded
      postExist.imageURL =
        imageUploadResult.length > 0 ? imageUploadResult : postExist.imageURL;
      postExist.videoURL =
        videoUploadResult.length > 0 ? videoUploadResult : postExist.videoURL;

      await postExist.save();

      res.status(201).send({
        success: true,
        message: "Post Updated Successfully",
        updatedPost: postExist,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in updating the post",
        error: error.message,
      });
    }
  });
};

// Delete Post Controller
export const deletePostController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const postExist = await postModel.findById(id);
    if (!postExist) {
      return res.status(404).send({
        success: false,
        message: "Post Not Found",
      });
    }

    // Check if the user owns the post
    if (postExist.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "You are not authorized to delete this post",
      });
    }

    // Save current content to edit history before deletion
    postExist.editHistory.push({
      previousContent: postExist.content,
      editedAt: new Date(),
    });

    postExist.isDeleted = true;
    postExist.isEdited = true;

    await postExist.save();

    res.status(201).send({
      success: true,
      message: "Post Deleted Successfully",
      updatedPost: postExist,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting posts",
      error: error.message,
    });
  }
};

export const getAllPosts = async (req, res) => {
  try {
    const userId = req.user._id;
    const perPage = 10;

    const page = req.params.page ? req.params.page : 1;

    const posts = await postModel
      .find({ user: userId })
      .populate("user", "name imageURL")

      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    if (!posts) {
      return res.status(400).send({
        success: false,
        message: "You have not created post yet",
      });
    }
    res.status(201).send({
      success: true,
      message: "Post Fetched Successfully",
      total: posts.length,
      posts,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all posts",
      error: error.message,
    });
  }
};

export const getAllPostsOfOtherUserController = async (req, res) => {
  try {
    const { userId } = req.params;
    const perPage = 10;
    const page = req.params.page || 1;
    const posts = await postModel
      .find({ user: userId })
      .populate("user", "name imageURL")

      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    if (!posts) {
      return res.status(404).send({
        success: false,
        message: "No posts found against this user",
      });
    }
    res.status(201).send({
      success: true,
      message: "Posts fetched successfully",
      total: posts.length,
      posts,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting posts",
      error: error.message,
    });
  }
};

export const getSinglePostController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    const post = await postModel.findById(id);

    if (!post) {
      return res.status(404).send({
        success: false,
        message: "This post doesn't exist",
      });
    }

    await postModel.updateOne({ _id: id }, { $inc: { views: 1 } });

    res.status(200).send({
      success: true,
      message: "Single Post fetched",
      post,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Server error",
    });
  }
};

/**-------------------
 *
 * LIKE MAGZINE
 *
 * ------------- */

export const toggleLikeController = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).send({
        success: false,
        message: "Post not found",
      });
    }

    const hasLiked = post.likes.includes(userId);
    if (hasLiked) {
      await postModel.findByIdAndUpdate(postId, {
        $pull: { likes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $pull: { likedPosts: postId },
      });

      return res.status(200).send({
        success: true,
        message: "Reaction removed successfully",
      });
    } else {
      await postModel.findByIdAndUpdate(postId, {
        $addToSet: { likes: userId },
      });
      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { likedPosts: postId },
      });

      return res.status(200).send({
        success: true,
        message: "Reaction Added successfully",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding reaction",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * DISLIKE POSTS
 *
 * ------------- */

export const toggleDislikeController = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    const post = await postModel.findById(postId);
    if (!post) {
      return res.status(404).send({
        success: false,
        message: "Post Not Found",
      });
    }

    const hasDisLiked = post.dislikes.includes(userId);

    if (hasDisLiked) {
      await postModel.findByIdAndUpdate(postId, {
        $pull: { dislikes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $pull: { dislikedPosts: postId },
      });

      return res.status(200).send({
        success: true,
        message: "Disliked Removed",
      });
    } else {
      await postModel.findByIdAndUpdate(postId, {
        $addToSet: { dislikes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { dislikedPosts: postId },
      });

      return res.status(200).send({
        success: true,
        message: "Reaction Added",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding reaction",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * COMMENT ON POSTS
 *
 * ------------- */

export const commentOnPostController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { comment } = req.body;
    const { id } = req.params;

    if (!comment || comment.length > 10000) {
      return res.status(400).send({
        success: false,
        message: "Comment is too long or empty.",
      });
    }

    const newComment = await commentModel.create({
      user: userId,
      content: comment,
    });
    const updatePost = await postModel
      .findByIdAndUpdate(
        id,
        {
          $push: { comments: newComment._id },
        },
        { new: true }
      )
      .populate("comments");

    await User.findByIdAndUpdate(
      userId,
      { $push: { comments: newComment._id } },
      { new: true }
    );

    res.status(200).send({
      success: true,
      message: "Comment Posted Successfully",
      post: updatePost,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding post",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * GET ALL COMMENTS
 *
 * ------------- */

export const getAllCommentsOfPostController = async (req, res) => {
  try {
    const { id } = req.params;
    const perPage = 15;
    const page = req.params.page || 1;

    const post = await postModel.findById(id);

    if (!post) {
      return res.status(404).send({
        success: false,
        message: "Post Not Found",
      });
    }

    const totalComments = post.comments.length;

    if (totalComments === 0) {
      return res.status(404).send({
        success: false,
        message: "No comments found for this post",
      });
    }

    const comments = post.comments
      .slice((page - 1) * perPage, page * perPage)
      .map((comment) => comment);

    res.status(201).send({
      success: true,
      message: "Comments fetched Successfully",
      total: totalComments,
      page,
      perPage,
      comments,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all comments ",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * REPLY TO COMMENT
 *
 * ------------- */

export const replyToCommentController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { reply } = req.body;
    const { commentId } = req.params;

    if (!reply || reply.length > 10000) {
      return res.status(400).send({
        success: false,
        message: "Reply is too long or empty.",
      });
    }

    const updatedComment = await commentModel.findByIdAndUpdate(
      commentId,
      {
        $push: {
          replies: {
            user: userId,
            content: reply,
          },
        },
      },
      { new: true }
    );

    // If comment not found
    if (!updatedComment) {
      return res.status(404).send({
        success: false,
        message: "Comment not found.",
      });
    }

    await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          replies: {
            commentId: commentId,
            replyText: reply,
            date: new Date(),
          },
        },
      },
      { new: true }
    );

    res.status(200).send({
      success: true,
      message: "Reply added successfully",
      comment: updatedComment,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding reply",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * DELETE COMMENT ON BLOG
 *
 * ------------- */

export const deleteCommentOnPostController = async (req, res) => {
  try {
    const { postId, commentId } = req.params;
    const userId = req.user._id;

    if (!postId || !commentId) {
      return res.status(500).send({
        success: false,
        message: "Post Id or Comment Id is misssing",
      });
    }

    if (!userId) {
      return res.status(500).send({
        success: false,
        message: "Login and Delete",
      });
    }

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).send({
        success: false,
        message: "Post Not Found",
      });
    }
    const comment = await commentModel.findById(commentId);
    if (!comment) {
      return res.status(404).send({
        success: false,
        message: "Comment Not Found",
      });
    }

    if (comment.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized Access",
      });
    }

    post.comments = post.comments.filter((cId) => cId.toString() !== commentId);

    // Remove the comment itself
    await commentModel.findByIdAndDelete(commentId); // Use findByIdAndDelete

    // Save the updated blog
    await post.save();

    res.status(200).send({
      success: true,
      message: "Comment Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deletion of comment",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * DELETE REPLY ON COMMENT
 *
 * ----------------------- */

export const deleteReplyToCommentOnPostController = async (req, res) => {
  try {
    const { replyId, postId, commentId } = req.params;
    const userId = req.user._id;

    const post = await postModel.findById(postId);
    if (!post) {
      return res.status(404).send({
        success: false,
        message: "Post Not Found",
      });
    }

    const comment = await commentModel.findById(commentId);
    if (!comment) {
      return res.status(404).send({
        success: false,
        message: "Comment Not Found",
      });
    }

    const reply = comment.replies.id(replyId);

    if (!reply) {
      return res.status(404).send({
        success: false,
        message: "Reply Not Found",
      });
    }

    if (reply.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized Access",
      });
    }

    comment.replies = comment.replies.filter(
      (r) => r._id.toString() !== replyId
    );

    await comment.save();

    res.status(200).send({
      success: true,
      message: "Reply Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error ind deletion of reply",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * UPVOTE POST
 *
 * ----------------------- */

export const upVotePostController = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to upvote the blog",
      });
    }

    if (!postId) {
      return res.status(400).send({
        success: false,
        message: "Blog ID is missing",
      });
    }

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).send({
        success: false,
        message: "Post Not Found",
      });
    }

    if (post.upVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already upvoted this post",
      });
    }

    post.upVotes += 1;
    post.upVotedBy.push(userId);

    await post.save();

    res.status(201).send({
      success: true,
      message: "Upvote successfull",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in upvoting post",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * DOWNVOTE POST
 *
 * ----------------------- */

export const downVotePostController = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to downvote the post",
      });
    }

    if (!postId) {
      return res.status(400).send({
        success: false,
        message: "Post id is missing",
      });
    }

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).send({
        success: false,
        message: "Post Not Found",
      });
    }
    if (post.downVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already downvoted",
      });
    }

    post.downVotes += 1;
    post.downVotedBy.push(userId);

    await post.save();

    res.status(201).send({
      success: true,
      message: "downVoted Sucessfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in downvoting",
      error: error.message,
    });
  }
};
