import questionModel from "../models/questionModel.js";
import {
  validateRequiredFields,
  convertToObjectId,
} from "../helpers/blogHelper.js";
import userModel from "../models/userModel.js";
import { upload } from "../middlewares/uploadImageAndVideo.js";

export const askQuestionController = async (req, res) => {
  try {
    const { question, category, tags, anonymous } = req.body;
    let userId = req.user._id;

    // Validate required fields
    const validationError = validateRequiredFields(req.body, [
      "question",
      "category",
      "tags",
    ]);
    if (validationError) {
      return res.status(400).send(validationError);
    }

    if (!anonymous) {
      // Check if user exists only when not anonymous
      const userExists = await userModel.findById(userId);
      if (!userExists) {
        return res.status(404).send({
          success: false,
          message: "User Not Found",
        });
      }
    } else {
      // Set userId to null for anonymous questions
      userId = null;
    }

    const categoryId = convertToObjectId(category);

    const newQuestion = new questionModel({
      user: userId, // Will be null for anonymous
      question: question.trim(),
      category: categoryId,
      tags: tags.map((tag) => tag.trim()),
    });

    // Save the question
    await newQuestion.save();

    return res.status(200).send({
      success: true,
      message: "Question posted successfully",
      question: newQuestion,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in posting your question",
      error: error.message,
    });
  }
};

export const deleteQuestionController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id; // Get the current logged-in user

    // Check if the question exists
    const questionExists = await questionModel.findById(id);

    if (!questionExists) {
      return res.status(404).send({
        success: false,
        message: "Question Not Found",
      });
    }

    // Check if the user is the owner of the question
    if (questionExists.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "You do not have permission to delete this question",
      });
    }

    await questionModel.findByIdAndDelete(id);
    res.status(200).send({
      success: true,
      message: "Question Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting question",
      error: error.message,
    });
  }
};

export const editQuestionController = async (req, res) => {
  try {
    const { question, category, tags, anonymous } = req.body;
    const { id } = req.params;
    const userId = req.user._id; // Current logged-in user

    // Check if the question exists
    const questionExists = await questionModel.findById(id);

    if (!questionExists) {
      return res.status(404).send({
        success: false,
        message: "Question Not Found",
      });
    }

    // Check if the user is the owner of the question
    if (questionExists.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "You do not have permission to edit this question",
      });
    }

    // Handle anonymous flag
    const updatedUserId = anonymous ? null : userId;

    // Update fields only if provided
    questionExists.question = question
      ? question.trim()
      : questionExists.question;
    questionExists.category = category
      ? convertToObjectId(category)
      : questionExists.category;
    questionExists.tags = tags
      ? tags.map((tag) => tag.trim())
      : questionExists.tags;
    questionExists.user = updatedUserId; // Update the user field

    // Save updated question
    await questionExists.save();
    res.status(200).send({
      success: true,
      message: "Question Updated Successfully",
      updatedQuestion: questionExists,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in editing your question",
      error: error.message,
    });
  }
};

export const getUserQuestionsController = async (req, res) => {
  try {
    const userId = req.user._id;
    const perPage = 10;
    const page = req.params.page || 1;
    const questions = await questionModel
      .find({ user: userId })
      .populate("user", "name imageURL")

      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    res.status(200).send({
      success: true,
      message: "Questions fetched successfully",
      total: questions.length,
      questions,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching user's questions",
    });
  }
};

export const getQuestionsByUserIdController = async (req, res) => {
  try {
    const { userId } = req.params; // ID of the user whose posts are being viewed
    const perPage = 10;
    const page = req.params.page || 1;
    const questions = await questionModel
      .find({ user: userId })
      .populate("user", "name imageURL")
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    if (!questions) {
      return res.status(404).send({
        success: false,
        message: "No questions found for this user",
      });
    }

    res.status(200).send({
      success: true,
      message: `Questions for user ${userId} fetched successfully`,
      total: questions.length,
      questions,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching questions",
    });
  }
};

export const answerToQuestionController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).send({
        success: false,
        message: "Error in uploading your media",
        error: err.message,
      });
    }
    try {
      const userId = req.user._id;
      const { content } = req.body;
      const { id } = req.params; // Question ID

      // Validate content length
      if (content.length > 10000) {
        return res.status(405).send({
          success: false,
          message: "Your answer should be less than or equal to 10000 words",
        });
      }

      // Initialize image and video upload result arrays as empty
      let imageUploadResult = [];
      let videoUploadResult = [];

      // Check if `req.files` exists and handle image and video uploads
      if (req.files) {
        imageUploadResult = req.files["image"]
          ? req.files["image"].map((file) => file.path)
          : [];
        videoUploadResult = req.files["video"]
          ? req.files["video"].map((file) => file.path)
          : [];
      }

      // Find the question and push the new answer into the answers array
      const updatedQuestion = await questionModel.findByIdAndUpdate(
        id,
        {
          $push: {
            answers: {
              content: content.trim(),
              user: userId,
              shortVideoURL: videoUploadResult,
              imageURL: imageUploadResult,
              createdAt: new Date(), // Ensure we record the timestamp
            },
          },
        },
        { new: true } // Return the updated document
      );

      if (!updatedQuestion) {
        return res.status(404).send({
          success: false,
          message: "Question not found",
        });
      }

      res.status(201).send({
        success: true,
        message: "Answer added successfully",
        updatedQuestion,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in answering question",
        error: error.message,
      });
    }
  });
};

