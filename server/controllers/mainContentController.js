import bookReviewModel from "../models/bookReviewModel.js";
import magazineModel from "../models/magzineModel.js";
import questionModel from "../models/questionModel.js";
import storyModel from "../models/storyModel.js";
import blogModel from "../models/blogModel.js";
import User from "../models/userModel.js";
import JWT from "jsonwebtoken";

const createCategoryQuery = (categories) => {
  return {
    $or: categories.map((category) => ({
      category: category,
    })),
  };
};

export const mainContentController = async (req, res) => {
  try {
    let categories = [];
    let userId;

    const authHeader = req.headers.authorization;

    if (authHeader) {
      try {
        const token = authHeader.split(" ")[1]; // Assuming "Bearer <token>"
        const decoded = JWT.verify(token, process.env.JWT_SECRET);

        // Fetch user based on the decoded token
        const userExists = await User.findById(decoded._id);

        if (userExists) {
          userId = decoded._id;
          categories = userExists.prefferdCategories;
        }
      } catch (error) {
        return res.status(401).send({
          success: false,
          message: "Invalid token. Please sign in again.",
        });
      }
    }

    if (!categories.length) {
      categories = ["66edcb634bea87ca72769eb4"];
    }

    // Create the query for the categories
    const categoryQuery = createCategoryQuery(categories);

    // Fetch data for all the models
    const blogs = await blogModel
      .find(categoryQuery)
      .populate("author", "name imageURL")
      .sort({ promoted: -1, upvotes: -1 })
      .limit(10);
    const questions = await questionModel
      .find(categoryQuery)
      .populate("user", "name imageURL")
      .sort({ promoted: -1, upvotes: -1 })
      .limit(5);
    const stories = await storyModel
      .find(categoryQuery)
      .populate("author", "name imageURL")
      .sort({ promoted: -1, upvotes: -1 })
      .limit(5);
    const bookReviews = await bookReviewModel
      .find(categoryQuery)
      .populate("author", "name imageURL")
      .sort({ promoted: -1, upvotes: -1 })
      .limit(5);
    const magazines = await magazineModel
      .find(categoryQuery)
      .populate("author", "name imageURL")
      .sort({ promoted: -1, upvotes: -1 })
      .limit(5);

    // Return the combined results
    res.status(200).json({
      success: true,
      message: "Feed fetched successfully",
      total:
        blogs.length +
        questions.length +
        stories.length +
        bookReviews.length +
        magazines.length,
      results: {
        blogs,
        questions,
        stories,
        bookReviews,
        magazines,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching feed",
      error: error.message,
    });
  }
};
