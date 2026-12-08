const { Op } = require("sequelize");
const { Sessions, Accounts } = require("../models/index.model");
const {
  generateTokenId,
  generateRefreshToken,
  tokenToHash,
  compareTokenToHash,
} = require("../utils/session.util");
const moment = require("moment-timezone");
const { throwAPIError } = require("../utils/response.util");
const { responseMessages } = require("../utils/constant.util");
const AuthenticationServices = require("./authentication.service");
const VerificationServices = require("../services/verification.service");
class SessionService {
  constructor() {}

  async createSession(accountId) {
    try {
      const tokenId = generateTokenId();
      const refreshToken = generateRefreshToken();
      const tokenHash = tokenToHash(refreshToken);
      const customToken = `${tokenId}:${refreshToken}`;
      const expiryAt = moment().add(7, "days").toDate();

      await Sessions.destroy({ where: { accountId } });

      await Sessions.create({ accountId, tokenId, tokenHash, expiryAt });

      return customToken;
    } catch (error) {
      throw error;
    }
  }

  async validateAndGenerateAccessToken(tokenId, refreshToken) {
    try {
      console.log(tokenId, refreshToken);

      const findSession = await Sessions.findOne({
        where: {
          tokenId,
          expiryAt: {
            [Op.gt]: new Date(),
          },
        },
        attributes: ["tokenHash"],
        include: [
          {
            model: Accounts,
            as: "account",
            attributes: [
              "id",
              "firstName",
              "lastName",
              "email",
              "mobileNumber",
            ],
          },
        ],
        raw: true,
        nest: true,
      });

      if (!findSession || !findSession?.account) {
        throwAPIError(responseMessages.fieldIsInvalid("Session id"));
      }

      const account = {
        id: findSession.account.id,
        firstName: findSession.account.firstName,
        lastName: findSession.account.lastName,
        email: findSession.account.email,
        mobileNumber: findSession.account.mobileNumber,
      };

      if (!compareTokenToHash(refreshToken, findSession?.tokenHash)) {
        throwAPIError(responseMessages.fieldIsInvalid("Refresh token"));
      }

      return AuthenticationServices.generateAccessToken(account);
    } catch (error) {
      throw error;
    }
  }

  async create2FAVerifyRequest(accountId) {
    try {
      const store = await VerificationServices.create({
        type: "2FA-LOGIN",
        recipient: accountId,
        expiryAt: moment().add(5, "minutes").toDate(),
      });

      return store.id;
    } catch (error) {
      throw error;
    }
  }
}

const SessionServices = new SessionService();

module.exports = SessionServices;
