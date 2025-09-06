const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");
const sequelize = require("./src/config/db");

dotenv.config();
const app = express();

app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/files", require("./src/routes/fileRoutes"));

// DB Sync
sequelize.sync().then(() => {
    console.log("DB connected");
    app.listen(process.env.PORT || 5000, () => {
        console.log("Server running on port", process.env.PORT || 5000);
    });
});
