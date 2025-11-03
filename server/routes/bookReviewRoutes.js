import express from "express";
import { requireSignin } from "../middlewares/authMiddleware.js";
import {
  addBookReview,
  commentOnBookReviewController,
  deleteBookReview,
  deleteCommentOnBookReviewController,
  deleteReplyToCommentOnBookReviewController,
  downVoteBookReviewController,
  editBookReviewController,
  getAllCommentsOfBookReview,
  getAllReviewsController,
  getAllReviewsOfOtherUsersController,
  getReviewByBookName,
  getSingleReviewController,
  relatedBookReviewsController,
  replyToCommentController,
  toggleDislikeController,
  toggleLikeController,
  upVoteBookReviewController,
} from "../controllers/bookReviewController.js";

const router = express.Router();

router.post("/add-book-review", requireSignin, addBookReview);

router.put("/edit-book-review/:slug", requireSignin, editBookReviewController);

router.put("/delete-book-review/:slug", requireSignin, deleteBookReview);

router.get(
  "/get-all-book-reviews/:page",
  requireSignin,
  getAllReviewsController
);

router.get("/get-reviews/:userId", getAllReviewsOfOtherUsersController);
router.get("/get-single-book-review/:slug", getSingleReviewController);

router.get("/get-book-review/:bookName/:page", getReviewByBookName);

router.get(
  "/related-book-review/:bookName/:page",
  relatedBookReviewsController
);

/*--------------------------=--------------------------------=-------=
                                <NEW></NEW>
------------------------------===---=-=-----=-----=------------=*----*/

router.post(
  "/react-like-review/:reviewId",
  requireSignin,
  toggleLikeController
);

router.post(
  "/react-dislike-review/:reviewId",
  requireSignin,
  toggleDislikeController
);

router.put("/post-comment/:id", requireSignin, commentOnBookReviewController);

router.get("/get-all-comments/:id", getAllCommentsOfBookReview);

router.put(
  "/reply-to-comment/:commentId",
  requireSignin,
  replyToCommentController
);

router.delete(
  "/delete-comment/:reviewId/:commentId",
  requireSignin,
  deleteCommentOnBookReviewController
);

router.delete(
  "/delete-reply-comment/:replyId/:reviewId/:commentId",
  requireSignin,
  deleteReplyToCommentOnBookReviewController
);

router.post(
  "/upvote-review/:reviewId",
  requireSignin,
  upVoteBookReviewController
);

router.post(
  "/downvote-review/:reviewId",
  requireSignin,
  downVoteBookReviewController
);

export default router;
