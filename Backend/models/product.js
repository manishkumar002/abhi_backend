const mongoose = require("mongoose");

const specSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
    priceUnit: {
      type: String,
      enum: ["Piece", "Month", "Unit", "Set"],
      default: "Piece",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    specs: {
      type: [specSchema],
      default: [],
    },
    technicalDetails: {
      type: String,
      default: "",
    },
    minOrderQuantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    images: {
      type: [String],
      default: [],
    },
    // image: {
    //   type: String,
    //   default: "",
    // },
    brochure: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

productSchema.index({ name: "text", description: "text" });
productSchema.index({ category: 1, isActive: 1 });

const Product = mongoose.model("Product", productSchema);

module.exports = Product;

module.exports.getAllProducts = async (filter = {}) => {
  return Product.find(filter, { __v: 0 })
    .populate("category", "name slug icon")
    .sort({ createdAt: -1 });
};

module.exports.getProductById = async (id) => {
  return Product.findById(id, { __v: 0 }).populate(
    "category",
    "name slug icon description",
  );
};

module.exports.getProductBySlug = async (slug) => {
  return Product.findOne(
    { slug: slug.toLowerCase().trim() },
    { __v: 0 },
  ).populate("category", "name slug icon description");
};
