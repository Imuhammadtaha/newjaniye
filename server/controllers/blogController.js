import blogModel from "../models/blogModel.js";

import multer from "multer";
import slugify from "slugify";
import {
  validateRequiredFields,
  convertToObjectId,
} from "../helpers/blogHelper.js";

import { createCloudinaryStorage } from "./../middlewares/uploadPicture.js";
import userModel from "../models/userModel.js";

import commentModel from "../models/commentModel.js";
import User from "../models/userModel.js";

const blogPicStorage = createCloudinaryStorage({
  folder: "blog_pics",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({
  storage: blogPicStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only images files are allowed"), false);
    }
  },
}).array("image");

/********************************  
|                               |
|  1. CREATE BLOG               |
|                               |
********************************/

const calculateReadTime = (content) => {
  if (!content || !content.blocks) {
    console.error("Content blocks are missing or invalid");
    return 0; // Default value if content is not valid
  }

  const wordsPerMinute = 200;

  // Filter blocks that contain text (like paragraphs and headers)
  const text = content.blocks
    .filter((block) => block.type === "paragraph" || block.type === "header")
    .map((block) => block.data.text)
    .join(" ");

  const words = text.split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return minutes;
};

export const createBlogController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading your pictures",
        error: err.message,
      });
    }

    try {
      const {
        title,
        content,
        tags,
        category,
        status,
        metaDescription,
        summary,
        isFeatured,
      } = req.body;

      // Validate required fields
      const validationError = validateRequiredFields(req.body, [
        "title",
        "content",
        "tags",
        "category",
        "status",
        "metaDescription",
        "summary",
        "isFeatured",
      ]);
      if (validationError) {
        return res.status(400).send(validationError);
      }

      const blogExistsAlready = await blogModel.findOne({
        content,
        metaDescription,
      });

      if (blogExistsAlready) {
        return res.status(400).send({
          success: false,
          message: "Sorry! Blog with this content and meta description exists.",
        });
      }

      const readTime = calculateReadTime(content);

      const categoryId = convertToObjectId(category);

      const imagePaths = req.files.map((file) => file.path);

      const newBlog = new blogModel({
        title,
        slug: slugify(title),
        content,
        author: req.user._id,
        coverImageURL: imagePaths,
        tags,
        category: categoryId,
        status,
        metaDescription,
        summary,
        isFeatured,
        readTime,
      });

      await newBlog.save();
      const user = await userModel.findById(req.user._id);
      if (user) {
        user.uploadedBlogs.push(newBlog._id);
        await user.save();
      }

      res.status(201).send({
        success: true,
        message: "Blog Created Successfully",
        newBlog,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in Creating Blog",
        error: error.message,
      });
    }
  });
};

/********************************  
|                               |
|  2. EDIT BLOG                 |
|                               |
********************************/

export const editBlogController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading your picture",
        error: err.message,
      });
    }

    try {
      const { slug } = req.params;
      const userId = req.user._id;

      const {
        title,
        content,
        author,
        tags,
        category,
        status,
        metaDescription,
        summary,
        isFeatured,
      } = req.body;

      const blog = await blogModel.findOne({ slug }); // Find blog by slug
      if (!blog) {
        return res.status(404).send({
          success: false,
          message: "Blog Not Found",
        });
      }


      // Check if the user is the author of the blog
      if (blog.author.toString() !== userId.toString()) {
        return res.status(403).send({
          success: false,
          message: "You are not authorized to edit this blog",
        });
      }

      // Check for duplicate blog content, excluding the current blog
      const sameBlog = await blogModel.findOne({ content });
      if (sameBlog && sameBlog._id.toString() !== blog._id.toString()) {
        return res.status(400).send({
          success: false,
          message: "Blog with the exact same content found",
        });
      }

      // Update blog fields only if they are provided
      blog.title = title || blog.title;
      blog.slug = title ? slugify(title) : blog.slug; // Update slug if title is provided
      blog.content = content || blog.content;
      blog.author = convertToObjectId(author) || blog.author;
      blog.tags = tags || blog.tags;
      blog.category = convertToObjectId(category) || blog.category;
      blog.status = status || blog.status;
      blog.metaDescription = metaDescription || blog.metaDescription;
      blog.summary = summary || blog.summary;
      blog.isFeatured = isFeatured !== undefined ? isFeatured : blog.isFeatured;

      if (req.files && req.files.length > 0) {
        const imagePaths = req.files.map((file) => file.path);
        blog.coverImageURL = imagePaths;
      }

      await blog.save();

      res.status(200).send({
        success: true,
        message: "Blog Updated Successfully",
        updatedBlog: blog,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in Edit Blog",
        error: error.message,
      });
    }
  });
};

