const appDataSource = require("../config/db");
const hashing = require("../Utilities/passwords");
const { OAuth2Client } = require("google-auth-library");

const safeUser = (user) => {
  const { password, ...rest } = user;
  return rest;
};

const login = async (email, password) => {
  try {
    const user = await appDataSource.getRepository("User").findOneBy({ email });
    if (!user) throw new Error("Invalid email or password");
    const verified = await hashing.verifyPassword(password, user.password);
    if (!verified) throw new Error("Invalid email or password");
    return safeUser(user);
  } catch (error) {
    throw error;
  }
};

const signup = async (username, email, password) => {
  try {
    const existing = await appDataSource.getRepository("User").findOneBy({ email });
    if (existing) throw new Error("User already exists!");
    const hashedPassword = await hashing.hashPassword(password);
    const repo = appDataSource.getRepository("User");
    const newUser = await repo.save({ name: username, email, password: hashedPassword, role: "user" });
    return safeUser(newUser);
  } catch (error) {
    throw error;
  }
};

const loginGoogle = async (idToken) => {
  try {
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { name, email } = payload;

    const repo = appDataSource.getRepository("User");
    let user = await repo.findOneBy({ email });
    if (!user) {
      const randomHash = await hashing.hashPassword(Math.random().toString(36));
      user = await repo.save({ name, email, password: randomHash, role: "user" });
    }
    return safeUser(user);
  } catch (error) {
    throw new Error("Google authentication failed: " + error.message);
  }
};

module.exports = { login, signup, loginGoogle };
