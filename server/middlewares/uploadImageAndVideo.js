import multer from "multer";
import { v2 as cloudinary } from "";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Cloudinary storage configuration for posts
const cloudinaryStorage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    let resourceType = "auto";
    let format;

    if (file.mimetype.startsWith("video/")) {
      resourceType = "video";
      format = "mp4";
    } else if (file.mimetype.startsWith("image/")) {
      resourceType = "image";
      format = "png";
    }

    return {
      folder: "post_uploads",
      resource_type: resourceType,
      format: format, // Use the correct format
      public_id: `${Date.now()}_${file.originalname.replace(
        /[^a-zA-Z0-9.\-_]/g,
        "_"
      )}`,
    };
  },
});

const upload = multer({
  storage: cloudinaryStorage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB limit
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.startsWith("video/") ||
      file.mimetype.startsWith("image/")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image and video files are allowed"));
    }
  },
}).fields([
  { name: "image", maxCount: 10 }, // Adjust maxCount as needed
  { name: "video", maxCount: 2 },
]);

export { upload };
