const savingService = require("../Services/savingService");

const createSaving = async (req, res) => {
  try {
    const { name, targetAmount, deadline } = req.body;
    const result = await savingService.createSaving(req.user.userId, name, targetAmount, deadline);
    res.status(201).json({ saving: result });
  } catch (error) {
    res.status(error.statusCode || 400).json({ error: error.message });
  }
};

const updateSaving = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, targetAmount, deadline } = req.body;
    const result = await savingService.updateSaving(id, req.user.userId, name, targetAmount, deadline);
    res.status(200).json({ updatedSaving: result });
  } catch (error) {
    res.status(error.statusCode || 400).json({ error: error.message });
  }
};

const deleteSaving = async (req, res) => {
  try {
    const { id } = req.params;
    await savingService.deleteSaving(id, req.user.userId);
    res.status(200).json({ message: "Saving deleted" });
  } catch (error) {
    res.status(error.statusCode || 404).json({ error: error.message });
  }
};

const getSaving = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await savingService.getSaving(id, req.user.userId);
    res.status(200).json({ saving: result });
  } catch (error) {
    res.status(error.statusCode || 404).json({ error: error.message });
  }
};

module.exports = { createSaving, updateSaving, deleteSaving, getSaving };
