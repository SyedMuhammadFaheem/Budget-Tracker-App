const incomeService = require("../Services/incomeService");

const createIncome = async (req, res) => {
  try {
    const { name, amount, type, receivedDate } = req.body;
    const result = await incomeService.createIncome(req.user.userId, name, amount, type, receivedDate);
    res.status(201).json({ income: result });
  } catch (error) {
    res.status(error.statusCode || 400).json({ error: error.message });
  }
};

const updateIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, amount, type, receivedDate } = req.body;
    const result = await incomeService.updateIncome(id, req.user.userId, name, amount, type, receivedDate);
    res.status(200).json({ updatedIncome: result });
  } catch (error) {
    res.status(error.statusCode || 400).json({ error: error.message });
  }
};

const deleteIncome = async (req, res) => {
  try {
    const { id } = req.params;
    await incomeService.deleteIncome(id, req.user.userId);
    res.status(200).json({ message: "Income deleted" });
  } catch (error) {
    res.status(error.statusCode || 404).json({ error: error.message });
  }
};

const getIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await incomeService.getIncome(id, req.user.userId);
    res.status(200).json({ income: result });
  } catch (error) {
    res.status(error.statusCode || 404).json({ error: error.message });
  }
};

module.exports = { createIncome, updateIncome, deleteIncome, getIncome };
