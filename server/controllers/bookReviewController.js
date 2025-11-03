import bookReviewModel from "../models/bookReviewModel.js";
import multer from "multer";
import slugify from "slugify";
import {
  validateRequiredFields,
  convertToObjectId,
} from "../helpers/blogHelper.js";

import { createCloudinaryStorage } from "../middlewares/uploadPicture.js";
import userModel from "../models/userModel.js";
import commentModel from "../models/commentModel.js";
import User from "../models/userModel.js";

const bookReviewStorage = createCloudinaryStorage({
  folder: "book_pics",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({
  storage: bookReviewStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only images files are allowed"), false);
    }
  },
}).array("image");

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
/*------------------------------*/
// ADD REVIEW CONTROLLER
/*----------------------------*/

export const addBookReview = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading your images",
        error: err.message,
      });
    }
    try {
      const {
        bookName,
        content,
        summary,
        category,
        isFeatured,
        status,

        tags,
      } = req.body;

      const validationError = validateRequiredFields(req.body, [
        "bookName",
        "content",
        "summary",
        "category",
        "isFeatured",
        "tags",
        "status",
      ]);
      if (validationError) {
        return res.status(400).send(validationError);
      }
      const bookReviewExists = await bookReviewModel.findOne({
        content,
        summary,
      });
      if (bookReviewExists) {
        return res.status(400).send({
          success: false,
          message: "Sorry! Review with this content or summary Exists",
        });
      }

      const readTime = calculateReadTime(content);

      const categoryId = convertToObjectId(category);

      const imagePaths = req.files.map((file) => file.path);

      const newReview = new bookReviewModel({
        bookName,
        content,
        slug: slugify(bookName),
        author: req.user._id,
        bookImagesURL: imagePaths,
        category: categoryId,
        summary,
        readTime,
        isFeatured,
        status,
        tags,
      });
      await newReview.save();
      const user = await userModel.findById(req.user._id);
      if (user) {
        user.uploadedBookReviews.push(newReview._id);
        await user.save();
      }

      res.status(201).send({
        success: true,
        message: "Review Added Successfully",
        newReview,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in adding a book review",
        error: error.message,
      });
    }
  });
};

/*------------------------------*/
// EDIT REVIEW CONTROLLER
/*----------------------------*/

export const editBookReviewController = async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in Uploading Image",
        error: err.message,
      });
    }
    try {
      const { slug } = req.params;
      const bookReview = await bookReviewModel.findOne({ slug });
      if (!bookReview) {
        return res.status(404).send({
          success: false,
          message: "Book Review Not Found",
        });
      }

      // Check if the user owns the book review
      if (bookReview.author.toString() !== req.user._id.toString()) {
        return res.status(403).send({
          success: false,
          message: "Unauthorized: You can only edit your own reviews",
        });
      }

      // Update review details
      const { bookName, content, summary, category, isFeatured, status, tags } =
        req.body;

      const duplicateReview = await bookReviewModel.findOne({
        content,
        summary,
        slug: { $ne: slug },
      });

      if (duplicateReview) {
        return res.status(400).send({
          success: false,
          message: "Book Review with exact same content or summary found",
        });
      }

      bookReview.bookName = bookName || bookReview.bookName;

      // Ensure bookName is valid before updating the slug
      if (bookName) {
        bookReview.slug = slugify(bookName);
      } else {
        bookReview.slug = bookReview.slug;
      }

      bookReview.content = content || bookReview.content;
      bookReview.summary = summary || bookReview.summary;
      bookReview.category = convertToObjectId(category) || bookReview.category;
      bookReview.tags = tags || bookReview.tags;
      bookReview.isFeatured =
        isFeatured !== undefined ? isFeatured : bookReview.isFeatured;
      bookReview.status = status || bookReview.status;

      if (req.files && req.files.length > 0) {
        const imagePaths = req.files.map((file) => file.path);
        bookReview.bookImagesURL = imagePaths;
      }

      await bookReview.save();
      res.status(201).send({
        success: true,
        message: "Book Review Updated",
        updatedReview: bookReview,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in Editing your review",
        error: error.message,
      });
    }
  });
};

/*-----------=========
//! DELETE REVIEW
======----------------*/

