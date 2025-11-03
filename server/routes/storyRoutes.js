import express from "express";
import { requireSignin } from "../middlewares/authMiddleware.js";
import {
  addStoryController,
  commentOnStoryController,
  deleteCommentOnStoryController,
  deleteReplyToCommentOnStoryController,
  deleteStoryController,
  downVoteStoryController,
  editStoryController,
  getAllCommentsOfStoryController,
  getAllStoriesController,
  getSingleStoryController,
  getStoriesOfOtherUsersController,
  relatedStoriesController,
  replyToCommentController,
  toggleDislikeController,
  toggleLikeController,
  upVoteStoryController,
} from "../controllers/storyController.js";

const router = express.Router();

router.post("/post-a-story", requireSignin, addStoryController);

router.put("/edit-story/:slug", requireSignin, editStoryController);

router.put("/delete-story", requireSignin, deleteStoryController);

router.get("/get-stories/:page", requireSignin, getAllStoriesController);

router.get("/get-stories/:userId", getStoriesOfOtherUsersController);

router.get("/get-story/:slug", getSingleStoryController);

router.get("/related-stories/:slug", relatedStoriesController);

//!new

router.post("/react-like-story/:storyId", requireSignin, toggleLikeController);

router.post(
  "/react-dislike-story/:storyId",
  requireSignin,
  toggleDislikeController
);

router.post("/add-comment/:id", requireSignin, commentOnStoryController);

router.get("/get-all-comments/:id", getAllCommentsOfStoryController);

router.put(
  "/reply-comment/:commentId",
  requireSignin,
  replyToCommentController
);

router.delete(
  "/delete-comment/:storyId/:commentId",
  requireSignin,
  deleteCommentOnStoryController
);

router.delete(
  "/delete-reply/:replyId/:storyId/:commentId",
  requireSignin,
  deleteReplyToCommentOnStoryController
);

router.post("/upvote-story/:storyId", requireSignin, upVoteStoryController);

router.post("/dnvote-story/:storyId", requireSignin, downVoteStoryController);
export default router;
