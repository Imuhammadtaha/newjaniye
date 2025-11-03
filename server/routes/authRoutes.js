import express from "express";
import {
  deleteAccountController,
  followUser,
  getUserCommentsAndReplies,
  loginController,
  pushCategoriesController,
  resetPasswordController,
  sendOtpController,
  signUpController,
  unfollowUser,
  updateProfileController,
  verifyAccountController,
} from "../controllers/authController.js";
import { requireSignin, isAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/signup", signUpController);

router.post("/login", loginController);

router.put("/update-profile", requireSignin, updateProfileController);

router.post("/forgot-password/send-otp", sendOtpController);

router.post("/forgot-password/verify-otp", verifyAccountController);

router.post("/forgot-password/reset", resetPasswordController);

router.put("/delete-account", requireSignin, deleteAccountController);

router.post("/follow/:userIdToFollow", requireSignin, followUser);

router.put("/unfollow/:userIdToUnfollow", requireSignin, unfollowUser);

router.post("/add-categories", requireSignin, pushCategoriesController);

router.get("/all-comments", requireSignin, getUserCommentsAndReplies);

//protected user auth route
router.get("/user-auth", requireSignin, (req, res) => {
  res.status(200).send({ ok: true });
});

//protected admin auth route
router.get("/admin-auth", requireSignin, isAdmin, (req, res) => {
  res.status(200).send({ ok: true });
});

export default router;
