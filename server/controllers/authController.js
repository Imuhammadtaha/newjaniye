import userModel from "../models/userModel.js";
import JWT from "jsonwebtoken";
import { hashPassword, comparePassword } from "../helpers/authHelper.js";
import { profilePictureStorage } from "../middlewares/uploadProfilePicture.js";
import multer from "multer";
import { sendOTP } from "../middlewares/sendOTP.js";

import OTP from "../models/otpModel.js";

const upload = multer({
  storage: profilePictureStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
}).single("image");

/********************************  
|                               |
|  1. Sign UP                   |
|                               |
********************************/

export const signUpController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading your profile picture",
        error: err.message,
      });
    }
    try {
      const { name, email, password, phone, address } = req.body;
      switch (true) {
        case !name:
          return res
            .status(206)
            .send({ success: false, message: "Name is required" });
        case !email:
          return res
            .status(206)
            .send({ success: false, message: "Email is required" });
        case !password:
          return res
            .status(206)
            .send({ success: false, message: "Password is required" });
        case !phone:
          return res
            .status(206)
            .send({ success: false, message: "Phone is required" });
        case !address:
          return res
            .status(206)
            .send({ success: false, message: "Address is required" });
      }
      const userExistAlready = await userModel.findOne({ email });
      if (userExistAlready) {
        return res.status(403).send({
          success: false,
          message: "User with this email already exists",
        });
      }
      const hashedPassword = await hashPassword(password);
      const newUser = new userModel({
        name,
        email,
        password: hashedPassword,
        phone,
        address,
        imageURL: req.file.path,
        role: "Authenticated-User",
      });
      await newUser.save();
      res.status(200).send({
        success: true,
        message: "User Registered Successfully",
        newUser,
      });
    } catch (error) {
      console.log(error);
      return res.status(400).send({
        success: false,
        message: "Error in your registration",
        error: error.message,
      });
    }
  });
};

/********************************  
|                               |
|  1. LOGIN                     |
|                               |
********************************/

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(206).send({
        success: false,
        message: "Email or password is missing",
      });
    }
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(401).send({
        success: false,
        message: "Email is not registered. Please SignUp",
      });
    }
    const match = await comparePassword(password, user.password);
    if (!match) {
      return res.status(401).send({
        success: false,
        message: "Password is incorrect!",
      });
    }
    const token = JWT.sign({ _id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.status(200).send({
      success: true,
      message: "Login Successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        imageURL: user.imageURL,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error in Login Controller",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|  1. UPDATE                    |
|                               |
********************************/

export const updateProfileController = async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in updating your profile picture",
        error: err.message,
      });
    }

    try {
      // Find the user based on the authenticated user's ID
      const registeredUser = await userModel.findById(req.user._id);
      if (!registeredUser) {
        return res.status(401).send({
          success: false,
          message: "This user doesn't exist",
        });
      }

      const { name, email, password, phone, address } = req.body;

      // Hash the new password if provided
      const hashedPassword = password
        ? await hashPassword(password)
        : undefined;

      // Prepare the update object
      const updateData = {
        name: name || registeredUser.name,
        email: email || registeredUser.email,
        phone: phone || registeredUser.phone,
        address: address || registeredUser.address,
        password: hashedPassword || registeredUser.password,
      };

      // Update profile picture if a new one is provided
      if (req.file && req.file.path) {
        updateData.profilePicture = req.file.path;
      }

      // Update the user profile
      const updatedUser = await userModel.findByIdAndUpdate(
        req.user._id,
        updateData,
        { new: true }
      );

      res.status(200).send({
        success: true,
        message: "Profile Updated Successfully",
        updatedUser,
      });
    } catch (error) {
      console.log(error);
      return res.status(400).send({
        success: false,
        message: "Error in updating your profile",
        error: error.message,
      });
    }
  });
};

/********************************  
|                               |
|  1. FORGOT                    |
|                               |
********************************/

export const sendOtpController = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).send({
        success: false,
        message: "Email is required.",
      });
    }

    // Check if email exists in the database
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Email is not registered.",
      });
    }

    // Generate and send OTP
    const generatedOTP = await sendOTP(email);

    // Store OTP in MongoDB with expiration time
    const result = await OTP.findOneAndUpdate(
      { email }, // Filter by email
      { otp: generatedOTP, expiresAt: new Date(Date.now() + 60000) }, // Update OTP and expiration
      { upsert: true, new: true } // Create if not exists and return the updated document
    );

    console.log("OTP Document:", result); // Log the result to verify

    return res.status(200).send({
      success: true,
      message: "OTP sent successfully to your email.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      success: false,
      message: "Error in sending OTP",
      error: error.message,
    });
  }
};

