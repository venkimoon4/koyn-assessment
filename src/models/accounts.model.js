const { DataTypes, Model } = require("sequelize");
const db = require("../../config/db");

class Accounts extends Model {}

Accounts.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
      unique: {
        name: "account_email_unique",
        msg: "Account already exist with this email",
      },
    },
    mobileNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
      unique: {
        name: "account_mobile_number_unique",
        msg: "Account already exist with this mobile number",
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    twoFAEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    twoFAToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize: db,
    timestamps: true,
    tableName: "accounts",
    underscored: true,
    freezeTableName: true,
  },
);

module.exports = Accounts;
