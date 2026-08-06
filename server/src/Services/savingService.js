const appDataSource = require("../config/db");

const createSaving = async (userId, name, targetAmount, deadline) => {
  try {
    const savedById = Number(userId);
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

const assertOwnership = async (id, userId) => {
  const saving = await appDataSource
    .getRepository("Saving")
    .findOne({ where: { id }, relations: ["savedBy"] });
  if (!saving) throw new Error("Saving doesn't exist!");
  if (saving.savedBy.id !== Number(userId)) {
    const error = new Error("Forbidden");
    error.statusCode = 403;
    throw error;
  }
  return saving;
};

const updateSaving = async (id, userId, name, targetAmount, deadline) => {
  try {
    id = Number(id);
    await assertOwnership(id, userId);
    await appDataSource.getRepository("Saving").update({ id }, { name, targetAmount, deadline });
    return appDataSource.getRepository("Saving").findOneBy({ id });
  } catch (error) {
    throw error;
  }
};

const deleteSaving = async (id, userId) => {
  try {
    id = Number(id);
    const saving = await assertOwnership(id, userId);
    await appDataSource.getRepository("Saving").remove(saving);
  } catch (error) {
    throw error;
  }
};

const getSaving = async (id, userId) => {
  try {
    id = Number(id);
    return await assertOwnership(id, userId);
  } catch (error) {
    throw error;
  }
};

module.exports = { createSaving, updateSaving, deleteSaving, getSaving };
