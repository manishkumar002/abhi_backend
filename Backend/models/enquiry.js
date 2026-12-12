const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    city: {
      type: String,
      default: "",
      trim: true,
    },
    message: {
      type: String,
      default: "",
      trim: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    productName: {
      type: String,
      default: "",
    },
    serviceType: {
      type: String,
      enum: ["online", "offline"],
      required: [true, "Service type is required"],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
  },
  { timestamps: true },
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1 });

const Enquiry = mongoose.model("Enquiry", enquirySchema);
module.exports = Enquiry;

module.exports.getAllEnquiries = async () => {
  return Enquiry.find({}, { __v: 0 })
    .populate("product", "name description price priceUnit specs images image")
    .populate("category", "name")
    .sort({ createdAt: -1 });
};

// Delete enquiry by ID
module.exports.deleteEnquiryById = async (id) => {
  return Enquiry.findByIdAndDelete(id);
};
