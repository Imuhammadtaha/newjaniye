import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  message: {
    type: String,
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
  },
  blogId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Blog",
  },
  commentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Comment",
  },
  magzineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Magazine",
  },

  storyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Story",
  },
  bookReviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Book",
  },

  reportStatus: {
    type: String,
    enum: ["pending", "reviewed", "resolved"],
    default: "pending",
  },
  reason: String,
  date: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Report", reportSchema);
