import express from "express";
import { requireSignin } from "../middlewares/authMiddleware.js";
import {
  answerToQuestionController,
  askQuestionController,
  deleteQuestionController,
  dislikeAnswerController,
  dislikeQuestionController,
  downVoteQuestionController,
  editAnswerController,
  editQuestionController,
  getAllAnswersController,
  getQuestionsByUserIdController,
  getSingleQuestionController,
  getUserQuestionsController,
  likeAnswerController,
  likeQuestionController,
  upVoteQuestionController,
} from "../controllers/queriesController.js";

const router = express.Router();

router.post("/ask-a-question", requireSignin, askQuestionController);

router.delete("/delet-question/:id", requireSignin, deleteQuestionController);

router.put("/update-question/:id", requireSignin, editQuestionController);

router.get("/get-questions", requireSignin, getUserQuestionsController);

router.get("/get-questions/:userId", getQuestionsByUserIdController);

router.post("/post-a-answer/:id", requireSignin, answerToQuestionController);

router.put("/edit-answer/:qid/:aid", requireSignin, editAnswerController);

router.get("/get-all-answers/:id/:page", getAllAnswersController);

router.get("/get-question/:id", getSingleQuestionController);

router.post(
  "/react-like-question/:questionId",
  requireSignin,
  likeQuestionController
);

router.post(
  "/react-dislike-question/:questionId",
  requireSignin,
  dislikeQuestionController
);

router.post(
  "/react-like-answer/:questionId/:answerId",
  requireSignin,
  likeAnswerController
);

router.post(
  "/react-dislike-answer/:questionId/:answerId",
  requireSignin,
  dislikeAnswerController
);

router.post(
  "/upvote-question/:quesId",
  requireSignin,
  upVoteQuestionController
);

router.post(
  "/dnvote-question/:quesId",
  requireSignin,
  downVoteQuestionController
);

export default router;
