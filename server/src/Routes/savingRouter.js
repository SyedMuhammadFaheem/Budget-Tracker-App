const express = require("express");
const savingRouter = express.Router();
const savingController = require("../Controllers/savingController");
const authenticate = require("../middleware/authenticate");
const { savingRules, handleValidation } = require("../middleware/validate");

savingRouter.get("/get-saving/:id", authenticate, savingController.getSaving);
savingRouter.post("/create-saving/:id", authenticate, savingRules, handleValidation, savingController.createSaving);
savingRouter.put("/update-saving/:id", authenticate, savingRules, handleValidation, savingController.updateSaving);
savingRouter.delete("/delete-saving/:id", authenticate, savingController.deleteSaving);

module.exports = savingRouter;
