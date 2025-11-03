import { CloudinaryStorage } from "multer-storage-cloudinary";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Creates a Cloudinary storage configuration.
 * @param {Object} options - The options for configuring the storage.
 * @param {string} options.folder - The folder name in Cloudinary.
 * @param {string} options.resourceType - The type of resource (e.g., 'image', 'video').
 * @param {function} options.format - Function to determine the format of the uploaded file.
 * @param {function} options.publicId - Function to determine the public ID of the uploaded file.
 * @returns {CloudinaryStorage} The configured Cloudinary storage.
 */
const createCloudinaryStorage = ({
  folder = "default_folder",
  resourceType = "image",
  format = async () => "png",
  publicId,
}) => {
  return new CloudinaryStorage({
    cloudinary,
    params: {
      folder,
      resource_type: resourceType,
      format,
      public_id:
        publicId || ((req, file) => `${Date.now()}_${file.originalname}`),
    },
  });
};

export { createCloudinaryStorage };
