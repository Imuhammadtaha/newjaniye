import blogModel from "../models/blogModel.js";
import { sendNotification } from "../middlewares/sendNotification.js";
import { featureContentController } from "./featureContentController.js";
import bookReviewModel from "../models/bookReviewModel.js";
import magzineModel from "../models/magzineModel.js";
import postModel from "../models/postModel.js";
import questionModel from "../models/questionModel.js";
import reportModel from "../models/reportModel.js";
import storyModel from "../models/storyModel.js";

/********************************  
|                               |
|  1. BLOGS                     |
|                               |
********************************/

export const getALLBLOGS = async (req, res) => {
  try {
    const perPage = 10;
    const page = req.params.page || 1;

    const blogs = await blogModel
      .find({})
      .sort({ createdAt: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    if (!blogs) {
      return res.status(404).send({
        success: false,
        message: "No Blogs Created Yet",
      });
    }
    res.status(200).send({
      success: true,
      message: "Blogs Fetched Successfully",
      total: blogs.length,
      blogs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all blogs",
      error: error.message,
    });
  }
};

export const deleteBlogController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    const blog = await blogModel
      .findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: Date.now(),
      })
      .populate("author", "email");

    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "This Blog Doesn't Exist",
      });
    }
    if (blog.author.email) {
      await sendNotification(
        "Your blog was removed by admin as a result of continuous violations.",
        blog.author.email
      );
    }

    res.status(200).send({
      success: true,
      message: "Blog Deleted By Admin",
      updatedBlog: blog,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting blog",
      error: error.message,
    });
  }
};

export const setFlagToBlogController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    // Flag the blog and increment flagCount by 1, populate author's email
    const blog = await blogModel
      .findByIdAndUpdate(
        id,
        {
          isFlaggedByAdmin: true,
          updatedAt: new Date(),
          $inc: { flagCount: 1 },
        },
        { new: true }
      )
      .populate("author", "email"); // Populate only the author's email

    // Check if the blog exists
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "This Blog Doesn't Exist",
      });
    }

    // Send flag notification
    if (blog.author.email) {
      await sendNotification(
        "Your Blog is flagged by admin. Update it or otherwise it will be removed.",
        blog.author.email
      );
    }

    // If flagCount reaches 3, mark it as deleted by admin and notify user
    if (blog.flagCount >= 3) {
      await blogModel.findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: new Date(),
      });

      if (blog.author.email) {
        await sendNotification(
          "Your blog was removed by admin as a result of continuous violation.",
          blog.author.email
        );
      }
    }

    // Success response
    res.status(200).send({
      success: true,
      message: "Blog Flagged Successfully",
      updatedBlog: blog,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in setting flag",
      error: error.message,
    });
  }
};

export const featureBlogController = async (req, res) => {
  return featureContentController(req, res, blogModel, "Blog");
};

/********************************  
|                               |
|  2. BOOk REVIEWS              |
|                               |
********************************/

export const getAllReviewsController = async (req, res) => {
  try {
    const perPage = 10;
    const page = req.params.page || 1;

    const reviews = await bookReviewModel
      .find({})
      .sort({ createdAt: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    if (!reviews) {
      return res.status(404).send({
        success: false,
        message: "Reviews Not Found",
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
      message: "Error in getting all reviews",
      error: error.message,
    });
  }
};

export const deleteBookReviewController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }
    const review = await bookReviewModel
      .findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: Date.now(),
      })
      .populate("author", "email");
    if (!review) {
      return res.status(404).send({
        success: false,
        message: "This blog doesn't exists",
      });
    }
    if (review.author.email) {
      await sendNotification(
        "Your blog was removed by admin as a result of continuous violations.",
        review.author.email
      );
    }
    res.status(201).send({
      success: true,
      message: "Review Updated Successfully",
      updatedReview: review,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting book review",
      error: error.message,
    });
  }
};

export const setFlagToReviewController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }
    const review = await bookReviewModel
      .findByIdAndUpdate(
        id,
        {
          isFlaggedByAdmin: true,
          updatedAt: new Date(),
          $inc: { flagCount: 1 },
        },
        { new: true }
      )
      .populate("author", "email");

    if (!review) {
      return res.status(404).send({
        success: false,
        message: "This Book Review Doesn't Exist",
      });
    }

    if (review.author.email) {
      await sendNotification(
        "Your review is flagged by admin. Update it or otherwise it will be removed.",
        review.author.email
      );
    }
    if (review.flagCount >= 3) {
      await bookReviewModel.findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: new Date(),
      });

      if (review.author.email) {
        await sendNotification(
          "Your blog was removed by admin as a result of continuous violation.",
          review.author.email
        );
      }
    }

    res.status(201).send({
      success: true,
      message: "Review Recieved Flag Successfully",
      updatedReview: review,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in setting flag to review",
      error: error.message,
    });
  }
};

