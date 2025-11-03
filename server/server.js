import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import cors from "cors";
import connectDB from "./config/db.js";
// import os from "os"; //c
// import cluster from "cluster"; //c
import passport from "passport";
import authRoutes from "./routes/authRoutes.js";
import categoyrRoutes from "./routes/categoryRoutes.js";
import googleRoutes from "./routes/googleRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import bookReviewRoutes from "./routes/bookReviewRoutes.js";
import magzineRoutes from "./routes/magzineRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import mainContentRoutes from "./routes/mainContentRoutes.js";
import session from "express-session";

import { Server } from "socket.io"; // Import socket.io
import http from "http";

// Database connection
connectDB();
dotenv.config();

// const numCPUs = os.cpus().length; //c

// if (cluster.isPrimary) {
// console.log(`Master process is running with PID ${process.pid}`);

// Fork Workers
// for (let i = 0; i < numCPUs; i++) {
// cluster.fork();

// }

// Listen for dying workers and restart them
// cluster.on("exit", (worker, code, signal) => {
// console.log(`Worker ${worker.process.pid} died`);
// cluster.fork();
// });
// } else {
const app = express();

// Create an HTTP server and pass the express app to it
const server = http.createServer(app);

// Initialize socket.io with the server
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Set up WebSocket connection
io.on("connection", (socket) => {
  console.log("New client connected");

  socket.on("joinRoom", (chatRoomId) => {
    socket.join(chatRoomId);
  });

  socket.on("sendMessage", (message) => {
    io.to(message.chatRoomId).emit("receiveMessage", message);
  });
});

app.use(
  session({
    secret: process.env.JWT_SECRET, // Use your own secret
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// AUTHENTICATION
app.use("/api/v1/auth", authRoutes);
app.use(googleRoutes);
app.use("/api/v1/category", categoyrRoutes);
app.use("/api/v1/blog", blogRoutes);
app.use("/api/v1/book", bookReviewRoutes);
app.use("/api/v1/magzine", magzineRoutes);
app.use("/api/v1/post", postRoutes);
app.use("/api/v1/question", questionRoutes);
app.use("/api/v1/report", reportRoutes);
app.use("/api/v1/story", storyRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/search", searchRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/v1/content", mainContentRoutes);

// Basic route
app.get("/", (req, res) => {
  res.send({
    success: true,
    message: "Hello Go On",
  });
});

// Start the server with the HTTP server object
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
// }
