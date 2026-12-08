const { Op } = require("sequelize");
const { handleAsync } = require("../middleware/async-handler.middleware");
const AccountServices = require("../services/account.service");
const SessionServices = require("../services/session.service");
const VerificationServices = require("../services/verification.service");
const { responseMessages, STATUS_CODES } = require("../utils/constant.util");
const { throwAPIError, buildResponse } = require("../utils/response.util");
const { tokenToHash, compareTokenToHash } = require("../utils/session.util");
const TwoFAServices = require("../services/TwoFAService");
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const mobileRegex = /^[6-9]\d{9}$/;

const createAccount = handleAsync(async (req, res) => {
  let { firstName, lastName, email, mobileNumber, password } = req.body;

  if (!firstName) {
    throwAPIError(responseMessages.fieldIsRequired("First name"));
  }

  if (!lastName) {
    throwAPIError(responseMessages.fieldIsRequired("Last name"));
  }

  if (!email) {
    throwAPIError(responseMessages.fieldIsRequired("Email"));
  }

  email = email.trim().toLowerCase();

  if (!emailRegex.test(email)) {
    throwAPIError("Please enter a valid email address.");
  }

  if (!mobileNumber) {
    throwAPIError(responseMessages.fieldIsRequired("Mobile number"));
  }

  if (!mobileRegex.test(mobileNumber)) {
    throwAPIError("Please enter a valid 10-digit Indian mobile number.");
  }

  if (!password) {
    throwAPIError(responseMessages.fieldIsRequired("Password"));
  }

  if (!passwordRegex.test(password)) {
    throwAPIError(
      "Password must be 8–20 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).",
    );
  }

  try {
    await AccountServices.createAccount({
      firstName,
      lastName,
      email,
      mobileNumber,
      password: tokenToHash(password),
    });
  } catch (error) {
    throwAPIError(error.message);
  }

  return res.status(STATUS_CODES.CREATED).json(
    buildResponse(STATUS_CODES.CREATED, "S", "Account created successfully", {
      message: "Account created successfully",
    }),
  );
});

const fetchProfileDetails = handleAsync(async (req, res) => {
  return res.status(STATUS_CODES.OK).json(
    buildResponse(
      STATUS_CODES.OK,
      "S",
      "Account details fetched successfully",
      {
        ...req.account,
      },
    ),
  );
});

const loginAccount = handleAsync(async (req, res) => {
  let { email, password } = req.body;

  if (!email) {
    throwAPIError(responseMessages.fieldIsRequired("Email"));
  }

  email = email.trim().toLowerCase();

  if (!emailRegex.test(email)) {
    throwAPIError("Please enter a valid email address.");
  }

  if (!password) {
    throwAPIError(responseMessages.fieldIsRequired("Password"));
  }

  if (!passwordRegex.test(password)) {
    throwAPIError(
      "Password must be 8–20 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).",
    );
  }

  const findAccount = await AccountServices.findOne({
    where: { email },
    raw: true,
  });

  if (!findAccount) {
    throwAPIError(
      responseMessages.fieldNotFound("Account"),
      STATUS_CODES.NOT_FOUND,
      STATUS_CODES.NOT_FOUND,
    );
  }

  const isMatched = compareTokenToHash(password, findAccount.password);

  if (!isMatched) {
    throwAPIError(responseMessages.fieldIsInvalid("Password"));
  }

  let customToken = null;
  let requestId = null;

  if (findAccount?.twoFAEnabled === false) {
    customToken = await SessionServices.createSession(findAccount.id);
  } else {
    requestId = await SessionServices.create2FAVerifyRequest(findAccount.id);
  }

  return res.status(STATUS_CODES.OK).json(
    buildResponse(STATUS_CODES.OK, "S", "Login successfully", {
      customToken,
      requestId,
    }),
  );
});

const verify2FALogin = handleAsync(async (req, res) => {
  const { requestId, otp } = req.body;

  if (!requestId) {
    throwAPIError(responseMessages.fieldIsRequired("Email"));
  }

  if (!otp) {
    throwAPIError(responseMessages.fieldIsRequired("OTP"));
  }

  const findVerification = await VerificationServices.findOne({
    where: {
      id: requestId,
      type: "2FA-LOGIN",
      expiryAt: {
        [Op.gt]: new Date(),
      },
    },
  });

  if (!findVerification) {
    throwAPIError("Session expired , please initiate a fresh request");
  }

  await TwoFAServices.verify({ accountId: findVerification?.recipient, otp });

  const customToken = await SessionServices.createSession(
    findVerification?.recipient,
  );

  await VerificationServices.destroy({
    where: { type: "2FA-LOGIN", recipient: findVerification?.recipient },
  });

  return res.status(STATUS_CODES.OK).json(
    buildResponse(STATUS_CODES.OK, "S", "2FA verified successfully", {
      customToken,
    }),
  );
});

const initiate2FA = handleAsync(async (req, res) => {
  const { id, email } = req?.account;

  const { qrImage } = await TwoFAServices.initiate({ accountId: id, email });

  return res.status(STATUS_CODES.OK).json(
    buildResponse(STATUS_CODES.OK, "S", "2FA initiated successfully", {
      qrImage,
    }),
  );
});

const enable2FA = handleAsync(async (req, res) => {
  const { id } = req?.account;
  const { otp } = req.body;

  if (!otp) {
    throwAPIError(responseMessages.fieldIsRequired("OTP"));
  }

  await TwoFAServices.enable({ accountId: id, otp });

  return res.status(STATUS_CODES.OK).json(
    buildResponse(STATUS_CODES.OK, "S", "2FA enabled successfully", {
      message: "2FA enabled successfully",
    }),
  );
});

const disable2FA = handleAsync(async (req, res) => {
  const { id } = req?.account;
  const { otp } = req.body;

  if (!otp) {
    throwAPIError(responseMessages.fieldIsRequired("OTP"));
  }

  await TwoFAServices.disable({ accountId: id, otp });

  return res.status(STATUS_CODES.OK).json(
    buildResponse(STATUS_CODES.OK, "S", "2FA disabled successfully", {
      message: "2FA disabled successfully",
    }),
  );
});

module.exports = {
  createAccount,
  fetchProfileDetails,
  loginAccount,
  verify2FALogin,
  initiate2FA,
  enable2FA,
  disable2FA,
};
