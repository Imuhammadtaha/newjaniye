import storyModel from "../models/storyModel.js";
import userModel from "../models/userModel.js";
import commentModel from "../models/commentModel.js";
import multer from "multer";

import slugify from "slugify";

import {
  validateRequiredFields,
  convertToObjectId,
} from "../helpers/blogHelper.js";
import { createCloudinaryStorage } from "../middlewares/uploadPicture.js";
import User from "../models/userModel.js";

const storyPicStorage = createCloudinaryStorage({
  folder: "Story_Pics",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({
  storage: storyPicStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only images files are allowed"), false);
    }
  },
}).single("image");

export const addStoryController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading your images",
        error: err.message,
      });
    }
    try {
      const userId = req.user._id; // Fix destructuring error
      const { title, summary, isFeatured, category, content } = req.body;

      // Validate required fields
      const validationError = validateRequiredFields(req.body, [
        "title",
        "summary",
        "category",
        "isFeatured",
        "content",
      ]);
      if (validationError) {
        return res.status(400).send(validationError);
      }

      // Check if a similar story already exists
      const storyExists = await storyModel.findOne({
        content,
        summary,
      });
      if (storyExists) {
        return res.status(400).send({
          success: false,
          message: "Sorry! Story with this content or summary already exists",
        });
      }

      const categoryId = convertToObjectId(category);
      const authorId = convertToObjectId(userId);

      // Generate unique slug
      const slug = slugify(title, { lower: true });
      const slugExists = await storyModel.findOne({ slug });
      const uniqueSlug = slugExists ? `${slug}-${Date.now()}` : slug;

      const newStory = new storyModel({
        title,
        imageURL: req.file ? req.file.path : null, // Handle optional image
        slug: slugify(title),
        summary,
        content,
        isFeatured,
        category: categoryId,
        author: authorId,
        publishAt: Date.now(), // Correct publish date
      });

      await newStory.save();
      const user = await userModel.findById(req.user._id);
      if (user) {
        user.uploadedStories.push(newStory._id);
        await user.save();
      }

      res.status(201).send({
        success: true,
        message: "Story Uploaded Successfully",
        newStory,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in adding story",
        error: error.message,
      });
    }
  });
};

export const editStoryController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in Uploading Image",
        error: err.message,
      });
    }

    try {
      const { slug } = req.params;
      const story = await storyModel.findOne({ slug });
      const userId = req.user._id;

      // Check if story exists
      if (!story) {
        return res.status(404).send({
          success: false,
          message: "Story Not Found",
        });
      }

      // Check if the current user is the author of the story
      if (story.author.toString() !== userId.toString()) {
        return res.status(403).send({
          success: false,
          message: "Unauthorized: You can only edit your own story",
        });
      }

      const { title, summary, isFeatured, category, content } = req.body;

      // Check for duplicate stories with the same content or summary
      const duplicateStory = await storyModel.findOne({
        content,
        summary,
        slug: { $ne: slug },
      });

      if (duplicateStory) {
        return res.status(400).send({
          success: false,
          message: "Story with exact same content or summary found",
        });
      }

      // Update story fields (only if they are provided)
      story.content = content || story.content;
      story.title = title || story.title;
      story.summary = summary || story.summary;
      story.slug = title ? slugify(title) : story.title || story.title;

      // Handle "isFeatured" update correctly, as false is a valid value
      if (typeof isFeatured !== "undefined") {
        story.isFeatured = isFeatured;
      }

      // Update category only if provided
      if (category) {
        story.category = convertToObjectId(category);
      }

      // Update image if a new one is uploaded
      if (req.file) {
        story.imageURL = req.file.path;
      }

      // Optionally update slug if the title is changed
      if (title && title !== story.title) {
        story.slug = slugify(title, { lower: true });
      }

      // Save updated story
      await story.save();

      return res.status(200).send({
        success: true,
        message: "Story Updated Successfully",
        updatedStory: story,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in Editing Story",
        error: error.message,
      });
    }
  });
};