/********************************  
|                               |
|  3. //!DELETE BLOG            |
|                               |
********************************/

export const deleteBlogController = async (req, res) => {
  try {
    const { slug } = req.params; // Get the slug from request parameters
    const blog = await blogModel.findOne({ slug }); // Find blog by slug

    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog Not Found",
      });
    }

    // Check if the user is the author of the blog
    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).send({
        success: false,
        message: "You are not authorized to delete this blog",
      });
    }

    // Mark the blog as deleted
    await blogModel.findOneAndUpdate(
      { slug },
      { isDeleted: true }, // Assuming `isDeleted` is a boolean field
      { new: true }
    );

    res.status(200).send({
      success: true,
      message: "Blog Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deletion of blog",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  4. GET ALL BLOGS             |
|                               |
********************************/

export const getAllBlogsController = async (req, res) => {
  try {
    const userId = req.user._id;
    const perPage = 10;
    const page = req.params.page ? req.params.page : 1;
    const blogs = await blogModel
      .find({ author: userId })
      .populate("author", "name imageURL")
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    res.status(201).send({
      success: true,
      message: "Blogs fetched successfully",
      total: blogs.length,
      blogs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in retrieving blogs",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  5. GET BLOGS OF OTHERS       |
|                               |
********************************/

export const getBlogByUserController = async (req, res) => {
  try {
    const { userId } = req.params;
    const perPage = 10;
    const page = req.params.page || 1;

    const blogs = await blogModel
      .find({ author: userId })
      .populate("author", "name imageURL")

      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    if (blogs.length === 0) {
      // Correct way to check if blogs exist
      return res.status(404).send({
        success: false,
        message: "No Blogs found for this user",
      });
    }

    res.status(200).send({
      success: true,
      message: `Blogs for user ${userId} fetched successfully`,
      total: blogs.length, // Use blogs length
      blogs, // Send blogs in response, not questions
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting blogs",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  6. GET SINGLE BLOG           |
|                               |
********************************/

export const getSingleBlogController = async (req, res) => {
  try {
    const { slug } = req.params;
    const blog = await blogModel.findOne({ slug });

    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog Not Found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Blog fetched successfully",
      blog,
    });

    await blogModel.updateOne({ slug }, { $inc: { views: 1 } });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting single blog",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  7. GET BLOG BY CATEGORY      |
|                               |
********************************/

export const getBlogByCategoryController = async (req, res) => {
  try {
    const { category } = req.params;
    const perPage = 10;
    const page = req.params.page ? req.params.page : 1;

    const blogs = await blogModel
      .find({ category })
      .skip((page - 1) * perPage)
      .limit(perPage);
    if (!blogs) {
      return res.status(404).send({
        success: false,
        message: "Blog Not Found",
      });
    }
    res.status(200).send({
      success: true,
      message: "Blog By Category",
      total: blogs.length,
      blogs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting blog by category",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  8. RELATED BLOGS             |
|                               |
********************************/

export const relatedBLogsController = async (req, res) => {
  try {
    const { category } = req.params;
    const perPage = 7;
    const page = parseInt(req.params.page) || 1;
    const blogs = await blogModel
      .find({ category })
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    res.status(200).send({
      success: true,
      message: "Related Blogs Fetched",
      total: blogs.length,
      blogs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Related Blogs",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  9. LIKE / UNLIKE             |
|                               |
********************************/

export const toggleLikeController = async (req, res) => {
  try {
    const { blogId } = req.params;
    const userId = req.user._id;

    const blog = await blogModel.findById(blogId);
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    const hasLiked = blog.likes.includes(userId);

    if (hasLiked) {
      await blogModel.findByIdAndUpdate(blogId, {
        $pull: { likes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $pull: { likedBlogs: blogId },
      });

      return res.status(200).send({
        success: true,
        message: "Blog unliked successfully",
      });
    } else {
      await blogModel.findByIdAndUpdate(blogId, {
        $addToSet: { likes: userId },
      });

      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { likedBlogs: blogId },
      });

      return res.status(200).send({
        success: true,
        message: "Blog liked successfully",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error liking/unliking blog",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  9. DISLIKE / UNLIKE          |
|                               |
********************************/
export const toggleDislikeController = async (req, res) => {
  try {
    const { blogId } = req.params;
    const userId = req.user._id;

    const blog = await blogModel.findById(blogId);
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    const hasDisLiked = blog.dislikes.includes(userId);

    if (hasDisLiked) {
      await blogModel.findByIdAndUpdate(blogId, {
        $pull: { dislikes: userId },
      });
      await userModel.findByIdAndUpdate(userId, {
        $pull: { dislikedBlogs: blogId },
      });

      return res.status(200).send({
        success: true,
        message: "Disliked Removed",
      });
    } else {
      await blogModel.findByIdAndUpdate(blogId, {
        $addToSet: { dislikes: userId },
      });
      await userModel.findByIdAndUpdate(userId, {
        $addToSet: { dislikedBlogs: blogId },
      });

      return res.status(201).send({
        success: false,
        message: "Blog Disliked Successfully",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Disliking",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  10. COMMENTING               |
|                               |
********************************/

export const commentOnBlogController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { comment } = req.body;
    const { blogId } = req.params; // Ensure id is properly extracted from req.params

    if (!comment || comment.length > 10000) {
      return res.status(400).send({
        success: false,
        message: "Comment is too long or empty.",
      });
    }

    // Create new comment
    const newComment = await commentModel.create({
      user: userId,
      content: comment,
    });

    // Check if the blog exists
    const blog = await blogModel.findById(blogId);
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    // Update blog with the new comment
    const updatedBlog = await blogModel
      .findByIdAndUpdate(
        blogId,
        { $push: { comments: newComment._id } },
        { new: true }
      )
      .populate("comments");

    if (!updatedBlog) {
      return res.status(500).send({
        success: false,
        message: "Failed to update blog with comment.",
      });
    }

    await User.findByIdAndUpdate(
      userId,
      { $push: { comments: newComment._id } },
      { new: true }
    );

    res.status(200).send({
      success: true,
      message: "Comment posted successfully",
      blog: updatedBlog,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in posting your comment",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  11. GET ALL COMMENTS         |
|                               |
********************************/

export const getAllCommentsOfBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const perPage = 15;
    const page = req.params.page || 1;

    const blog = await blogModel.findById(id);

    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog Not Found",
      });
    }

    const totalComments = blog.comments.length;

    if (totalComments === 0) {
      return res.status(404).send({
        success: false,
        message: "No comments found for this blog",
      });
    }

    const comments = blog.comments
      .slice((page - 1) * perPage, page * perPage)
      .map((comment) => comment);

    res.status(200).send({
      success: true,
      message: "Comments fetched successfully",
      total: totalComments,
      page,
      perPage,
      comments,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all comments",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  12. REPLY TO COMMENT         |
|                               |
********************************/

export const replyToCommentController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { reply } = req.body;
    const { commentId } = req.params;

    if (!reply || reply.length > 10000) {
      return res.status(400).send({
        success: false,
        message: "Reply is too long or empty.",
      });
    }

    const updatedComment = await commentModel.findByIdAndUpdate(
      commentId,
      {
        $push: {
          replies: {
            user: userId,
            content: reply,
          },
        },
      },
      { new: true }
    );

    if (!updatedComment) {
      return res.status(404).send({
        success: false,
        message: "Comment not found.",
      });
    }

    // Add the reply to the user's replies list
    await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          replies: {
            commentId: commentId,
            replyText: reply,
            date: new Date(),
          },
        },
      },
      { new: true }
    );

    res.status(200).send({
      success: true,
      message: "Reply added successfully",
      comment: updatedComment,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding reply",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  13. DELETE COMMENTS          |
|                               |
********************************/
export const deleteCommentOnBlogController = async (req, res) => {
  try {
    const { blogId, commentId } = req.params;
    const userId = req.user._id;

    // Find the blog by ID
    const blog = await blogModel.findById(blogId);
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog Not Found",
      });
    }

    // Find the comment by ID
    const comment = await commentModel.findById(commentId);
    if (!comment) {
      return res.status(404).send({
        success: false,
        message: "Comment Not Found",
      });
    }

    // Check if the user deleting the comment is the owner
    if (comment.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized Access",
      });
    }

    // Remove the comment from the blog's comments array
    blog.comments = blog.comments.filter((cId) => cId.toString() !== commentId);

    // Remove the comment itself
    await commentModel.findByIdAndDelete(commentId); // Use findByIdAndDelete

    // Save the updated blog
    await blog.save();

    res.status(200).send({
      success: true,
      message: "Comment Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting comment",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  14. DELETE REPLIES           |
|                               |
********************************/

export const deleteReplyToCommentOnBlogController = async (req, res) => {
  try {
    const { replyId, blogId, commentId } = req.params;
    const userId = req.user._id;

    // Find the blog by ID
    const blog = await blogModel.findById(blogId);
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog Not Found",
      });
    }

    // Find the comment by ID
    const comment = await commentModel.findById(commentId);
    if (!comment) {
      return res.status(404).send({
        success: false,
        message: "Comment Not Found",
      });
    }

    // Find the reply in the comment's replies array
    const reply = comment.replies.id(replyId);
    if (!reply) {
      return res.status(404).send({
        success: false,
        message: "Reply Not Found",
      });
    }

    // Check if the user is the owner of the reply
    if (reply.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized Access",
      });
    }

    // Remove the reply by filtering the replies array
    comment.replies = comment.replies.filter(
      (r) => r._id.toString() !== replyId
    );

    // Save the updated comment
    await comment.save();

    res.status(200).send({
      success: true,
      message: "Reply Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting your reply",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  15. UPVOTE                   |
|                               |
********************************/
export const upVoteBlogController = async (req, res) => {
  try {
    const { blogId } = req.params;
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to upvote the blog",
      });
    }

    if (!blogId) {
      return res.status(400).send({
        success: false,
        message: "Blog ID is missing",
      });
    }

    const blog = await blogModel.findById(blogId);

    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    if (blog.upVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already upvoted this blog",
      });
    }

    blog.upVotes += 1;
    blog.upVotedBy.push(userId);

    // Save the updated blog
    await blog.save();

    res.status(201).send({
      success: true,
      message: "Upvoted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in upvoting blog",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  16. DOWNVOTE                 |
|                               |
********************************/

export const downVoteBlogController = async (req, res) => {
  try {
    const { blogId } = req.params;
    const userId = req.user._id;
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "You must sign in to downVote the blog",
      });
    }

    if (!blogId) {
      return res.status(400).send({
        success: false,
        message: "Blog ID is missing",
      });
    }
    const blog = await blogModel.findById(blogId);

    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    if (blog.downVotedBy.includes(userId)) {
      return res.status(400).send({
        success: false,
        message: "You have already downvoted",
      });
    }
    blog.downVotes += 1;
    blog.downVotedBy.push(userId);

    await blog.save();

    res.status(201).send({
      success: true,
      message: "downVoted Sucessfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in downVoting Blog",
      error: error.message,
    });
  }
};
