import express from "express";
import { isAdmin, requireSignin } from "../middlewares/authMiddleware.js";
import {
  deleteAnswerController,
  deleteBlogController,
  deleteBookReviewController,
  deleteMagzinesController,
  deletePostController,
  deleteQueryController,
  deleteStoryController,
  featureBlogController,
  featureMagzinesController,
  featureReviewController,
  featureStoryController,
  getALLBLOGS,
  getAllMagzinesController,
  getAllPostsController,
  getAllQuestionsController,
  getAllReportsController,
  getAllReviewsController,
  getAllStoriesController,
  getSinglePostByIdController,
  getSingleQueryController,
  setFlagToBlogController,
  setFlagToMagzineController,
  setFlagToReviewController,
  setFlagToStoryController,
} from "../controllers/adminController.js";

const router = express.Router();

/*************************
 *
 *  BLOG
 *
 *************************** */

router.get("/get-blogs", requireSignin, isAdmin, getALLBLOGS);

router.put("/delete-blog/:id", requireSignin, isAdmin, deleteBlogController);

router.put("/flag-blog/:id", requireSignin, isAdmin, setFlagToBlogController);

router.put("/feature-blog/:id", requireSignin, isAdmin, featureBlogController);

/*************************
 *
 *  BOOK REVIEW
 *
 *************************** */

router.get("/get-all-reviews", requireSignin, isAdmin, getAllReviewsController);

router.put(
  "/delete-book-review/:id",
  requireSignin,
  isAdmin,
  deleteBookReviewController
);

router.put(
  "/flag-book-review/:id",
  requireSignin,
  isAdmin,
  setFlagToReviewController
);

router.put(
  "/feature-book-review/:id",
  requireSignin,
  isAdmin,
  featureReviewController
);

/*************************
 *
 *  MAGZINES
 *
 *************************** */

router.get(
  "/get-all-magzine",
  requireSignin,
  isAdmin,
  getAllMagzinesController
);

router.put(
  "/delete-magzine/:id",
  requireSignin,
  isAdmin,
  deleteMagzinesController
);

router.put(
  "/flag-magzine/:id",
  requireSignin,
  isAdmin,
  setFlagToMagzineController
);

router.put(
  "/feature-magzine/:id",
  requireSignin,
  isAdmin,
  featureMagzinesController
);

/*************************
 *
 *  POST
 *
 *************************** */

router.get("/get-all-post", requireSignin, isAdmin, getAllPostsController);

router.get(
  "/get-single-post/:id",
  requireSignin,
  isAdmin,
  getSinglePostByIdController
);

router.put("/delete-post/:id", requireSignin, isAdmin, deletePostController);

/*************************
 *
 *  QUERIES
 *
 *************************** */

router.get(
  "/get-all-questions",
  requireSignin,
  isAdmin,
  getAllQuestionsController
);

router.get(
  "/get-single-query/:id",
  requireSignin,
  isAdmin,
  getSingleQueryController
);

router.put("/delete-query/:id", requireSignin, isAdmin, deleteQueryController);

router.put(
  "/delete-answer/:qid/:aid",
  requireSignin,
  isAdmin,
  deleteAnswerController
);

/*************************
 *
 *  REPORT
 *
 *************************** */

router.get("/get-all-reports", requireSignin, isAdmin, getAllReportsController);

/*************************
 *
 *  STORY
 *
 *************************** */

router.get("/get-all-stories", requireSignin, isAdmin, getAllStoriesController);

router.put("/delete-story/:id", requireSignin, isAdmin, deleteStoryController);

router.put("/flag-story/:id", requireSignin, isAdmin, setFlagToStoryController);

router.put(
  "/feature-story/:id",
  requireSignin,
  isAdmin,
  featureStoryController
);

export default router;
