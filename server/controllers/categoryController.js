import categoryModel from "../models/categoryModel.js";
import { categoryPictureStorage } from "../middlewares/uploadCategoryPicture.js";
import multer from "multer";

import slugify from "slugify";

//INTEGERATING ENGINE
const upload = multer({
  storage: categoryPictureStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only images files are allowed"), false);
    }
  },
}).single("image");

/*-----------------
CREATION OF CATEGORY
---------------*/

export const createCategoryController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading your picture",
        error: err.message,
      });
    }
    try {
      const { title } = req.body;
      if (!title) {
        return res.status(206).send({
          success: false,
          message: "Category name is mandatory",
        });
      }
      const existingCategory = await categoryModel.findOne({ title });
      if (existingCategory) {
        return res.status(300).send({
          success: false,
          message: "This category already exists!",
        });
      }
      const newCategory = new categoryModel({
        title,
        imageURL: req.file.path,
        slug: slugify(title),
      });
      await newCategory.save();
      res.status(201).send({
        success: true,
        message: "Category Created Successfully",
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in creating category",
        error: error.message,
      });
    }
  });
};

/*-----------------
UPGRADATION OF CATEGORY
---------------*/

export const updateCategoryController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(500).send({
        success: false,
        message: "Error in uploading the picture",
        error: err.message,
      });
    }
    try {
      const { title } = req.body;
      const { id } = req.params;

      const category = await categoryModel.findById(id);
      if (!category) {
        return res.status(404).send({
          success: false,
          message: "No Category Found",
        });
      }

      // Check if another category with the same title exists
      const alreadyExist = await categoryModel.findOne({
        title,
        _id: { $ne: id },
      });
      if (alreadyExist) {
        return res.status(409).send({
          success: false,
          message: "This Category Already Exists",
        });
      }

      // Handle image and update logic
      const imagePath = req.file ? req.file.path : category.imageURL;
      const updatedName = title ? title : category.title;

      const updatedCategory = await categoryModel.findByIdAndUpdate(
        id,
        {
          title: updatedName,
          imageURL: imagePath,
          slug: slugify(updatedName, { lower: true, strict: true }),
        },
        { new: true }
      );
      res.status(200).send({
        success: true,
        message: "Category Updated Successfully",
        updatedCategory,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in updating category",
        error: error.message,
      });
    }
  });
};

/*-----------------
// !DELETION OF CATEGORY
---------------*/

export const deleteCategoryController = async (req, res) => {
  try {
    await categoryModel.findByIdAndDelete(req.params.id);
    res.status(200).send({
      success: true,
      message: "Category Deleted Successfully",
    });
  } catch (error) {
    console.log(`Error is ${error}`);
    return res.status(500).send({
      success: false,
      message: "Deletion of category failed",
      error,
    });
  }
};

//RETRIEVAL

export const getAllCategoriesController = async (req, res) => {
  try {
    const perPage = 10;
    const page = req.params.page ? req.params.page : 1;
    const categories = await categoryModel
      .find({})
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);
    res.status(201).send({
      success: true,
      message: "Categories fetched successfully",
      total: categories.length,
      categories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in retrieval of Categories",
      error: error.message,
    });
  }
};
