import mongoose from "mongoose";

const storySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  imageURL: {
    type: String,
    default: null,
  },
  slug: {
    type: String,
    required: true,
    unique: true,

    trim: true,
  },
  summary: {
    type: String,
    maxlength: 300,
    required: true,
  },
  content: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  views: {
    type: Number,
    default: 0, // View count
  },
  isFeatured: {
    type: Boolean,
    default: false, // Featured flag
  },
  deletedByAdmin: {
    type: Boolean,
    default: false,
  },
  updatedAt: {
    type: Date,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  publishAt: {
    type: Date,
    default: Date.now,
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  dislikes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  comments: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
    },
  ],
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true,
  },
  readTime: {
    type: Number,
  },
  upVotes: {
    type: Number,
    default: 0,
  },
  upVotedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  downVotes: {
    type: Number,
    default: 0,
  },
  downVotedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  isFlaggedByAdmin: {
    type: Boolean,
  },
  flagCount: {
    type: Number,
  },
  featuredFrom: { type: Date },
  featuredTill: { type: Date },
});

export default mongoose.model("Story", storySchema);
