import magzineModel from "../models/magzineModel.js";
import multer from "multer";
import slugify from "slugify";
import userModel from "../models/userModel.js";

import {
  validateRequiredFields,
  convertToObjectId,
} from "../helpers/blogHelper.js";

import { createCloudinaryStorage } from "../middlewares/uploadPicture.js";
import commentModel from "../models/commentModel.js";
import User from "../models/userModel.js";

const magzinePicsStorage = createCloudinaryStorage({
  folder: "magzine_pics",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({
  storage: magzinePicsStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only images files are allowed"), false);
    }
  },
}).array("image");

/*------------------------------*/
// ADD MAGZINE CONTROLLER
/*----------------------------*/

const calculateReadTime = (content) => {
  if (!content || !content.blocks) {
    console.error("Content blocks are missing or invalid");
    return 0; // Default value if content is not valid
  }

  const wordsPerMinute = 200;

  // Filter blocks that contain text (like paragraphs and headers)
  const text = content.blocks
    .filter((block) => block.type === "paragraph" || block.type === "header")
    .map((block) => block.data.text)
    .join(" ");

  const words = text.split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return minutes;
};

export const uploadMagzineController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading your pictures",
        error: err.message,
      });
    }
    try {
      const { title, content, summary, category, status, isFeatured, tags } =
        req.body;

      const validationError = validateRequiredFields(req.body, [
        "title",
        "content",
        "summary",
        "category",
        "status",
        "isFeatured",
        "tags",
      ]);
      if (validationError) {
        return res.status(400).send(validationError);
      }

      const magzineAlreadyExists = await magzineModel.findOne({
        content,
        summary,
      });
      if (magzineAlreadyExists) {
        return res.status(400).send({
          success: false,
          message: "Sorry! Magzine with this content or summary Exists",
        });
      }
      const readTime = calculateReadTime(content);
      const categoryId = convertToObjectId(category);

      const imagePaths = req.files.map((file) => file.path);

      const newMagzine = new magzineModel({
        title,
        slug: slugify(title),
        content,
        summary,
        category: categoryId,
        author: req.user._id,
        status,
        isFeatured,
        readTime,
        tags,
        coverImageURL: imagePaths,
        publicationDate: Date.now(),
      });
      await newMagzine.save();

      const user = await userModel.findById(req.user._id);
      if (user) {
        user.uploadedMagzines.push(newMagzine._id);
        await user.save();
      }

      res.status(201).send({
        success: true,
        message: "Magzine Uploaded Successfully",
        newMagzine,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in uploading Magzine",
        error: error.message,
      });
    }
  });
};

/*------------------------------*/
// EDIT MAGZINE CONTROLLER
/*----------------------------*/

export const editMagzineController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in updating pics",
      });
    }
    try {
      const { slug } = req.params; // Use slug to find the magazine
      const magzine = await magzineModel.findOne({ slug });

      if (!magzine) {
        return res.status(404).send({
          success: false,
          message: "Magazine Not Found",
        });
      }

      // Check if the user owns the magazine
      if (magzine.author.toString() !== req.user._id.toString()) {
        return res.status(403).send({
          success: false,
          message: "Unauthorized Access! You can edit your own only",
        });
      }

      // Extract fields from the request body
      const { title, content, summary, category, status, isFeatured, tags } =
        req.body;

      // Check for duplicate magazines
      const duplicateMagzine = await magzineModel.findOne({
        content,
        summary,
        slug: { $ne: slug },
      });

      if (duplicateMagzine) {
        return res.status(400).send({
          success: false,
          message: "Magazine with exact same wording exists",
        });
      }

      // Update magazine details
      magzine.isFeatured = isFeatured || magzine.isFeatured;
      magzine.tags = tags || magzine.tags;
      magzine.title = title || magzine.title;

      // Only slugify if a new title is provided
      if (title) {
        magzine.slug = slugify(title);
      }

      magzine.content = content || magzine.content;
      magzine.summary = summary || magzine.summary;
      magzine.category = convertToObjectId(category) || magzine.category;
      magzine.status = status || magzine.status;

      // Update cover images if new files are uploaded
      if (req.files && req.files.length > 0) {
        const imagePaths = req.files.map((file) => file.path);
        magzine.coverImageURL = imagePaths;
      }

      await magzine.save();

      res.status(201).send({
        success: true,
        message: "Magazine Updated",
        updatedMagzine: magzine,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in updating Magazine",
        error: error.message,
      });
    }
  });
};