export const deleteStoryController = async (req, res) => {
  try {
    const { slug } = req.params;
    const story = await storyModel.findOne({ slug });

    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story Not Found",
      });
    }
    if (story.author.toString() !== req.user._id.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized: You can only delete your own story",
      });
    }
    await storyModel.findByIdAndUpdate(
      { slug },
      { isDeleted: true },
      { new: true }
    );
    res.status(200).send({
      success: true,
      message: "Story deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting story",
      error: error.message,
    });
  }
};

export const getAllStoriesController = async (req, res) => {
  try {
    const userId = req.user._id;
    const perPage = 10;
    const page = req.params.page || 1;
    const stories = await storyModel
      .find({ author: userId })
      .populate("author", "name imageURL")
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    res.status(201).send({
      success: true,
      message: "Stories Fetched Successfully",
      total: stories.length,
      stories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all stories",
      error: error.message,
    });
  }
};

export const getStoriesOfOtherUsersController = async (req, res) => {
  try {
    const { userId } = req.params;
    const perPage = 10;
    const page = req.params.page || 1;
    const stories = await storyModel
      .find({ author: userId })
      .populate("author", "name imageURL")
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    if (!stories) {
      return res.status(404).send({
        success: false,
        message: "Stories Not Found Against this user",
      });
    }
    res.status(201).send({
      success: true,
      message: "Stories Fetched Successfully",
      total: stories.length,
      stories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting stories",
      error: error.message,
    });
  }
};

export const getSingleStoryController = async (req, res) => {
  try {
    const { slug } = req.params;
    const story = await storyModel.findOne({ slug });

    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story Not Found",
      });
    }
    await storyModel.updateOne({ slug }, { $inc: { views: 1 } });
    res.status(200).send({
      success: true,
      message: "Story Fetched Successfully",
      story,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting single Story",
      error: error.message,
    });
  }
};