export const verifyAccountController = async (req, res) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).send({
        success: false,
        message: "OTP is required.",
      });
    }

    // Retrieve OTP from MongoDB without needing email
    const storedOTP = await OTP.findOne({ otp });

    if (!storedOTP || new Date() > storedOTP.expiresAt) {
      return res.status(400).send({
        success: false,
        message: "Invalid OTP or OTP expired. Please request a new one.",
      });
    }

    console.log("OTP verified. Now you can reset your password.");

    // Delete OTP after successful verification
    await OTP.deleteOne({ otp });

    return res.status(200).send({
      success: true,
      message: "OTP verified. Now you can reset your password.",
      email: storedOTP.email, // Pass the email back for further steps
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      success: false,
      message: "Error in verifying OTP",
      error: error.message,
    });
  }
};

export const resetPasswordController = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).send({
        success: false,
        message: "Email and new password are required",
      });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "User not found",
      });
    }

    // Hash the new password
    const hashedPassword = await hashPassword(newPassword);

    // Update user password in the database
    await userModel.findByIdAndUpdate(user._id, { password: hashedPassword });

    return res.status(200).send({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      success: false,
      message: "Error in resetting your password",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|   //!. DELETE ACCOUNT         |
|                               |
********************************/

export const deleteAccountController = async (req, res) => {
  try {
    const userId = req.user._id;

    // Check if the user exists
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "This account doesn't exist",
      });
    }

    // Soft delete the user by setting the deletedAt field
    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      { deletedAt: new Date() }, // Set the current timestamp
      { new: true } // Return the updated document
    );

    // Check if the update was successful
    if (!updatedUser) {
      return res.status(500).send({
        success: false,
        message: "Error in deleting your account",
      });
    }

    res.status(200).send({
      success: true,
      message: "Your account has been marked as deleted",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting your account",
      error: error.message,
    });
  }
};

/********************************  
|                               |
|   //*. FOLLOW USER            |
|                               |
********************************/

export const followUser = async (req, res) => {
  try {
    const { userIdToFollow } = req.params;
    const currentUserId = req.user._id;

    if (currentUserId === userIdToFollow) {
      return res.status(400).send({ message: "You cannot follow yourself." });
    }

    // Update current user following list
    await userModel.findByIdAndUpdate(currentUserId, {
      $addToSet: { following: userIdToFollow },
    });

    await userModel.findByIdAndUpdate(userIdToFollow, {
      $addToSet: { followers: currentUserId },
    });

    res
      .status(200)
      .send({ success: true, message: "User followed successfully." });
  } catch (error) {
    res.status(500).send({ success: false, message: error.message });
  }
};

/********************************  
|                               |
|   //*. UNFOLLOW USER          |
|                               |
********************************/

export const unfollowUser = async (req, res) => {
  try {
    const { userIdToUnfollow } = req.params;
    const currentUserId = req.user._id;

    await userModel.findByIdAndUpdate(currentUserId, {
      $pull: { following: userIdToUnfollow },
    });

    await userModel.findByIdAndUpdate(userIdToUnfollow, {
      $pull: { followers: currentUserId },
    });

    res
      .status(200)
      .send({ success: true, message: "User unfollowed successfully." });
  } catch (error) {
    res.status(500).send({ success: false, message: error.message });
  }
};

export const pushCategoriesController = async (req, res) => {
  try {
    const { categories } = req.body;
    const userId = req.user._id;

    if (!userId) {
      return res.status(500).send({
        success: false,
        message: "User Not Signed",
      });
    }

    const isUser = await userModel.findById(userId);
    if (!isUser) {
      return res.status(404).send({
        success: false,
        message: "User not found",
      });
    }

    if (!categories || !Array.isArray(categories)) {
      return res.status(400).send({
        success: false,
        message: "Categories must be an array and are mandatory",
      });
    }

    isUser.prefferdCategories.push(...categories);

    await isUser.save();

    res.status(200).send({
      success: true,
      message: "Categories Added Successfully",
      categories: isUser.prefferdCategories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding your categories",
      error: error.message,
    });
  }
};

export const getUserCommentsAndReplies = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await userModel
      .findById(userId)
      .populate({
        path: "comments",
        populate: {
          path: "user",
          select: "name imageURL",
        },
      })
      .populate({
        path: "replies.commentId",
        populate: {
          path: "user",
          select: "name imageURL",
        },
      });

    if (!user) {
      return res.status(404).send({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).send({
      success: true,
      comments: user.comments,
      replies: user.replies,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error fetching user comments and replies.",
      error: error.message,
    });
  }
};
