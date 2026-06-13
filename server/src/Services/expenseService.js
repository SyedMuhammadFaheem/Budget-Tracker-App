const appDataSource = require("../config/db");

const createExpense = async (id, name, amount, type, expenseDate) => {
  try {
    const spentById = Number(id);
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

const updateExpense = async (id, name, amount, type, expenseDate) => {
  try {
    id = Number(id);
    const expense = await appDataSource.getRepository("Expense").findOneBy({ id });
    if (!expense) throw new Error("Expense doesn't exist!");
    await appDataSource.getRepository("Expense").update({ id }, { name, amount, type, expenseDate });
    return appDataSource.getRepository("Expense").findOneBy({ id });
  } catch (error) {
    throw error;
  }
};

const deleteExpense = async (id) => {
  try {
    id = Number(id);
    const expense = await appDataSource.getRepository("Expense").findOneBy({ id });
    if (!expense) throw new Error("Expense doesn't exist!");
    await appDataSource.getRepository("Expense").remove(expense);
  } catch (error) {
    throw error;
  }
};

const getExpense = async (id) => {
  try {
    id = Number(id);
    const expense = await appDataSource.getRepository("Expense").findOneBy({ id });
    if (!expense) throw new Error("Expense doesn't exist!");
    return expense;
  } catch (error) {
    throw error;
  }
};

module.exports = { createExpense, updateExpense, deleteExpense, getExpense };
