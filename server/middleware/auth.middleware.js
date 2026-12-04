import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Role from "../models/Role.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token, access denied" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("firstName lastName email role isVerified");
    if (!user || !user.isVerified) return res.status(401).json({ message: "Account is unavailable" });
    req.user = { id: user._id.toString(), email: user.email, role: user.role, name: `${user.firstName} ${user.lastName}`.trim() };
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin access required" });
  next();
};

export const requirePermission = (permission) => async (req, res, next) => {
  try {
    const role = await Role.findOne({ name: req.user.role }).select("permissions").lean();
    if (!role?.permissions?.includes(permission)) {
      return res.status(403).json({ message: "You do not have permission to perform this action" });
    }
    next();
  } catch (error) {
    next(error);
  }
};
