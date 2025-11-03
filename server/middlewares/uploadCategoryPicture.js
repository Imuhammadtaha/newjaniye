import { CloudinaryStorage } from "multer-storage-cloudinary";

import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const categoryPictureStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "category_pics",
    resource_type: "image",
    format: async () => "png",
    public_id: (req, file) => `${Date.now()}_${file.originalname}`,
  },
});

export { categoryPictureStorage };
