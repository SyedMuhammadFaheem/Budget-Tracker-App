const express = require("express");
const incomeRouter = express.Router();
const incomeController = require("../Controllers/incomeController");
const authenticate = require("../middleware/authenticate");
const { incomeRules, handleValidation } = require("../middleware/validate");

incomeRouter.get("/get-income/:id", authenticate, incomeController.getIncome);
incomeRouter.post("/create-income/:id", authenticate, incomeRules, handleValidation, incomeController.createIncome);
incomeRouter.put("/update-income/:id", authenticate, incomeRules, handleValidation, incomeController.updateIncome);
incomeRouter.delete("/delete-income/:id", authenticate, incomeController.deleteIncome);

module.exports = incomeRouter;
