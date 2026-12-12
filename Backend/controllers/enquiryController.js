const { validationResult } = require("express-validator");
const ErrorHandler = require("../utils/errorHandler");
const Enquiry = require("../models/enquiry");
const { getAllEnquiries } = require("../models/enquiry");
const {
  sendEnquiryEmails,
  sendContactEmails,
} = require("../service/emailService");

exports.submitEnquiry = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorObj = {};
      errors.array().forEach((err) => {
        if (!errorObj[err.path]) errorObj[err.path] = err.msg;
      });
      return res.status(422).json({ status: "error", errors: errorObj });
    }

    const {
      name,
      phone,
      email,
      city,
      message,
      product,
      category,
      productName,
      serviceType,
    } = req.body;

    const enquiry = await Enquiry.create({
      name: (name || "Customer").trim(),
      phone: phone.trim(),
      email: email?.trim() || "",
      city: city?.trim() || "",
      message: message.trim(),
      product: product || null,
      category: category || null,
      productName: productName?.trim() || "",
      serviceType,
      isVerified: false,
    });

    sendEnquiryEmails(
      {
        name: enquiry.name,
        phone: enquiry.phone,
        email: enquiry.email,
        city: enquiry.city,
        message: enquiry.message,
        serviceType: enquiry.serviceType,
        productName: enquiry.productName,
      },
      enquiry.productName,
    ).catch((err) => console.error("Enquiry email error:", err.message));

    return res.status(201).json({
      status: "success",
      message:
        "Enquiry submitted successfully! Our team will contact you soon.",
      data: { id: enquiry._id },
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.getEnquiries = async (req, res, next) => {
  try {
    const enquiries = await getAllEnquiries();
    return res.status(200).json({
      status: "success",
      count: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.updateEnquiryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["new", "contacted", "closed"].includes(status)) {
      return next(new ErrorHandler("Invalid status", 400));
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true, projection: { __v: 0 } },
    );

    if (!enquiry) {
      return next(new ErrorHandler("Enquiry not found", 404));
    }

    return res.status(200).json({
      status: "success",
      message: "Enquiry status updated",
      data: enquiry,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.deleteEnquiry = async (req, res, next) => {
  try {
    const { id } = req.params;

    const enquiry = await Enquiry.deleteEnquiryById(id);

    if (!enquiry) {
      return next(new ErrorHandler("Enquiry not found", 404));
    }

    return res.status(200).json({
      status: "success",
      message: "Enquiry deleted successfully",
    });
  } catch (error) {
    return next(
      new ErrorHandler(error.message || "Failed to delete enquiry", 500),
    );
  }
};

exports.submitContact = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorObj = {};
      errors.array().forEach((err) => {
        if (!errorObj[err.path]) errorObj[err.path] = err.msg;
      });
      return res.status(422).json({ status: "error", errors: errorObj });
    }

    const { name, phone, email, message } = req.body;

    await Enquiry.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim() || "",
      message: message.trim(),
      productName: "Website Contact Form",
      serviceType: "online",
      isVerified: false,
    });

    sendContactEmails({
      name: name.trim(),
      phone: phone.trim(),
      email,
      message: message.trim(),
    }).catch((err) => console.error("Contact email error:", err.message));

    return res.status(201).json({
      status: "success",
      message: "Your message has been received. We will contact you soon.",
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const Product = require("../models/product");
    const Category = require("../models/category");

    const [totalProducts, totalCategories, totalEnquiries, newEnquiries] =
      await Promise.all([
        Product.countDocuments({ isActive: true }),
        Category.countDocuments({ isActive: true }),
        Enquiry.countDocuments(),
        Enquiry.countDocuments({ status: "new" }),
      ]);

    return res.status(200).json({
      status: "success",
      data: { totalProducts, totalCategories, totalEnquiries, newEnquiries },
    });
  } catch (error) {
    return next(new ErrorHandler(error.message || "Server Error", 500));
  }
};
