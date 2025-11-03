import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    max: 500,
  },
  imageURL: [
    {
      type: String,
    },
  ],
  shortVideoURL: [
    {
      type: String,
    },
  ],
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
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
});

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Question content is required"],
      trim: true,
      minlength: 10, // Set a minimum length
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    answers: [answerSchema], // Embedding answers
    views: {
      type: Number,
      default: 0,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        unique: true,
      },
    ],
    dislikes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        unique: true,
      },
    ],
    tags: [
      {
        type: String,
        trim: true,
        maxlength: 30,
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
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
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);
