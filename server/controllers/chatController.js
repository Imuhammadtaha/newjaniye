import Chat from "../models/chatModel.js";
import User from "../models/userModel.js";
import Message from "../models/messageModel.js";

// Create or Join a Chat Room
export const createOrJoinChatRoom = async (req, res) => {
  const { participants, isGroupChat, groupName, groupPicture } = req.body;
  const userId = req.user._id;
  if (!userId) {
    return res.status(400).send({
      success: false,
      message: "Signin first",
    });
  }

  if (
    !participants ||
    !Array.isArray(participants) ||
    participants.length === 0
  ) {
    return res.status(400).send({
      success: false,
      error: "Participants are required.",
    });
  }

  try {
    const users = await User.find({ _id: { $in: participants } });
    if (users.length !== participants.length) {
      return res.status(404).send({
        success: false,
        error: "One or more participants are invalid.",
      });
    }

    let chatRoom;

    if (!isGroupChat) {
      chatRoom = await Chat.findOne({
        participants: { $all: participants, $size: participants.length },
        isGroupChat: false,
      });
    }

    if (!chatRoom) {
      chatRoom = new Chat({
        participants,
        isGroupChat,
        groupName: isGroupChat ? groupName : null,
        groupPicture: isGroupChat ? groupPicture : null,
      });
      await chatRoom.save();
    }

    return res.status(200).send({
      success: true,
      message: "Chat Room Created",
      chatRoom,
    });
  } catch (error) {
    return res.status(500).send({
      success: false,
      error: error.message,
    });
  }
};

// Send a Message
export const sendMessage = async (req, res) => {
  const { chatRoomId, senderId, text } = req.body;

  try {
    const sender = await User.findById(senderId);
    if (!sender) {
      return res.status(404).send({
        success: false,
        error: "Sender not found.",
      });
    }

    const chatRoom = await Chat.findById(chatRoomId);

    if (!chatRoom) {
      return res.status(404).send({
        success: false,
        error: "Chat room not found.",
      });
    }

    const newMessage = new Message({
      sender: senderId,
      text,
      chatRoom: chatRoomId,
    });
    const savedMessage = await newMessage.save();

    chatRoom.messages.push(savedMessage._id);
    await chatRoom.save();

    // Broadcast the message to the specific chat room
    io.to(chatRoomId).emit("receiveMessage", savedMessage);

    return res.status(201).send({
      success: true,
      message: "Message saved",
      savedMessage,
    });
  } catch (error) {
    return res.status(500).send({
      success: false,
      error: error.message,
    });
  }
};

// Get Chat Room by ID
export const getChatRoomById = async (req, res) => {
  const { chatRoomId } = req.params;

  try {
    const chatRoom = await Chat.findById(chatRoomId)
      .populate("participants", "name email profilePicURL")
      .populate({
        path: "messages",
        populate: { path: "sender", select: "name email profilePicURL" },
      });

    if (!chatRoom) {
      return res
        .status(404)
        .send({ success: false, error: "Chat room not found." });
    }

    return res.status(200).send({ success: true, chatRoom });
  } catch (error) {
    return res.status(500).send({ success: false, error: error.message });
  }
};

export const getAllChatRoomsForUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const chatRooms = await Chat.find({ participants: userId })
      .populate("participants", "name email profilePicURL")
      .populate("messages");

    return res.status(200).send({ success: true, chatRooms });
  } catch (error) {
    return res.status(500).send({ success: false, error: error.message });
  }
};

// Delete Chat Room
export const deleteChatRoom = async (req, res) => {
  const { chatRoomId } = req.params;

  try {
    const chatRoom = await Chat.findById(chatRoomId);

    if (!chatRoom) {
      return res
        .status(404)
        .send({ success: false, error: "Chat room not found." });
    }

    await Chat.findByIdAndDelete(chatRoomId);

    return res
      .status(200)
      .send({ success: true, message: "Chat room deleted successfully." });
  } catch (error) {
    return res.status(500).send({ success: false, error: error.message });
  }
};
