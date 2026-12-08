const { Model, DataTypes } = require("sequelize");
const db = require("../../config/db");

class Verifications extends Model {}

Verifications.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    type: {
      type: DataTypes.ENUM("MOBILE", "EMAIL", "2FA-ENABLE", "2FA-LOGIN"),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    recipient: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    value: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    expiryAt: {
      type: DataTypes.DATE,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
  },
  {
    sequelize: db,
    timestamps: true,
    underscored: true,
    freezeTableName: true,
    tableName: "verifications",
    indexes: [
      {
        fields: ["type", "recipient"],
      },
    ],
  },
);

module.exports = Verifications;
