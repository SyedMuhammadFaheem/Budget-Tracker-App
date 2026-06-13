const express = require("express");
const userRouter = express.Router();
const userController = require("../Controllers/userController");
const authenticate = require("../middleware/authenticate");
const { updateUserRules, handleValidation } = require("../middleware/validate");

const authorizeUser = (req, res, next) => {
  if (Number(req.params.id) !== req.user.userId)
    return res.status(403).json({ error: "Forbidden" });
  next();
};

userRouter.get("/get-user-details/:id", authenticate, authorizeUser, userController.getUserDetails);
userRouter.put("/update-user-details/:id", authenticate, authorizeUser, updateUserRules, handleValidation, userController.updateUserDetails);
userRouter.get("/get-numbers/:id", authenticate, authorizeUser, userController.getNumbers);
userRouter.get("/get-numbers-month/:id", authenticate, authorizeUser, userController.getNumbersMonth);
userRouter.get("/get-income/:id", authenticate, authorizeUser, userController.getIncome);
userRouter.get("/get-expense/:id", authenticate, authorizeUser, userController.getExpense);
userRouter.get("/get-saving/:id", authenticate, authorizeUser, userController.getSaving);

module.exports = userRouter;
