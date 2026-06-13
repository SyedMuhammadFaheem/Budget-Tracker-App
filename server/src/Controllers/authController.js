const jwt = require("jsonwebtoken");
const authService = require("../Services/authService");
const appDataSource = require("../config/db");

const issueToken = (res, user) => {
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await authService.login(email, password);
    issueToken(res, user);
    res.status(200).json({ user, message: "User signed in successfully!" });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
};

const signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = await authService.signup(username, email, password);
    issueToken(res, user);
    res.status(201).json({ user, message: "User signed up successfully!" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const google = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: "Missing idToken" });
    const user = await authService.loginGoogle(idToken);
    issueToken(res, user);
    res.status(200).json({ user, message: "Google sign-in successful!" });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
};

const logout = (req, res) => {
  res.clearCookie("token", { httpOnly: true, sameSite: "strict" });
  res.status(200).json({ message: "Logged out successfully" });
};

const me = async (req, res) => {
  try {
    const user = await appDataSource
      .getRepository("User")
      .findOneBy({ id: req.user.userId });
    if (!user) return res.status(404).json({ error: "User not found" });
    const { password, ...safeUser } = user;
    res.status(200).json({ user: safeUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { login, signup, google, logout, me };
