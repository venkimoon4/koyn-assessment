const { DataTypes, Model } = require("sequelize");
const db = require("../../config/db");

class Sessions extends Model {}

Sessions.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    accountId: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
      references: {
        model: "accounts",
        key: "id",
      },
      unique: {
        name: "session_account_id_unique",
        msg: "Active session already exist",
      },
    },
    tokenId: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
      unique: {
        name: "session_token_id_unique",
        msg: "Token id already exist",
      },
    },
    tokenHash: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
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
    tableName: "sessions",
    underscored: true,
    freezeTableName: true,
  },
);

module.exports = Sessions;
