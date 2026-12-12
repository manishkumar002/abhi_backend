const { validationResult } = require("express-validator");
const ErrorHandler = require("../utils/errorHandler");
const Product = require("../models/product");
const mongoose = require("mongoose");
const {
  getAllProducts,
  getProductById,
  getProductBySlug,
} = require("../models/product");
const {
  parseProductBody,
  mapUploadedFiles,
} = require("../utils/parseProductBody");

const buildProductPayload = (parsed, files = []) => {
  const images = files.map((file) => `/uploads/products/${file.filename}`);

  return {
    name: parsed.name,
    slug: parsed.slug,
    description: parsed.description || "",
    price: parsed.price,
    priceUnit: parsed.priceUnit || "Piece",
    category: parsed.category,
    specs: parsed.specs || [],
    technicalDetails: parsed.technicalDetails || "",
    minOrderQuantity: parsed.minOrderQuantity || 1,
    // MULTIPLE IMAGES
    images,
    isActive: parsed.isActive !== undefined ? parsed.isActive : true,
    isFeatured: parsed.isFeatured !== undefined ? parsed.isFeatured : false,
  };
};
exports.getProducts = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured === "true") filter.isFeatured = true;
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }
    const products = await getAllProducts(filter);
    return res.status(200).json({
      status: "success",
      count: products.length,
      data: products,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.getAllProductsAdmin = async (req, res, next) => {
  try {
    const products = await getAllProducts({});
    return res.status(200).json({
      status: "success",
      count: products.length,
      data: products,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.getProductDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    let product = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await getProductById(id);
    }

    if (!product) {
      product = await getProductBySlug(id);
    }

    if (!product || !product.isActive) {
      return next(new ErrorHandler("Product not found", 404));
    }

    return res.status(200).json({ status: "success", data: product });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorObj = {};
      errors.array().forEach((err) => {
        if (!errorObj[err.path]) errorObj[err.path] = err.msg;
      });
      return res.status(422).json({ status: "error", errors: errorObj });
    }

    const parsed = parseProductBody(req.body);
    if (
      !parsed.name ||
      !parsed.slug ||
      !parsed.category ||
      Number.isNaN(parsed.price)
    ) {
      return next(
        new ErrorHandler("Name, slug, category and price are required", 400),
      );
    }

    const existing = await getProductBySlug(parsed.slug);
    if (existing) {
      return next(new ErrorHandler("Product slug already exists", 400));
    }

    const payload = buildProductPayload(parsed, req.files);
    const product = await Product.create(payload);
    const data = await getProductById(product._id);
    return res.status(201).json({
      status: "success",
      message: "Product created successfully",
      data,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorObj = {};
      errors.array().forEach((err) => {
        if (!errorObj[err.path]) errorObj[err.path] = err.msg;
      });
      return res.status(422).json({ status: "error", errors: errorObj });
    }

    const { id } = req.params;
    const product = await getProductById(id);
    if (!product) {
      return next(new ErrorHandler("Product not found", 404));
    }

    const parsed = parseProductBody({
      ...req.body,
      existingImages: req.body.existingImages || product.images || [],
      existingBrochure:
        req.body.removeBrochure === "true" ? "" : product.brochure,
    });

    if (parsed.slug && parsed.slug !== product.slug) {
      const existing = await getProductBySlug(parsed.slug);
      if (existing && existing._id.toString() !== id) {
        return next(new ErrorHandler("Product slug already exists", 400));
      }
    }

    const payload = buildProductPayload(
      {
        ...parsed,
        name: parsed.name || product.name,
        slug: parsed.slug || product.slug,
        description: parsed.description ?? product.description,
        technicalDetails: parsed.technicalDetails ?? product.technicalDetails,
        price: Number.isNaN(parsed.price) ? product.price : parsed.price,
        priceUnit: parsed.priceUnit || product.priceUnit,
        category: parsed.category || product.category,
        minOrderQuantity: parsed.minOrderQuantity || product.minOrderQuantity,
        specs: parsed.specs?.length ? parsed.specs : product.specs,
        isActive:
          req.body.isActive !== undefined ? parsed.isActive : product.isActive,
        isFeatured:
          req.body.isFeatured !== undefined
            ? parsed.isFeatured
            : product.isFeatured,
        existingBrochure:
          req.body.removeBrochure === "true"
            ? ""
            : mapUploadedFiles(req.files).brochure || product.brochure,
      },
      req.files,
    );

    const updated = await Product.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
      projection: { __v: 0 },
    }).populate("category", "name slug icon");

    return res.status(200).json({
      status: "success",
      message: "Product updated successfully",
      data: updated,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await getProductById(id);
    if (!product) {
      return next(new ErrorHandler("Product not found", 404));
    }
    await Product.findByIdAndDelete(id);
    return res.status(200).json({
      status: "success",
      message: "Product deleted successfully",
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};
