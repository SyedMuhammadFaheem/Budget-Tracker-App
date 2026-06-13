const appDataSource = require("../config/db");

const createSaving = async (id, name, targetAmount, deadline) => {
  try {
    const savedById = Number(id);
    const saved = await appDataSource.getRepository("Saving").save({
      name,
      targetAmount,
      deadline,
      savedBy: { id: savedById },
    });
    return saved;
  } catch (error) {
    throw error;
  }
};

const updateSaving = async (id, name, targetAmount, deadline) => {
  try {
    id = Number(id);
    const saving = await appDataSource.getRepository("Saving").findOneBy({ id });
    if (!saving) throw new Error("Saving doesn't exist!");
    await appDataSource.getRepository("Saving").update({ id }, { name, targetAmount, deadline });
    return appDataSource.getRepository("Saving").findOneBy({ id });
  } catch (error) {
    throw error;
  }
};

const deleteSaving = async (id) => {
  try {
    id = Number(id);
    const saving = await appDataSource.getRepository("Saving").findOneBy({ id });
    if (!saving) throw new Error("Saving doesn't exist!");
    await appDataSource.getRepository("Saving").remove(saving);
  } catch (error) {
    throw error;
  }
};

const getSaving = async (id) => {
  try {
    id = Number(id);
    const saving = await appDataSource.getRepository("Saving").findOneBy({ id });
    if (!saving) throw new Error("Saving doesn't exist!");
    return saving;
  } catch (error) {
    throw error;
  }
};

module.exports = { createSaving, updateSaving, deleteSaving, getSaving };
