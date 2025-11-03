import bookReviewModel from "../models/bookReviewModel.js";
import magazineModel from "../models/magzineModel.js";
import postModel from "../models/postModel.js";
import questionModel from "../models/questionModel.js";
import storyModel from "../models/storyModel.js";
import blogModel from "../models/blogModel.js";

/********************************  
|                               |
|  1. FETCH ALL TITLE           |
|                               |
********************************/


export const autoCompleteTitlesController = async (req, res) => {
  try {
    const { keyword } = req.query;
    if (!keyword) {
      return res.status(400).send({
        success: false,
        message: "Keyword is required",
      });
    }

    const regex = new RegExp(keyword, "i"); // Case-insensitive search

    // Fetch titles using both exact match and regex
    const [
      blogTitles,
      postTitles,
      questionTitles,
      storyTitles,
      bookReviewTitles, // Change to use 'bookName' instead of 'title'
      magazineTitles,
    ] = await Promise.all([
      blogModel.distinct("title", { title: regex }),
      postModel.distinct("title", { title: regex }),
      questionModel.distinct("title", { title: regex }),
      storyModel.distinct("title", { title: regex }),
      bookReviewModel.distinct("bookName", { bookName: regex }), // Query on 'bookName'
      magazineModel.distinct("title", { title: regex }),
    ]);

    // Combine all titles into a single array
    const allTitles = [
      ...blogTitles,
      ...postTitles,
      ...questionTitles,
      ...storyTitles,
      ...bookReviewTitles, // Make sure book names are included
      ...magazineTitles,
    ].filter((title) => title && typeof title === "string"); // Filter out undefined, null, or non-string titles

    // Exact match titles first
    const exactMatchTitles = allTitles.filter(
      (title) => title.toLowerCase() === keyword.toLowerCase()
    );

    // Partial match titles excluding exact matches
    const partialMatchTitles = allTitles.filter(
      (title) => title.toLowerCase() !== keyword.toLowerCase()
    );

    // Combine exact matches and partial matches, remove duplicates and limit to 10
    const uniqueTitles = [
      ...new Set([...exactMatchTitles, ...partialMatchTitles]),
    ].slice(0, 10);

    res.status(200).send({
      success: true,
      message: "Titles fetched successfully",
      titles: uniqueTitles,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching titles",
      error: error.message,
    });
  }
};
