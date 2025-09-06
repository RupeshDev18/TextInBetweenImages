const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./user");

const File = sequelize.define("File", {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    fileName: { type: DataTypes.STRING, allowNull: false },
    s3Key: { type: DataTypes.STRING, allowNull: false },
    maskKey: { type: DataTypes.STRING }, // SAM result
    status: { type: DataTypes.ENUM("uploaded", "processed", "failed"), defaultValue: "uploaded" }
});

File.belongsTo(User, { foreignKey: "userId" });
User.hasMany(File, { foreignKey: "userId" });

module.exports = File;