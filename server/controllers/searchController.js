import bookReviewModel from "../models/bookReviewModel.js";
import magazineModel from "../models/magzineModel.js";
import postModel from "../models/postModel.js";
import questionModel from "../models/questionModel.js";
import storyModel from "../models/storyModel.js";
import blogModel from "../models/blogModel.js";




const sanitizeString = (str) => {
  return str.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
};

export const searchController = async (req, res) => {
  try {
    const { keyword } = req.params;
    keyword = sanitizeString(keyword);

    const regex = new RegExp(keyword, "i");

    const blogs = await blogModel
      .find({
        $or: [{ title: regex }, { content: regex }, { tags: regex }],
      })
      .limit(5);

    const posts = await postModel
      .find({
        $or: [{ content: regex }, { tags: regex }],
      })
      .limit(5);

    const questions = await questionModel
      .find({
        $or: [{ question: regex }, { tags: regex }],
      })
      .limit(5);

    const stories = await storyModel
      .find({
        $or: [
          { title: regex }, // Search in story title
          { content: regex }, // Search in content
          { tags: regex }, // Partial match in tags
        ],
      })
      .limit(5);

    const bookReviews = await bookReviewModel
      .find({
        $or: [
          { bookName: regex }, // Exact or partial match in book name
          { content: regex }, // Search in review content
          { tags: regex }, // Partial match in tags
        ],
      })
      .limit(5);

    const magazines = await magazineModel
      .find({
        $or: [
          { title: regex }, // Search in magazine title
          { content: regex }, // Search in content
          { tags: regex }, // Partial match in tags
        ],
      })
      .limit(5);

    // Combine and return the results
    res.status(200).json({
      success: true,
      message: "Search results fetched successfully",
      total:
        blogs.length +
        posts.length +
        questions.length +
        stories.length +
        bookReviews.length +
        magazines.length,
      results: {
        blogs,
        posts,
        questions,
        stories,
        bookReviews,
        magazines,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error occurred during search",
      error: error.message,
    });
  }
};

//! REGEX INJECTION SOLUTION

// const sanitizeString = (str) => {
//   return str.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
// };

// const sanitizedKeyword = sanitizeString(keyword);

//! FRONTEND SOLUTION

// const fetchTitles = async (keyword) => {
//   try {
//     const response = await fetch(
//       `/api/autocomplete?keyword=${encodeURIComponent(keyword)}`
//     );
//     const data = await response.json();

//     if (data.success) {
//       return data.titles;
//     } else {
//       console.error(data.message);
//       return [];
//     }
//   } catch (error) {
//     console.error("Error fetching titles:", error);
//     return [];
//   }
// };

// document
//   .querySelector("#searchInput")
//   .addEventListener("input", async (event) => {
//     const keyword = event.target.value;
//     const titles = await fetchTitles(keyword);
//   });
