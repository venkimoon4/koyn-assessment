const express = require("express");
const {
  createAccount,
  fetchProfileDetails,
  loginAccount,
  verify2FALogin,
  initiate2FA,
  enable2FA,
  disable2FA,
} = require("../controller/account.controller");
const { authorizeAccess } = require("../middleware/authentication.middleware");
const { loginRateLimiter } = require("../middleware/rate-limiter.middleware");
const router = express.Router();

router.post("/v1/create-account", createAccount);

router.post("/v1/login-account", loginRateLimiter, loginAccount);

router.post("/v1/verify-2fa-login", verify2FALogin);

router.get("/v1/fetch-profile-details", authorizeAccess, fetchProfileDetails);

router.post("/v1/initiate-2fa", authorizeAccess, initiate2FA);

router.put("/v1/enable-2fa", authorizeAccess, enable2FA);

router.put("/v1/disable-2fa", authorizeAccess, disable2FA);

module.exports = router;
