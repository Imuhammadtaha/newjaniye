import express from "express";
import {
  createOrJoinChatRoom,
  sendMessage,
  getChatRoomById,
  getAllChatRoomsForUser,
  deleteChatRoom,
} from "../controllers/chatController.js";
import { requireSignin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create-chat", requireSignin, createOrJoinChatRoom);

router.post("/message", requireSignin, sendMessage);

router.get("/chat/:chatRoomId", requireSignin, getChatRoomById);

router.get("/user/:userId", requireSignin, getAllChatRoomsForUser);

router.delete("/delete-chat/:chatRoomId", requireSignin, deleteChatRoom);

export default router;
