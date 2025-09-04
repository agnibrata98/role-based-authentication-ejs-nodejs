const jwt = require("jsonwebtoken");

const RoleCheck = (req, res, next) => {
  const { adminToken, userToken } = req.cookies || {};
  const secret = process.env.JWT_SECRET || "your_jwt_secret_key";

  // ✅ Prefer admin if both exist
  if (adminToken) {
    return jwt.verify(adminToken, secret, (err, data) => {
      if (err) return res.redirect("/login");
      req.admin = data;

      // block admin from hitting user dashboard
      if (req.path.startsWith("/user-dashboard")) {
        return res.redirect("/admin-dashboard");
      }

      return next();
    });
  }

  if (userToken) {
    return jwt.verify(userToken, secret, (err, data) => {
      if (err) return res.redirect("/login");
      req.user = data;

      // block user from hitting admin dashboard
      if (req.path.startsWith("/admin-dashboard")) {
        return res.redirect("/user-dashboard");
      }

      return next();
    });
  }

  return res.redirect("/login");
};

module.exports = RoleCheck;