export const deleteBookReview = async (req, res) => {
  try {
    const { slug } = req.params;
    const bookReview = await bookReviewModel.findOne({ slug });

    if (!bookReview) {
      return res.status(404).send({
        success: false,
        message: "Book Review not found",
      });
    }

    // Check if the user owns the book review
    if (bookReview.author.toString() !== req.user._id.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized: You can only delete your own reviews",
      });
    }

    // Proceed to delete the review
    await bookReviewModel.findOneAndUpdate(
      { slug },
      { isDeleted: true },
      { new: true }
    );

    res.status(200).send({
      success: true,
      message: "Book Review deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deletion of review",
      error: error.message,
    });
  }
};

export const getAllReviewsController = async (req, res) => {
  try {
    const userId = req.user._id;
    const perPage = 10;
    const page = req.params.page ? req.params.page : 1;
    const bookReviews = await bookReviewModel
      .find({ author: userId })
      .populate("author", "name imageURL")
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    res.status(201).send({
      success: true,
      message: "Book Reviews fetched successfully",
      total: bookReviews.length,
      bookReviews,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in retrieving book reviews",
      error: error.message,
    });
  }
};

export const getAllReviewsOfOtherUsersController = async (req, res) => {
  try {
    const { userId } = req.params;
    const perPage = 10;
    const page = req.params.page || 1;
    const reviews = await bookReviewModel
      .find({ author: userId })
      .populate("author", "name imageURL")
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    if (!reviews) {
      return res.status(404).send({
        success: false,
        message: "Reviews Not Found Against this user",
      });
    }
    res.status(201).send({
      success: true,
      message: "Reviews Fetched Successfully",
      total: reviews.length,
      reviews,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting Reviews",
      error: error.message,
    });
  }
};

export const getSingleReviewController = async (req, res) => {
  try {
    const { slug } = req.params;
    const bookreview = await bookReviewModel.findOne({ slug });

    if (!bookreview) {
      return res.status(404).send({
        success: false,
        message: "Review not found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Book review fetched successfully",
      bookreview,
    });

    await bookReviewModel.updateOne({ slug }, { $inc: { views: 1 } });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching book review",
      error: error.message,
    });
  }
};

