import reportModel from "../models/reportModel.js";
import postModel from "../models/postModel.js";
import blogModel from "../models/blogModel.js";
import commentModel from "../models/commentModel.js";
import magzineModel from "../models/magzineModel.js";
import storyModel from "../models/storyModel.js";
import bookReviewModel from "../models/bookReviewModel.js";
import questionModel from "../models/questionModel.js";

import { validateRequiredFields } from "../helpers/blogHelper.js";

export const reportController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const { msg } = req.body;

    const validationError = validateRequiredFields(req.body, ["msg"]);
    if (validationError) {
      return res.status(400).send(validationError);
    }

    const isPost = await postModel.findById(id);
    const isBlog = await blogModel.findById(id);
    const isComment = await commentModel.findById(id);
    const isMagazine = await magzineModel.findById(id);
    const isStory = await storyModel.findById(id);
    const isReview = await bookReviewModel.findById(id);
    const isQuestion = await questionModel.findById(id);

    let reported;
    if (isPost) {
      reported = new reportModel({
        reportedBy: userId,
        postId: id,
        message: msg,
      });
    } else if (isBlog) {
      reported = new reportModel({
        reportedBy: userId,
        blogId: id,
        message: msg,
      });
    } else if (isComment) {
      reported = new reportModel({
        reportedBy: userId,
        commentId: id,
        message: msg,
      });
    } else if (isMagazine) {
      reported = new reportModel({
        reportedBy: userId,
        magzineId: id,
        message: msg,
      });
    } else if (isStory) {
      reported = new reportModel({
        reportedBy: userId,
        storyId: id,
        message: msg,
      });
    } else if (isReview) {
      reported = new reportModel({
        reportedBy: userId,
        bookReviewId: id,
        message: msg,
      });
    } else if (isPost) {
      reported = new reportModel({
        reportedBy: userId,
        postId: id,
        message: msg,
      });
    } else {
      return res.status(404).send({
        success: false,
        message: "The reported content could not be found",
      });
    }

    // Save the report
    await reported.save();

    return res.status(200).send({
      success: true,
      message: "Report sent successfully",
      report: reported,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in reporting",
      error: error.message,
    });
  }
};