/*-----------=========
//! DELETE MAGZINE
======----------------*/

export const deleteMagzineController = async (req, res) => {
  try {
    const { slug } = req.params; // Destructure slug from the request parameters

    // Find the magazine using the slug
    const magzine = await magzineModel.findOne({ slug });

    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "Magazine Not Found",
      });
    }

    // Check if the user owns the magazine
    if (magzine.author.toString() !== req.user._id.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized Access! You can delete only your own magazines",
      });
    }

    // Mark the magazine as deleted
    await magzineModel.findOneAndUpdate(
      { slug },
      { isDeleted: true },
      { new: true }
    );

    res.status(200).send({
      success: true,
      message: "Magazine deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting magazine",
      error: error.message,
    });
  }
};

/*------------------------------*/
// ALL MAGZINES CONTROLLER
/*----------------------------*/

export const getAllMagzinesController = async (req, res) => {
  try {
    const userId = req.user._id;
    const perPage = 5;
    const page = req.params.page ? req.params.page : 1;
    const magzines = await magzineModel
      .find({ author: userId })
      .populate("author", "name imageURL")
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    if (!magzines) {
      return res.status(404).send({
        success: false,
        message: "You have not uploaded magzines yet",
      });
    }

    res.status(201).send({
      success: true,
      message: "Magzines Fetched Successfully",
      total: magzines.length,
      magzines,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in retrieving Magzines",
      error: error.message,
    });
  }
};

export const getAllMagzinesOfOtherUsersController = async (req, res) => {
  try {
    const { userId } = req.params;
    const perPage = 10;
    const page = req.params.page || 1;

    const magzines = await magzineModel
      .find({ author: userId })
      .populate("author", "name imageURL")
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    if (!magzines) {
      return res.status(400).send({
        success: false,
        message: "Magzines not found against this user",
      });
    }
    res.status(200).send({
      success: true,
      message: "Magzines Fetched Successfully",
      total: magzines.length,
      magzines,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting magzines against this user",
      error: error.message,
    });
  }
};

/*------------------------------*/
// SINGLE MAGZINES CONTROLLER
/*----------------------------*/

export const getSingleMagzineController = async (req, res) => {
  try {
    const { slug } = req.params; // Destructure slug from request parameters

    // Find the magazine using the slug
    const magzine = await magzineModel.findOne({ slug });

    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "Magazine Not Found",
      });
    }
    await magzineModel.updateOne({ slug }, { $inc: { views: 1 } });

    res.status(200).send({
      success: true,
      message: "Magazine Fetched Successfully",
      magzine,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in retrieving magazine",
      error: error.message,
    });
  }
};