export const featureReviewController = async (req, res) => {
  return featureContentController(req, res, bookReviewModel, "Book");
};

/********************************  
|                               |
|  3. MAGZINE                   |
|                               |
********************************/

export const getAllMagzinesController = async (req, res) => {
  try {
    const perPage = 10;
    const page = req.params.page || 1;
    const magzines = await magzineModel
      .find({})
      .sort({ createdAt: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    if (!magzines) {
      return res.status(404).send({
        success: false,
        message: "No Magzines Found",
      });
    }
    res.status(201).send({
      success: true,
      message: "Magzines Fetched sucessfully",
      total: magzines.length,
      magzines,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all magzines",
      error: error.message,
    });
  }
};

export const deleteMagzinesController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    const magzine = await magzineModel
      .findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: Date.now(),
      })
      .populate("author", "email");

    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "This magzine doesn't exists",
      });
    }
    if (magzine.author.email) {
      await sendNotification(
        "Your magzines was removed by admin as a result of continous violations",
        magzine.author.email
      );
    }
    res.status(200).send({
      success: true,
      message: "Blog Deleted By Admin",
      updatedMagzine: magzine,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deletion of magzines",
      error: error.message,
    });
  }
};

export const setFlagToMagzineController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }
    const magzine = await magzineModel
      .findByIdAndUpdate(
        id,
        {
          isFlaggedByAdmin: true,
          updatedAt: Date.now(),
          $inc: { flagCount: 1 },
        },
        { new: true }
      )
      .populate("author", "email");
    if (!magzine) {
      return res.status(404).send({
        success: false,
        message: "This magzine Doesn't Exist",
      });
    }
    if (magzine.author.email) {
      await sendNotification(
        "Your Blog is flagged by admin. Update it or otherwise it will be removed.",
        magzine.author.email
      );
    }

    if (magzine.flagCount >= 3) {
      await magzineModel.findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: Date.now(),
      });

      if (magzine.author.email) {
        await sendNotification(
          "Your blog was removed by admin as a result of continuous violation.",
          magzine.author.email
        );
      }
    }
    res.status(200).send({
      success: false,
      message: "Magzine Flagged Successfully",
      updatedMagzine: magzine,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in setting flag to magzine",
      error: error.message,
    });
  }
};

export const featureMagzinesController = async (req, res) => {
  return featureContentController(req, res, magzineModel, "Magazine");
};

/********************************  
|                               |
|  4. POST                      |
|                               |
********************************/

export const getAllPostsController = async (req, res) => {
  try {
    const posts = await postModel
      .find({})
      .populate("user", "name imageURL")
      .sort({ createdAt: 1 });

    if (!posts) {
      return res.status(404).send({
        success: false,
        message: "No Post Found",
      });
    }
    res.status(201).send({
      success: true,
      message: "Posts Fetched sucessfully",
      total: posts.length,
      posts,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all posts",
      error: error.message,
    });
  }
};

export const getSinglePostByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    const question = await postModel.findById(id);
    if (!question) {
      return res.status(404).send({
        success: false,
        message: "This post doesn't Exists",
      });
    }
    res.status(201).send({
      success: false,
      message: "Post fetched successfuly",
      question,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting single post",
      error: error.message,
    });
  }
};

export const deletePostController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    const post = await postModel
      .findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: Date.now(),
      })
      .populate("user", "email");
    if (!post) {
      return res.status(404).send({
        success: false,
        message: "This post doesn't Exists",
      });
    }
    if (post.user.email) {
      await sendNotification(
        "Your post was removed by admin as a result of policy violations.",
        post.user.email
      );
    }

    res.status(200).send({
      success: true,
      message: "Post Deleted By Admin",
      updatedBlog: post,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting Post",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  5. QUERIES                   |
|                               |
********************************/

export const getAllQuestionsController = async (req, res) => {
  try {
    const queries = await questionModel
      .find({})
      .populate("user", "name imageURL")
      .sort({ createdAt: 1 });

    if (!queries) {
      return res.status(404).send({
        success: false,
        message: "No Question Found",
      });
    }
    res.status(201).send({
      success: true,
      message: "Questions Fetched sucessfully",
      total: queries.length,
      queries,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In getting all questions",
      error: error.message,
    });
  }
};

export const getSingleQueryController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }
    const query = await questionModel.findById(id);
    if (!query) {
      return res.status(404).send({
        success: false,
        message: "This Question Doesn' Exists",
      });
    }
    res.status(200).send({
      success: true,
      message: "Single Question fetched successfully",
      query,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching single query",
      error: error.message,
    });
  }
};

export const deleteQueryController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    const question = await questionModel
      .findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: Date.now(),
      })
      .populate("user", "email");
    if (!question) {
      return res.status(404).send({
        success: false,
        message: "This Question Doesn't Exist",
      });
    }
    if (question.user.email) {
      await sendNotification(
        "Your Question was removed by admin as a result of continuous violations.",
        question.user.email
      );
    }

    res.status(200).send({
      success: true,
      message: "Question Deleted By Admin",
      updatedQuestion: question,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deletion of query",
      error: error.message,
    });
  }
};

