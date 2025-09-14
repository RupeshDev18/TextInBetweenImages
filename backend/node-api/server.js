const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");
const path = require("path");
const cors = require("cors");
// const sequelize = require("./src/config/db");

// dotenv.config();
const app = express();

app.use(express.json());
app.use(morgan("dev"));
app.use(cors('*'));

// Routes
// app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/files", require("./src/routes/fileRoutes"));

app.use("/results", express.static(path.join(__dirname, "../python-segmantation/results")));

// DB Sync
// sequelize.sync().then(() => {
//     console.log("DB connected");
//     app.listen(process.env.PORT || 5000, () => {
//         console.log("Server running on port", process.env.PORT || 5000);
//     });
// });
app.get("/", (req, res) => {
    res.send("API is running...");
});

app.listen(process.env.PORT || 5001, () => {
    console.log("Server running on port", process.env.PORT || 5001);
});
