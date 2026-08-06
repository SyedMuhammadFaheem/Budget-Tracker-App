const appDataSource = require("../config/db");

const createExpense = async (userId, name, amount, type, expenseDate) => {
  try {
    const spentById = Number(userId);
    const incomeNumbers = await appDataSource
      .getRepository("User")
      .createQueryBuilder("user")
      .innerJoin("user.incomes", "income", "income.earned = user.id")
      .select(["SUM(income.amount) AS income_amount"])
      .where("user.id = :id", { id: spentById })
      .getRawOne();
    if (!incomeNumbers.income_amount || Number(incomeNumbers.income_amount) < Number(amount)) {
      throw new Error("Expense cannot be added since there is insufficient income!");
    }
    const saved = await appDataSource.getRepository("Expense").save({
      name,
      amount,
      type,
      expenseDate,
      spentBy: { id: spentById },
    });
    return saved;
  } catch (error) {
    throw error;
  }
};

const assertOwnership = async (id, userId) => {
  const expense = await appDataSource
    .getRepository("Expense")
    .findOne({ where: { id }, relations: ["spentBy"] });
  if (!expense) throw new Error("Expense doesn't exist!");
  if (expense.spentBy.id !== Number(userId)) {
    const error = new Error("Forbidden");
    error.statusCode = 403;
    throw error;
  }
  return expense;
};

const updateExpense = async (id, userId, name, amount, type, expenseDate) => {
  try {
    id = Number(id);
    await assertOwnership(id, userId);
    await appDataSource.getRepository("Expense").update({ id }, { name, amount, type, expenseDate });
    return appDataSource.getRepository("Expense").findOneBy({ id });
  } catch (error) {
    throw error;
  }
};

const deleteExpense = async (id, userId) => {
  try {
    id = Number(id);
    const expense = await assertOwnership(id, userId);
    await appDataSource.getRepository("Expense").remove(expense);
  } catch (error) {
    throw error;
  }
};

const getExpense = async (id, userId) => {
  try {
    id = Number(id);
    return await assertOwnership(id, userId);
  } catch (error) {
    throw error;
  }
};

module.exports = { createExpense, updateExpense, deleteExpense, getExpense };
