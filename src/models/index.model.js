const Accounts = require("./accounts.model");
const Sessions = require("./sessions.model");
const Verifications = require("./verifications.model");

Accounts.hasMany(Sessions, {
  foreignKey: "accountId",
  as: "sessions",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Sessions.belongsTo(Accounts, {
  foreignKey: "accountId",
  as: "account",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

module.exports = { Accounts, Sessions, Verifications };
