require("dotenv").config({ path: ".env" });
const http = require("http");
const app = require("./Backend/app");
const connectDB = require("./Backend/config/db");
const PORT = process.env.PORT || 8000;
const cors = require("cors");
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://airo.ai",
      "*",
    ],
    credentials: true,
  })
);
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err.message);
  process.exit(1);
});

connectDB();

const server = http.createServer(app);

// server.listen(PORT, () => {
//   console.log(`Hi Manish, your server is running at http://localhost:${PORT}`);
// });
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err.message);
  server.close(() => {
    process.exit(1);
  });
});
