import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import User from "../models/User.js";

// Short-lived in-memory user cache to avoid repeated MongoDB lookups on burst API requests
const AUTH_CACHE_TTL_MS = 30 * 1000;
const AUTH_CACHE_MAX_SIZE = 500;
const authUserCache = new Map();

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw ApiError.unauthorized("No token provided");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const cacheKey = String(decoded.id);
    const cached = authUserCache.get(cacheKey);
    let user;

    if (cached && cached.expiresAt > Date.now()) {
      user = cached.user;
    } else {
      user = await User.findById(decoded.id).select("-password").lean();
      if (!user) {
        authUserCache.delete(cacheKey);
        throw ApiError.unauthorized("User not found");
      }
      if (authUserCache.size >= AUTH_CACHE_MAX_SIZE) {
        const oldestKey = authUserCache.keys().next().value;
        authUserCache.delete(oldestKey);
      }
      authUserCache.set(cacheKey, { user, expiresAt: Date.now() + AUTH_CACHE_TTL_MS });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return next(ApiError.unauthorized("Invalid token"));
    }
    if (error.name === "TokenExpiredError") {
      return next(ApiError.unauthorized("Token expired"));
    }
    next(error);
  }
};

export const requireRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentication required"));
    }

    const userRole = (req.user.role || "").toLowerCase();
    const normalizedRoles = roles.map((r) => r.toLowerCase());

    if (!normalizedRoles.includes(userRole)) {
      return next(
        ApiError.forbidden(
          `Access restricted: Required role is ${roles.join(" or ")}, but your role is '${req.user.role}'`
        )
      );
    }

    next();
  };
};

export { auth, auth as authenticate };
export default auth;
