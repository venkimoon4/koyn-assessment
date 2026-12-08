const Verifications = require("../models/verifications.model");

class VerificationService {
  constructor() {}

  async create(data, options = {}) {
    return await Verifications.create(data, options);
  }

  async findOne(options = {}) {
    return await Verifications.findOne(options);
  }

  async destroy(options = {}) {
    return await Verifications.destroy(options);
  }
}

const VerificationServices = new VerificationService();

module.exports = VerificationServices;