export const relatedStoriesController = async (req, res) => {
  try {
    const { slug } = req.params;
    const perPage = 7;
    const page = parseInt(req.params.page) || 1;
    const stories = await storyModel
      .find({ slug: { $regex: slug, $options: "i" } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    res.status(200).send({
      success: true,
      message: "Related Stories Fetched",
      total: stories.length,
      stories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Related Stories",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * LIKE STORY
 *
 * ------------- */

export const toggleLikeController = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user._id;

    if (!storyId) {
      return res.status(400).send({
        success: false,
        message: "Story id is missing",
      });
    }
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "",
      });
    }

    const story = await storyModel.findById(storyId);

    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story not found",
      });
    }

    const hasLiked = story.likes.includes(userId);

    if (hasLiked) {
      await storyModel.findByIdAndUpdate(storyId, {
        $pull: { likes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $pull: { likedStories: storyId },
      });

      return res.status(200).send({
        success: true,
        message: "Story unliked successfully",
      });
    } else {
      await storyModel.findByIdAndUpdate(storyId, {
        $addToSet: { likes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { likedStories: storyId },
      });

      return res.status(200).send({
        success: true,
        message: "Story liked successfully",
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
 * DISLIKE STORY
 *
 * ------------- */

export const toggleDislikeController = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user._id;

    if (!storyId) {
      return res.status(400).send({
        success: false,
        message: "Story id is missing",
      });
    }
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "",
      });
    }

    const story = await storyModel.findById(storyId);

    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story not found",
      });
    }
    const hasDisLiked = story.dislikes.includes(userId);

    if (hasDisLiked) {
      await storyModel.findByIdAndUpdate(storyId, {
        $pull: { dislikes: userId },
      });
      await userModel.findByIdAndUpdate(userId, {
        $pull: { dislikedStories: storyId },
      });

      return res.status(200).send({
        success: true,
        message: "Disliked Removed",
      });
    } else {
      await storyModel.findByIdAndUpdate(storyId, {
        $addToSet: { dislikes: userId },
      });
      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { dislikedStories: storyId },
      });

      return res.status(200).send({
        success: true,
        message: "Disliked",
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
 * COMMENT ON STORY
 *
 * ------------- */

export const commentOnStoryController = async (req, res) => {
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

    const updatedStory = await storyModel
      .findByIdAndUpdate(
        id,
        { $push: { comments: newComment._id } },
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
      message: "Comment posted successfully",
      story: updatedStory,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding comment",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * GET ALL COMMENTS
 *
 * ------------- */

export const getAllCommentsOfStoryController = async (req, res) => {
  try {
    const { id } = req.params;
    const perPage = 15;
    const page = req.params.page || 1;

    const story = await storyModel.findById(id);

    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story Not Found",
      });
    }

    const totalComments = story.comments.length;

    if (totalComments === 0) {
      return res.status(404).send({
        success: false,
        message: "No comments found for this Story",
      });
    }
    const comments = story.comments
      .slice((page - 1) * perPage, page * perPage)
      .map((comment) => comment);

    res.status(200).send({
      success: true,
      message: "Comments fetched successfully",
      total: totalComments,
      page,
      perPage,
      comments,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all comments",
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
 * DELETE COMMENT ON STORY
 *
 * ------------- */

export const deleteCommentOnStoryController = async (req, res) => {
  try {
    const { storyId, commentId } = req.params;
    const userId = req.user._id;

    const story = await storyModel.findById(storyId);
    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story Not Found",
      });
    }

    const comment = await commentModel.findById(commentId);
    if (!comment) {
      return res.status(404).send({
        success: false,
        message: "Comment Not Found",
      });
    }

    // Check if the user deleting the comment is the owner
    if (comment.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized Access",
      });
    }

    // Remove the comment from the blog's comments array
    story.comments = story.comments.filter(
      (cId) => cId.toString() !== commentId
    );

    await commentModel.findByIdAndDelete(commentId); // Use findByIdAndDelete

    // Save the updated blog
    await story.save();

    res.status(200).send({
      success: true,
      message: "Comment Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting comment",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * DELETE REPLY ON COMMENT
 *
 * ----------------------- */

export const deleteReplyToCommentOnStoryController = async (req, res) => {
  try {
    const { replyId, storyId, commentId } = req.params;
    const userId = req.user._id;

    const story = await storyModel.findById(storyId);
    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story Not Found",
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
    // Save the updated comment
    await comment.save();

    res.status(200).send({
      success: true,
      message: "Reply Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting your reply",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * UPVOTE BLOG
 *
 * ----------------------- */

export const upVoteStoryController = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to upvote the blog",
      });
    }

    if (!storyId) {
      return res.status(400).send({
        success: false,
        message: "Story ID is missing",
      });
    }

    const story = await storyModel.findById(storyId);

    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story not found",
      });
    }

    if (story.upVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already upvoted this story",
      });
    }

    story.upVotes += 1;
    story.upVotedBy.push(userId);

    await story.save();

    res.status(201).send({
      success: true,
      message: "Upvoted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in upvoting story",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * DOWNVOTE BLOG
 *
 * ----------------------- */

export const downVoteStoryController = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user._id;
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to downVote the blog",
      });
    }

    if (!storyId) {
      return res.status(400).send({
        success: false,
        message: "Story ID is missing",
      });
    }
    const story = await storyModel.findById(storyId);

    if (!story) {
      return res.status(404).send({
        success: false,
        message: "Story not found",
      });
    }

    if (story.downVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already downvoted",
      });
    }
    story.downVotes += 1;
    story.downVotedBy.push(userId);

    await story.save();

    res.status(201).send({
      success: true,
      message: "downVoted Sucessfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in downVoting Story",
      error: error.message,
    });
  }
};