export const deleteAnswerController = async (req, res) => {
  try {
    const { qid, aid } = req.params;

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

    // Remove the answer using pull
    question.answers.pull(aid);

    await question.save();

    res.status(200).send({
      success: true,
      message: "Answer deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting Answer",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  6. REPORTS                   |
|                               |
********************************/

export const getAllReportsController = async (req, res) => {
  try {
    const perPage = 20;
    const page = req.params.page || 1;

    // Fetch reports with pagination
    const reports = await reportModel
      .find({})
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .populate("reportedBy", "name") // Populate reportedBy with user name
      .lean(); // Convert Mongoose documents to plain JS objects

    if (!reports) {
      return res.status(404).send({
        success: false,
        message: "Reports Not Found",
      });
    }

    // Fetch related content for each report
    const reportsWithContent = await Promise.all(
      reports.map(async (report) => {
        let contentDetails = null;

        // Fetch related content based on the type
        if (report.blogId) {
          contentDetails = await blogModel
            .findById(report.blogId)
            .select("title");
        } else if (report.postId) {
          contentDetails = await postModel
            .findById(report.postId)
            .select("title");
        } else if (report.commentId) {
          contentDetails = await commentModel
            .findById(report.commentId)
            .select("content");
        } else if (report.magzineId) {
          contentDetails = await magzineModel
            .findById(report.magzineId)
            .select("title");
        } else if (report.storyId) {
          contentDetails = await storyModel
            .findById(report.storyId)
            .select("title");
        } else if (report.bookReviewId) {
          contentDetails = await bookReviewModel
            .findById(report.bookReviewId)
            .select("title");
        } else if (report.questionId) {
          contentDetails = await questionModel
            .findById(report.questionId)
            .select("title");
        }

        return {
          ...report,
          contentDetails, // Add content details (e.g., title or content)
        };
      })
    );

    res.status(200).send({
      success: true,
      message: "Reports Fetched Successfully",
      total: reportsWithContent.length,
      reports: reportsWithContent, // Send the updated reports with content details
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all reports",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  7. STORY                     |
|                               |
********************************/

export const getAllStoriesController = async (req, res) => {
  try {
    const perPage = 10;
    const page = req.params.page || 1;

    const stories = await storyModel
      .find({})
      .sort({ createdAt: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    if (!stories) {
      return res.status(404).send({
        success: false,
        message: "Stories Not Created Yet",
      });
    }
    res.status(201).send({
      success: true,
      message: "Stories Fetched Successfully",
      total: stories.length,
      stories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all stories",
      error: error.message,
    });
  }
};

export const deleteStoryController = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if the ID is missing
    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    // Mark the story as deleted
    const story = await storyModel
      .findByIdAndUpdate(
        id,
        {
          deletedByAdmin: true,
          updatedAt: Date.now(),
        },
        { new: true } // Return the updated story
      )
      .populate("author", "email");

    // Check if the story exists
    if (!story) {
      return res.status(404).send({
        success: false,
        message: "This Story Doesn't Exist",
      });
    }

    // Send notification to the author, if they have an email
    if (story.author && story.author.email) {
      try {
        await sendNotification(
          "Your story was removed by admin as a result of violations.",
          story.author.email
        );
      } catch (notificationError) {
        console.error(`Notification Error: ${notificationError.message}`);
        // Optionally, you could log the error but still return success
      }
    }

    // Send a success response
    res.status(200).send({
      success: true,
      message: "Story deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deletion of story",
      error: error.message,
    });
  }
};

export const setFlagToStoryController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Id is missing",
      });
    }

    const story = await storyModel
      .findByIdAndUpdate(
        id,
        {
          isFlaggedByAdmin: true,
          updatedAt: Date.now(),
          $inc: { flagCount: 1 },
        },
        { new: true }
      )
      .populate("author", "email");
    if (!story) {
      return res.status(404).send({
        success: false,
        message: "This Story Doesn't Exists",
      });
    }

    if (story.author.email) {
      await sendNotification(
        "Your Blog is flagged by admin. Update it or otherwise it will be removed.",
        story.author.email
      );
    }

    if (story.flagCount >= 3) {
      await storyModel.findByIdAndUpdate(id, {
        deletedByAdmin: true,
        updatedAt: new Date(),
      });

      if (story.author.email) {
        await sendNotification(
          "Your story was removed by admin as a result of continuous violation.",
          story.author.email
        );
      }
    }

    res.status(200).send({
      success: true,
      message: "Story Flagged Successfully",
      updatedBlog: story,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in setting flag to story",
      error: error.message,
    });
  }
};

export const featureStoryController = async (req, res) => {
  return featureContentController(req, res, storyModel, "Story");
};
