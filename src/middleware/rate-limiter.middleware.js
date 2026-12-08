const rateLimiter = require("express-rate-limit");
const { STATUS_CODES } = require("../utils/constant.util");
const { buildResponse } = require("../utils/response.util");

const loginRateLimiter = rateLimiter({
  windowMs: 1 * 60 * 1000,
  limit: 5,
  handler: (req, res) => {
    return res.status(STATUS_CODES.TOO_MANY_REQUEST).json(
      buildResponse(
        STATUS_CODES.TOO_MANY_REQUEST,
        "F",
        "Too many login attempts. Please try again after 1 minute.",
        {
          message: "Too many login attempts. Please try again after 1 minute.",
        },
      ),
    );
  },
});

module.exports = {
  loginRateLimiter,
};
