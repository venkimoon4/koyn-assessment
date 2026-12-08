const { Model } = require("sequelize");
const { Accounts } = require("../models/index.model");

class AccountService {
  constructor() {}

  async createAccount(data, options = {}) {
    return await Accounts.create(data, options);
  }

  async findOne(options = {}) {
    return await Accounts.findOne(options);
  }

  async update(data, query) {
    return await Accounts.update(data, query);
  }
}

const AccountServices = new AccountService();

module.exports = AccountServices;
