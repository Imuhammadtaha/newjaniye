import express from "express";
import { requireSignin } from "../middlewares/authMiddleware.js";
import {
  commentOnMagzineController,
  deleteCommentOnMagzineController,
  deleteMagzineController,
  deleteReplyToCommentOnMagzineController,
  downVoteMagzineController,
  editMagzineController,
  getAllCommentsOfMagzine,
  getAllMagzinesController,
  getAllMagzinesOfOtherUsersController,
  getSingleMagzineController,
  relatedMagzinesController,
  replyToCommentController,
  toggleDislikeController,
  toggleLikeController,
  uploadMagzineController,
  upVoteMagzineController,
} from "../controllers/magzineController.js";

const router = express.Router();

router.post("/upload-magzine", requireSignin, uploadMagzineController);

router.put("/edit-magzine/:slug", requireSignin, editMagzineController);

router.put("/delete-magzine/:slug", requireSignin, deleteMagzineController);

router.get("/get-all-magzines/:page", requireSignin, getAllMagzinesController);

router.get("/get-all-magzines/:userId", getAllMagzinesOfOtherUsersController);

router.get("/single-magzine/:slug", getSingleMagzineController);

router.get("/related-magzine/:category/:page", relatedMagzinesController);

/*--------------------------=--------------------------------=-------=
                                <NEW></NEW>
------------------------------===---=-=-----=-----=------------=*----*/

router.post(
  "/react-like-magzine/:magzineId",
  requireSignin,
  toggleLikeController
);

router.post(
  "/react-dislike-magzine/:magzineId",
  requireSignin,
  toggleDislikeController
);

router.put("/post-comment/:id", requireSignin, commentOnMagzineController);

router.get("/get-all-comments/:id", getAllCommentsOfMagzine);

router.put(
  "/reply-to-comment/:commentId",
  requireSignin,
  replyToCommentController
);

router.delete(
  "/delete-comment/:magzineId/:commentId",
  requireSignin,
  deleteCommentOnMagzineController
);

router.delete(
  "/delete-reply-comment/:replyId/:magzineId/:commentId",
  requireSignin,
  deleteReplyToCommentOnMagzineController
);

router.post(
  "/upvote-magzine/:magzineId",
  requireSignin,
  upVoteMagzineController
);

router.post(
  "/downvote-magzine/:magzineId",
  requireSignin,
  downVoteMagzineController
);

export default router;
