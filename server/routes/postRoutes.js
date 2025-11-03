import express from "express";
import { requireSignin } from "../middlewares/authMiddleware.js";
import {
  commentOnPostController,
  createPostController,
  deleteCommentOnPostController,
  deletePostController,
  deleteReplyToCommentOnPostController,
  downVotePostController,
  editPostController,
  getAllCommentsOfPostController,
  getAllPosts,
  getAllPostsOfOtherUserController,
  getSinglePostController,
  replyToCommentController,
  toggleDislikeController,
  toggleLikeController,
  upVotePostController,
} from "../controllers/postController.js";

const router = express.Router();

router.post("/create-post", requireSignin, createPostController);

router.put("/edit-post/:id", requireSignin, editPostController);

router.put("/delete-post/:id", requireSignin, deletePostController);

router.get("/get-all-posts/:page", requireSignin, getAllPosts);

router.get("/get-posts/:userId", getAllPostsOfOtherUserController);

router.get("/get-post/:id", getSinglePostController);

router.post("/react-like-post/:postId", requireSignin, toggleLikeController);

router.post(
  "/react-dislike-post/:postId",
  requireSignin,
  toggleDislikeController
);

router.post("/add-comment/:id", requireSignin, commentOnPostController);

router.get("/get-all-comments/:id", getAllCommentsOfPostController);

router.put(
  "/reply-to-comment/:commentId",
  requireSignin,
  replyToCommentController
);

router.delete(
  "/delete-comment/:postId/:commentId",
  requireSignin,
  deleteCommentOnPostController
);

router.delete(
  "/delete-reply/:replyId/:postId/:commentId",
  requireSignin,
  deleteReplyToCommentOnPostController
);

router.post("/upvote-post/:postId", requireSignin, upVotePostController);

router.post("/downvote-post/:postId", requireSignin, downVotePostController);

export default router;