export const getReviewByBookName = async (req, res) => {
  try {
    const { bookName } = req.params;
    const perPage = 10;
    const page = req.params.page ? req.params.page : 1;

    // Use a regular expression to allow partial matches (case-insensitive)
    const reviews = await bookReviewModel
      .find({ bookName: { $regex: new RegExp(bookName, "i") } })
      .skip((page - 1) * perPage)
      .limit(perPage);

    if (!reviews.length) {
      return res.status(404).send({
        success: false,
        message: "Book Review Not Found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Book Review By Book Name",
      total: reviews.length,
      reviews,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching review",
      error: error.message,
    });
  }
};

export const relatedBookReviewsController = async (req, res) => {
  try {
    const { bookName } = req.params;
    const perPage = 7;
    const page = parseInt(req.params.page) || 1;

    const reviews = await bookReviewModel
      .find({ bookName: { $regex: bookName, $options: "i" } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    res.status(200).send({
      success: true,
      message: "Related Book Reviews Fetched",
      total: reviews.length,
      reviews,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Related Book Reviews",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * LIKE BOOK REVIEW
 *
 * ------------- */

export const toggleLikeController = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    const bookreview = await bookReviewModel.findById(reviewId);

    if (!bookreview) {
      return res.status(404).send({
        success: false,
        message: "Book Review Not Found",
      });
    }

    const hasLiked = bookreview.likes.includes(userId);

    if (hasLiked) {
      await bookReviewModel.findByIdAndUpdate(reviewId, {
        $pull: { likes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $pull: { likedBookReviews: reviewId },
      });

      return res.status(200).send({
        success: true,
        message: "Book review unliked",
      });
    } else {
      await bookReviewModel.findByIdAndUpdate(reviewId, {
        $addToSet: { likes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { likedBookReviews: reviewId },
      });

      return res.status(200).send({
        success: true,
        message: "Book Review Liked Successfully",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in liking/unliking book review",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * DISLIKE BOOK REVIEWS
 *
 * ------------- */

export const toggleDislikeController = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    const review = await bookReviewModel.findById(reviewId);
    if (!review) {
      return res.status(404).send({
        success: false,
        message: "Review Not Found",
      });
    }

    const hasDisLiked = review.dislikes.includes(userId);

    if (hasDisLiked) {
      await bookReviewModel.findByIdAndUpdate(reviewId, {
        $pull: { dislikes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $pull: { dislikedBookReviews: reviewId },
      });

      return res.status(200).send({
        success: true,
        message: "Dislike Removed",
      });
    } else {
      await bookReviewModel.findByIdAndUpdate(reviewId, {
        $addToSet: { dislikes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { dislikedBookReviews: reviewId },
      });

      return res.status(201).send({
        success: true,
        message: "Book review disliked successfully",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in dislinking",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * COMMENT ON BOOK REVIEW
 *
 * ------------- */

export const commentOnBookReviewController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { commment } = req.body;
    const { id } = req.params;

    if (!commment || commment.length > 10000) {
      return res.status(400).send({
        success: false,
        message: "Comment is too long or empty",
      });
    }

    const newComment = await commentModel.create({
      user: userId,
      content: commment,
    });

    const updatedReview = await bookReviewModel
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
      message: "Comment posted sucessfully",
      review: updatedReview,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in commenting on book review",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * GET ALL COMMENTS
 *
 * ------------- */

export const getAllCommentsOfBookReview = async (req, res) => {
  try {
    const { id } = req.params;
    const perPage = 15;
    const page = req.params.page || 1;

    const review = await bookReviewModel.findById(id);
    if (!review) {
      return res.status(404).send({
        success: false,
        message: "Book Review Not Found",
      });
    }

    const totalComments = review.comments.length;

    if (totalComments === 0) {
      return res.status(404).send({
        success: false,
        message: "No comments found for this book review",
      });
    }

    const comments = review.comments
      .slice((page - 1) * perPage, page * perPage)
      .map((comment) => comment);

    res.status(201).send({
      success: false,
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
        message: "Reply is too long or empty",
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
      message: "Error in replying to comment",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * DELETE COMMENT ON BOOK REVIEWS
 *
 * ------------- */

export const deleteCommentOnBookReviewController = async (req, res) => {
  try {
    const { reviewId, commentId } = req.params;
    const userId = req.user._id;

    const review = await bookReviewModel.findById(reviewId);
    if (!review) {
      return res.status(404).send({
        success: false,
        message: "Review Not Found",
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

    review.comments = review.comments.filter(
      (cid) => cid.toString() !== commentId
    );
    await commentModel.findByIdAndDelete(commentId);

    await review.save();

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

export const deleteReplyToCommentOnBookReviewController = async (req, res) => {
  try {
    const { replyId, reviewId, commentId } = req.params;
    const userId = req.user._id;

    const review = await bookReviewModel.findById(reviewId);
    if (!review) {
      return res.status(404).send({
        success: false,
        message: "Review Not Found",
      });
    }

    const comment = await commentModel.findById(commentId);
    if (!comment) {
      return res.status(404).send({
        success: false,
        message: "Comment Not Found",
      });
    }

    // Find the reply
    const reply = comment.replies.find(
      (r) => r._id.toString() === replyId.toString()
    );

    if (!reply) {
      console.log("Found Reply:", reply);
      console.log("Reply not found with ID:", replyId);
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

    // Remove the reply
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
      message: "Error in deleting reply",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * UPVOTE BOOK REVIEW
 *
 * ----------------------- */

export const upVoteBookReviewController = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to upvote the book reviews",
      });
    }

    if (!reviewId) {
      return res.status(400).send({
        success: false,
        message: "Review id is missing",
      });
    }

    const review = await bookReviewModel.findById(reviewId);
    if (!review) {
      return res.status(404).send({
        success: false,
        message: "Review not found",
      });
    }

    if (review.upVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already upvoted this review",
      });
    }

    review.upVotes += 1;
    review.upVotedBy.push(userId);

    await review.save();

    res.status(201).send({
      success: true,
      message: "Upvoted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in upvoting book reviews",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * DOWNVOTE BOOK REVIEW
 *
 * ----------------------- */

export const downVoteBookReviewController = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to upvote the book review",
      });
    }

    if (!reviewId) {
      return res.status(400).send({
        success: false,
        message: "Book Review ID is missing",
      });
    }

    const review = await bookReviewModel.findById(reviewId);

    if (!review) {
      return res.status(404).send({
        success: false,
        message: "Review not found",
      });
    }

    if (review.downVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already downvoted",
      });
    }
    review.downVotes += 1;
    review.downVotedBy.push(userId);

    await review.save();
    res.status(201).send({
      success: true,
      message: "DownVoted",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in downVoting Book Reviews",
      error: error.message,
    });
  }
};
