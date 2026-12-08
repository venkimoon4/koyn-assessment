const speakeasy = require("speakeasy");
const qrcode = require("qrcode");
const VerificationServices = require("../services/verification.service");
const AccountServices = require("../services/account.service");
const moment = require("moment-timezone");
const { Op } = require("sequelize");
const { throwAPIError } = require("../utils/response.util");
const { responseMessages, STATUS_CODES } = require("../utils/constant.util");

class TwoFAService {
  constructor() {}

  async initiate({ accountId, email }) {
    try {
      const secret = speakeasy.generateSecret({
        name: `koyn.assessment.com:${email}`,
      });

      const qrImage = await qrcode.toDataURL(secret.otpauth_url);

      await VerificationServices.destroy({
        where: { type: "2FA-ENABLE", recipient: accountId },
      });

      await VerificationServices.create({
        type: "2FA-ENABLE",
        recipient: accountId,
        value: secret.base32,
        expiryAt: moment().add(5, "minutes").toDate(),
      });

      return { qrImage };
    } catch (error) {
      throw error;
    }
  }

  async enable({ accountId, otp }) {
    try {
      const findVerification = await VerificationServices.findOne({
        where: {
          type: "2FA-ENABLE",
          recipient: accountId,
          expiryAt: {
            [Op.gt]: new Date(),
          },
        },
        raw: true,
      });

      if (!findVerification) {
        throwAPIError("Expired!! please initiate a fresh request");
      }

      const isVerified = speakeasy.totp.verify({
        secret: findVerification.value,
        encoding: "base32",
        token: otp,
        window: 0,
      });

      if (!isVerified) {
        throwAPIError(responseMessages.fieldIsInvalid("OTP"));
      }

      const updateAcc = await AccountServices.update(
        {
          twoFAEnabled: true,
          twoFAToken: findVerification.value,
        },
        { where: { id: accountId } },
      );

      await VerificationServices.destroy({
        where: { type: "2FA-ENABLE", recipient: accountId },
      });
    } catch (error) {
      throw error;
    }
  }

  async disable({ accountId, otp }) {
    try {
      const findAccount = await AccountServices.findOne({
        where: { id: accountId },
        attributes: ["twoFAToken"],
        raw: true,
      });

      if (!findAccount) {
        throwAPIError(
          responseMessages.fieldNotFound("Account"),
          STATUS_CODES.NOT_FOUND,
          STATUS_CODES.NOT_FOUND,
        );
      }

      const isVerified = speakeasy.totp.verify({
        secret: findAccount.twoFAToken,
        encoding: "base32",
        token: otp,
        window: 0,
      });

      if (!isVerified) {
        throwAPIError(responseMessages.fieldIsInvalid("OTP"));
      }

      const updateAcc = await AccountServices.update(
        {
          twoFAEnabled: false,
          twoFAToken: null,
        },
        { where: { id: accountId } },
      );
    } catch (error) {
      throw error;
    }
  }

  async verify({ accountId, otp }) {
    try {
      const findAccount = await AccountServices.findOne({
        where: { id: accountId },
        attributes: ["twoFAToken"],
        raw: true,
      });

      if (!findAccount) {
        throwAPIError(
          responseMessages.fieldNotFound("Account"),
          STATUS_CODES.NOT_FOUND,
          STATUS_CODES.NOT_FOUND,
        );
      }

      const isVerified = speakeasy.totp.verify({
        secret: findAccount.twoFAToken,
        encoding: "base32",
        token: otp,
        window: 0,
      });

      if (!isVerified) {
        throwAPIError(responseMessages.fieldIsInvalid("OTP"));
      }
    } catch (error) {
      throw error;
    }
  }
}

const TwoFAServices = new TwoFAService();

module.exports = TwoFAServices;
