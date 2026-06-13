const appDataSource = require("../config/db");

const createIncome = async (id, name, amount, type, receivedDate) => {
  try {
    const earnedId = Number(id);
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

const updateIncome = async (id, name, amount, type, receivedDate) => {
  try {
    id = Number(id);
    const income = await appDataSource.getRepository("Income").findOneBy({ id });
    if (!income) throw new Error("Income doesn't exist!");
    await appDataSource.getRepository("Income").update({ id }, { name, amount, type, receivedDate });
    return appDataSource.getRepository("Income").findOneBy({ id });
  } catch (error) {
    throw error;
  }
};

const deleteIncome = async (id) => {
  try {
    id = Number(id);
    const income = await appDataSource.getRepository("Income").findOneBy({ id });
    if (!income) throw new Error("Income doesn't exist!");
    await appDataSource.getRepository("Income").remove(income);
  } catch (error) {
    throw error;
  }
};

const getIncome = async (id) => {
  try {
    id = Number(id);
    const income = await appDataSource.getRepository("Income").findOneBy({ id });
    if (!income) throw new Error("Income doesn't exist!");
    return income;
  } catch (error) {
    throw error;
  }
};

module.exports = { createIncome, updateIncome, deleteIncome, getIncome };
