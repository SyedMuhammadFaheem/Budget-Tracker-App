const appDataSource = require("../config/db");

const createIncome = async (userId, name, amount, type, receivedDate) => {
  try {
    const earnedId = Number(userId);
    const saved = await appDataSource.getRepository("Income").save({
      name,
      amount,
      type,
      receivedDate,
      earned: { id: earnedId },
    });
    return saved;
  } catch (error) {
    throw error;
  }
};

const assertOwnership = async (id, userId) => {
  const income = await appDataSource
    .getRepository("Income")
    .findOne({ where: { id }, relations: ["earned"] });
  if (!income) throw new Error("Income doesn't exist!");
  if (income.earned.id !== Number(userId)) {
    const error = new Error("Forbidden");
    error.statusCode = 403;
    throw error;
  }
  return income;
};

const updateIncome = async (id, userId, name, amount, type, receivedDate) => {
  try {
    id = Number(id);
    await assertOwnership(id, userId);
    await appDataSource.getRepository("Income").update({ id }, { name, amount, type, receivedDate });
    return appDataSource.getRepository("Income").findOneBy({ id });
  } catch (error) {
    throw error;
  }
};

const deleteIncome = async (id, userId) => {
  try {
    id = Number(id);
    const income = await assertOwnership(id, userId);
    await appDataSource.getRepository("Income").remove(income);
  } catch (error) {
    throw error;
  }
};

const getIncome = async (id, userId) => {
  try {
    id = Number(id);
    return await assertOwnership(id, userId);
  } catch (error) {
    throw error;
  }
};

module.exports = { createIncome, updateIncome, deleteIncome, getIncome };
