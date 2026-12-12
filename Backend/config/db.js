const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    console.log("MONGO_URL:", process.env.MONGO_URL); 

    await mongoose.connect(process.env.MONGO_URL);

    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("mera erro ,MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
