const userService = require("../Services/userService");

const stripPassword = (user) => {
  const { password, ...safe } = user;
  return safe;
};

const getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await userService.getUserDetails(id);
    res.status(200).json({ user: stripPassword(result) });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

const updateUserDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;
    const result = await userService.updateUserDetails(id, name, email);
    res.status(200).json({ user: stripPassword(result) });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getNumbers = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await userService.getNumbers(id);
    res.status(200).json({ numbers: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await userService.getIncome(id);
    res.status(200).json({ income: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await userService.getExpense(id);
    res.status(200).json({ expense: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSaving = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await userService.getSaving(id);
    res.status(200).json({ saving: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getNumbersMonth = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await userService.getNumbersMonth(id);
    res.status(200).json({ numbers: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getUserDetails,
  updateUserDetails,
  getNumbers,
  getIncome,
  getExpense,
  getSaving,
  getNumbersMonth,
};
