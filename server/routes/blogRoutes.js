import express from "express";
import {
  commentOnBlogController,
  createBlogController,
  deleteBlogController,
  deleteCommentOnBlogController,
  deleteReplyToCommentOnBlogController,
  downVoteBlogController,
  editBlogController,
  getAllBlogsController,
  getAllCommentsOfBlog,
  getBlogByCategoryController,
  getBlogByUserController,
  getSingleBlogController,
  relatedBLogsController,
  replyToCommentController,
  toggleDislikeController,
  toggleLikeController,
  upVoteBlogController,
} from "../controllers/blogController.js";
import { requireSignin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create-blog", requireSignin, createBlogController);

router.put("/edit-blog/:slug", requireSignin, editBlogController);

router.get("/get-all-blogs/:page", requireSignin, getAllBlogsController);

router.get("/get-user-blogs/:userId", getBlogByUserController);

router.get("/get-blog/:slug", getSingleBlogController);

router.get("/get-blog/:category/:page", getBlogByCategoryController);

router.get("/related-blogs/:category/:page", relatedBLogsController);

router.put("/delete-blog/:slug", requireSignin, deleteBlogController);

//* NEW

router.post("/react-like-blog/:blogId", requireSignin, toggleLikeController);

router.post(
  "/react-dislike-blog/:blogId",
  requireSignin,
  toggleDislikeController
);

router.put("/add-comment/:blogId", requireSignin, commentOnBlogController);

router.put(
  "/reply-to-comment/:commentId",
  requireSignin,
  replyToCommentController
);

router.delete(
  "/delete-comment/:blogId/:commentId",
  requireSignin,
  deleteCommentOnBlogController
);

router.delete(
  "/delete-reply/:replyId/:blogId/:commentId",
  requireSignin,
  deleteReplyToCommentOnBlogController
);

router.post("/upvote-blog/:blogId", requireSignin, upVoteBlogController);

router.post("/downvote-blog/:blogId", requireSignin, downVoteBlogController);

router.get("/get-all-comments/:id", getAllCommentsOfBlog);

export default router;
