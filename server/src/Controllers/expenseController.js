const expenseService = require("../Services/expenseService");

const createExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, amount, type, expenseDate } = req.body;
    const result = await expenseService.createExpense(id, name, amount, type, expenseDate);
    res.status(201).json({ expense: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, amount, type, expenseDate } = req.body;
    const result = await expenseService.updateExpense(id, name, amount, type, expenseDate);
    res.status(200).json({ updatedExpense: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    await expenseService.deleteExpense(id);
    res.status(200).json({ message: "Expense deleted" });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

const getExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await expenseService.getExpense(id);
    res.status(200).json({ expense: result });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

module.exports = { createExpense, updateExpense, deleteExpense, getExpense };