export const relatedMagzinesController = async (req, res) => {
  try {
    const { category } = req.params;
    const perPage = 7;
    const page = parseInt(req.params.page) || 1;

    const magzines = await magzineModel
      .find({ category })
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    res.status(200).send({
      success: true,
      message: "Magzines Fetched",
      total: magzines.length,
      magzines,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Related Magzines",
      error: error.message,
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
    const { magzineId } = req.params;
    const userId = req.user._id;

    // Find the magazine
    const magzine = await magzineModel.findById(magzineId);
    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "Magazine not found",
      });
    }

    // Check if the user has already liked the magazine
    const hasLiked = magzine.likes.includes(userId);

    if (hasLiked) {
      // If the user has liked, remove the like
      await magzineModel.findByIdAndUpdate(magzineId, {
        $pull: { likes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $pull: { likedMagzines: magzineId },
      });

      return res.status(200).send({
        success: true,
        message: "Magazine unliked successfully",
      });
    } else {
      // If the user has not liked yet, add the like
      await magzineModel.findByIdAndUpdate(magzineId, {
        $addToSet: { likes: userId }, // Add the ObjectId directly
      });

      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { likedMagzines: magzineId },
      });

      return res.status(200).send({
        success: true,
        message: "Magazine liked successfully",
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
 * DISLIKE MAGZINE
 *
 * ------------- */

export const toggleDislikeController = async (req, res) => {
  try {
    const { magzineId } = req.params;
    const userId = req.user._id;

    const magzine = await magzineModel.findById(magzineId);

    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "This magzine not found",
      });
    }

    const hasDisLiked = magzine.dislikes.includes(userId);

    if (hasDisLiked) {
      await magzineModel.findByIdAndUpdate(magzineId, {
        $pull: { dislikes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $pull: { dislikedMagzines: magzineId },
      });

      return res.status(201).send({
        success: true,
        message: "Reaction Removed Successfully",
      });
    } else {
      await magzineModel.findByIdAndUpdate(magzineId, {
        $addToSet: { dislikes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { dislikedMagzines: magzineId },
      });

      return res.status(201).send({
        success: true,
        message: "Magzine Disliked",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding your reaction",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * COMMENT ON MAGZINE
 *
 * ------------- */

export const commentOnMagzineController = async (req, res) => {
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

    const updatedMagzine = await magzineModel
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
      message: "Comment posted Successfully",
      magzine: updatedMagzine,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding your comment",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * GET ALL COMMENTS
 *
 * ------------- */

export const getAllCommentsOfMagzine = async (req, res) => {
  try {
    const { id } = req.params;
    const perPage = 15;
    const page = req.params.page || 1;

    const magzine = await magzineModel.findById(id);

    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "Magzine not found",
      });
    }

    const totalComments = magzine.comments.length;

    if (totalComments === 0) {
      return res.status(404).send({
        success: false,
        message: "No comments found for this magzine",
      });
    }
    const comments = magzine.comments
      .slice((page - 1) * perPage, page, perPage)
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

    if (!updatedComment) {
      return res.status(404).send({
        success: false,
        message: "Comment Not Found",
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
      message: "Error in replying",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * DELETE COMMENT ON MAGZINE
 *
 * ------------- */

export const deleteCommentOnMagzineController = async (req, res) => {
  try {
    const { magzineId, commentId } = req.params;
    const userId = req.user._id;

    const magzine = await magzineModel.findById(magzineId);

    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "Magzine Not Found",
      });
    }
    const comment = await commentModel.findById(commentId);
    if (!comment) {
      return res.status(404).send({
        success: false,
        message: "Comment Not Found",
      });
    }

    if (magzine.author.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized Access",
      });
    }

    magzine.comments = magzine.comments.filter(
      (cid) => cid.toString() !== commentId
    );

    await commentModel.findByIdAndDelete(commentId);

    await magzine.save();
    res.status(200).send({
      success: true,
      message: "Comment Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting commenting",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * DELETE REPLY ON COMMENT
 *
 * ----------------------- */

export const deleteReplyToCommentOnMagzineController = async (req, res) => {
  try {
    const { replyId, magzineId, commentId } = req.params;
    const userId = req.user._id;

    const magzine = await magzineModel.findById(magzineId);
    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "Magzine Not Found",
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

export const upVoteMagzineController = async (req, res) => {
  try {
    const { magzineId } = req.params;
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to upvote the blog",
      });
    }

    if (!magzineId) {
      return res.status(400).send({
        success: false,
        message: "Magzine ID is missing",
      });
    }

    const magzine = await magzineModel.findById(magzineId);

    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "Magzine not found",
      });
    }

    if (magzine.upVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already upvoted this blog",
      });
    }

    magzine.upVotes += 1;
    magzine.upVotedBy.push(userId);

    await magzine.save();

    res.status(201).send({
      success: true,
      message: "Upvoted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in up voting magzine",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * DOWNVOTE BLOG
 *
 * ----------------------- */

export const downVoteMagzineController = async (req, res) => {
  try {
    const { magzineId } = req.params;
    const userId = req.user._id;
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to upvote the blog",
      });
    }

    if (!magzineId) {
      return res.status(400).send({
        success: false,
        message: "Magzine ID is missing",
      });
    }

    const magzine = await magzineModel.findById(magzineId);

    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "Magzine Not Found",
      });
    }
    if (magzine.downVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already downvoted",
      });
    }

    magzine.downVotes += 1;
    magzine.downVotedBy.push(userId);

    await magzine.save();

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
