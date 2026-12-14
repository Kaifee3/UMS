const User = require("../models/User");
const signToken = require("../utils/jwt");

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });

  if (!user || !(await user.comparePassword(password || ""))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  if (!user.isActive) {
    return res.status(403).json({ success: false, message: "Account is inactive" });
  }

  res.json({
    success: true,
    token: signToken(user._id),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role
    }
  });
}

async function me(req, res) {
  res.json({ success: true, user: req.user });
}

module.exports = { login, me };