export const editAnswerController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).send({
        success: false,
        message: "Error in uploading your media",
        error: err.message,
      });
    }
    try {
      const userId = req.user._id; // Id from the token (logged in user)
      const { qid, aid } = req.params; // Question ID and Answer ID
      const { content } = req.body;

      // Validate content length (optional, can skip if no content change)
      if (content && content.length > 500) {
        return res.status(405).send({
          success: false,
          message: "Your answer should be less than or equal to 500 words",
        });
      }

      // Fetch the question document and check if the answer exists
      const question = await questionModel.findById(qid);
      if (!question) {
        return res.status(404).send({
          success: false,
          message: "Question not found",
        });
      }

      // Find the answer by ID
      const answer = question.answers.id(aid);
      if (!answer) {
        return res.status(404).send({
          success: false,
          message: "Answer not found",
        });
      }

      // Check if the user is the owner of the answer
      if (answer.user.toString() !== userId.toString()) {
        return res.status(403).send({
          success: false,
          message: "You do not have permission to edit this answer",
        });
      }

      // Handle image and video uploads (optional)
      let imageUploadResult = [];
      let videoUploadResult = [];

      if (req.files) {
        imageUploadResult = req.files["image"]
          ? req.files["image"].map((file) => file.path)
          : answer.imageURL; // Keep existing images if not provided
        videoUploadResult = req.files["video"]
          ? req.files["video"].map((file) => file.path)
          : answer.shortVideoURL; // Keep existing videos if not provided
      }

      // Update only the provided fields
      answer.content = content ? content.trim() : answer.content;
      answer.imageURL = imageUploadResult;
      answer.shortVideoURL = videoUploadResult;
      answer.createdAt = new Date(); // Update timestamp

      // Save the updated question with the updated answer
      await question.save();

      res.status(200).send({
        success: true,
        message: "Answer updated successfully",
        updatedAnswer: answer,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Server Error Occurred",
        error: error.message,
      });
    }
  });
};

export const deleteAnswerController = async (req, res) => {
  try {
    const { qid, aid } = req.params; // qid is the question ID, aid is the answer ID
    const userId = req.user._id; // Assuming user is authenticated and user ID is in token

    // Find the question by id
    const question = await questionModel.findById(qid);

    if (!question) {
      return res.status(404).send({
        success: false,
        message: "Question Not Found",
      });
    }

    // Find the specific answer in the answers array
    const answer = question.answers.id(aid);
    if (!answer) {
      return res.status(404).send({
        success: false,
        message: "Answer not found",
      });
    }

    // Check if the current user is the owner of the answer
    if (answer.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "You do not have permission to delete this answer",
      });
    }

    // Remove the answer from the answers array
    answer.remove();

    // Save the updated question document
    await question.save();

    res.status(200).send({
      success: true,
      message: "Answer deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting answer",
      error: error.message,
    });
  }
};

