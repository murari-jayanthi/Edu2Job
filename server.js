const express = require("express");
const colors = require("colors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const path = require("path");

// dotenv config
dotenv.config();

// mongodb connection with better error handling
connectDB().catch(err => {
  console.error('Failed to connect to MongoDB:'.red, err.message);
  process.exit(1);
});

// rest object
const app = express();

// middlewares
app.use(express.json());
app.use(morgan("dev"));

// routes
app.use("/api/v1/user", require("./routes/userRoutes"));
app.use("/api/v1", require("./routes/predictRoutes"));  

// static files (React build)
app.use(express.static(path.join(__dirname, "./client/build")));

app.use("*", function (req, res) {
  res.sendFile(path.join(__dirname, "./client/build/index.html"));
});

// port
const port = process.env.PORT || 8080;

// listen
app.listen(port, () => {
  console.log(
    `Server Running in ${process.env.NODE_ENV} mode on port ${port}`.bgCyan.white
  );
});