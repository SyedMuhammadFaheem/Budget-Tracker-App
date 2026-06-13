const express = require("express");
const expenseRouter = express.Router();
const expenseController = require("../Controllers/expenseController");
const authenticate = require("../middleware/authenticate");
const { expenseRules, handleValidation } = require("../middleware/validate");

expenseRouter.get("/get-expense/:id", authenticate, expenseController.getExpense);
expenseRouter.post("/create-expense/:id", authenticate, expenseRules, handleValidation, expenseController.createExpense);
expenseRouter.put("/update-expense/:id", authenticate, expenseRules, handleValidation, expenseController.updateExpense);
expenseRouter.delete("/delete-expense/:id", authenticate, expenseController.deleteExpense);

module.exports = expenseRouter;