export const getAllAnswersController = async (req, res) => {
  try {
    const perPage = 20;
    const page = parseInt(req.params.page) || 1;
    const { id } = req.params; // Question ID whose answers are to be fetched

    // Check if the question exists
    const question = await questionModel.findById(id);

    if (!question) {
      return res.status(404).send({
        success: false,
        message: "Question Not Found",
      });
    }

    const totalAnswers = question.answers.length;

    if (totalAnswers === 0) {
      return res.status(404).send({
        success: false,
        message: "No answers found for this question",
      });
    }

    const answers = question.answers
      .slice((page - 1) * perPage, page * perPage)
      .map((ans) => ans);

    res.status(200).send({
      success: true,
      message: "Answers fetched successfully",
      total: totalAnswers,
      page,
      perPage,
      answers,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching answers",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * LIKE QUESTION
 *
 * ------------- */

export const likeQuestionController = async (req, res) => {
  try {
    const { questionId } = req.params;
    const userId = req.user._id;

    const question = await questionModel.findById(questionId);
    if (!question) {
      return res.status(404).send({
        success: false,
        message: "Question not found",
      });
    }

    const isLiked = question.likes.includes(userId);
    const isDisliked = question.dislikes.includes(userId);

    if (isLiked) {
      question.likes = question.likes.filter(
        (user) => user.toString() !== userId
      );
    } else {
      question.likes.push(userId);
      if (isDisliked) {
        question.dislikes = question.dislikes.filter(
          (user) => user.toString() !== userId
        );
      }
    }

    await question.save();

    res.status(200).send({
      success: true,
      message: isLiked ? "Like removed" : "Question liked",
      question,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error liking question",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * DISLIKE QUESTION
 *
 * ------------- */

export const dislikeQuestionController = async (req, res) => {
  try {
    const { questionId } = req.params;
    const userId = req.user._id;

    const question = await questionModel.findById(questionId);
    if (!question) {
      return res.status(404).send({
        success: false,
        message: "Question not found",
      });
    }

    const isLiked = question.likes.includes(userId);
    const isDisliked = question.dislikes.includes(userId);

    if (isDisliked) {
      question.dislikes = question.dislikes.filter(
        (user) => user.toString() !== userId
      );
    } else {
      question.dislikes.push(userId);

      if (isLiked) {
        question.likes = question.likes.filter(
          (user) => user.toString() !== userId
        );
      }
    }

    await question.save();

    res.status(200).send({
      success: true,
      message: isDisliked ? "Dislike removed" : "Question disliked",
      question,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error disliking question",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * LIKE ANSWER
 *
 * ------------- */

export const likeAnswerController = async (req, res) => {
  try {
    const { questionId, answerId } = req.params;
    const userId = req.user._id;

    const question = await questionModel.findById(questionId);
    if (!question) {
      return res.status(404).send({
        success: false,
        message: "Question not found",
      });
    }

    // Find the answer by answerId
    const answer = question.answers.id(answerId);
    if (!answer) {
      return res.status(404).send({
        success: false,
        message: "Answer not found",
      });
    }

    const isLiked = answer.likes.includes(userId);

    if (isLiked) {
      // If already liked, remove the like
      answer.likes = answer.likes.filter((user) => user.toString() !== userId);
    } else {
      // Add the like
      answer.likes.push(userId);
    }

    await question.save();

    res.status(200).send({
      success: true,
      message: isLiked ? "Like removed from answer" : "Answer liked",
      question,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error liking answer",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * DISLIKE ANSWER
 *
 * ------------- */

export const dislikeAnswerController = async (req, res) => {
  try {
    const { questionId, answerId } = req.params;
    const userId = req.user._id;

    const question = await questionModel.findById(questionId);
    if (!question) {
      return res.status(404).send({
        success: false,
        message: "Question not found",
      });
    }

    // Find the answer by answerId
    const answer = question.answers.id(answerId);
    if (!answer) {
      return res.status(404).send({
        success: false,
        message: "Answer not found",
      });
    }

    const isDisliked = answer.dislikes.includes(userId);

    if (isDisliked) {
      // If already disliked, remove the dislike
      answer.dislikes = answer.dislikes.filter(
        (user) => user.toString() !== userId
      );
    } else {
      // Add the dislike
      answer.dislikes.push(userId);
    }

    await question.save();

    res.status(200).send({
      success: true,
      message: isDisliked ? "Dislike removed from answer" : "Answer disliked",
      question,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error disliking answer",
      error: error.message,
    });
  }
};

/**-------------------
 *
 * UPVOTE QUESTION
 *
 * ------------- */

export const upVoteQuestionController = async (req, res) => {
  try {
    const { quesId } = req.params;
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to upvote the question",
      });
    }

    if (!quesId) {
      return res.status(400).send({
        success: false,
        message: "Question Id is missing",
      });
    }

    const question = await questionModel.findById(quesId);

    if (!question) {
      return res.status(404).send({
        success: false,
        message: "Question Not Found",
      });
    }

    if (question.upVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already upvoted this question",
      });
    }

    question.upVotes += 1;
    question.upVotedBy.push(userId);

    await question.save();

    res.status(201).send({
      success: true,
      message: "Upvoted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in upvoting Question",
      error: error.message,
    });
  }
};

/**-------------------------
 *
 * DOWNVOTE QUESTION
 *
 * ----------------------- */

export const downVoteQuestionController = async (req, res) => {
  try {
    const { quesId } = req.params;
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to downVote the question",
      });
    }

    if (!quesId) {
      return res.status(400).send({
        success: false,
        message: "Question ID is missing",
      });
    }

    const question = await questionModel.findById(quesId);

    if (!question) {
      return res.status(404).send({
        success: false,
        message: "Question Not Found",
      });
    }

    if (question.downVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already downvoted",
      });
    }

    question.downVotes += 1;
    question.downVotedBy.push(userId);

    await question.save();

    res.status(201).send({
      success: true,
      message: "downVoted Sucessfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in down-voting question",
      error: error.message,
    });
  }
};

export const getSingleQuestionController = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await questionModel
      .findById(id)
      .populate({
        path: "user",
        select: "name imageURL",
      })
      .populate({
        path: "answers.user",
        select: "name imageURL",
      });

    if (!question) {
      return res.status(400).send({
        success: false,
        message: "Question not found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Question fetched successfully",
      question,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting single question",
      error: error.message,
    });
  }
};
