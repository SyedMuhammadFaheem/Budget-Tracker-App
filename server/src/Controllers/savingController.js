const savingService = require("../Services/savingService");

const createSaving = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, targetAmount, deadline } = req.body;
    const result = await savingService.createSaving(id, name, targetAmount, deadline);
    res.status(201).json({ saving: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateSaving = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, targetAmount, deadline } = req.body;
    const result = await savingService.updateSaving(id, name, targetAmount, deadline);
    res.status(200).json({ updatedSaving: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteSaving = async (req, res) => {
  try {
    const { id } = req.params;
    await savingService.deleteSaving(id);
    res.status(200).json({ message: "Saving deleted" });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

const getSaving = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await savingService.getSaving(id);
    res.status(200).json({ saving: result });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

module.exports = { createSaving, updateSaving, deleteSaving, getSaving };
