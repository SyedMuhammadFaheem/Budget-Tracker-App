const appDataSource = require("../config/db");

const getUserDetails = async (id) => {
  id = Number(id);
  const user = await appDataSource.getRepository("User").findOneBy({ id });
  if (!user) throw new Error("User doesn't exist!");
  return user;
};

const updateUserDetails = async (id, name, email) => {
  id = Number(id);
  const user = await appDataSource.getRepository("User").findOneBy({ id });
  if (!user) throw new Error("User doesn't exist!");
  await appDataSource.getRepository("User").update({ id }, { name, email });
  return appDataSource.getRepository("User").findOneBy({ id });
};

const getNumbers = async (id) => {
  id = Number(id);
  const user = appDataSource.getRepository("User");
  const [incomeNumbers, expenseNumbers, userDetails] = await Promise.all([
    user
      .createQueryBuilder("user")
      .innerJoin("user.incomes", "income", "income.earned = user.id")
      .select(["SUM(income.amount) AS income_amount"])
      .where("user.id = :id", { id })
      .getRawOne(),
    user
      .createQueryBuilder("user")
      .innerJoin("user.expenses", "expense", "expense.spentBy = user.id")
      .select(["SUM(expense.amount) AS expense_amount"])
      .where("user.id = :id", { id })
      .getRawOne(),
    user
      .createQueryBuilder("user")
      .select(["user.name AS name"])
      .where("user.id = :id", { id })
      .getRawOne(),
  ]);
  return { ...userDetails, ...incomeNumbers, ...expenseNumbers };
};

const getNumbersMonth = async (id) => {
  id = Number(id);
  const user = appDataSource.getRepository("User");
  const [incomeNumbers, expenseNumbers, userDetails] = await Promise.all([
    user
      .createQueryBuilder("user")
      .innerJoin("user.incomes", "income", "income.earned = user.id")
      .select(["SUM(income.amount) AS income_amount"])
      .where("user.id = :id", { id })
      .andWhere("DATE_TRUNC('month', income.receivedDate) = DATE_TRUNC('month', CURRENT_DATE)")
      .getRawOne(),
    user
      .createQueryBuilder("user")
      .innerJoin("user.expenses", "expense", "expense.spentBy = user.id")
      .select(["SUM(expense.amount) AS expense_amount"])
      .where("user.id = :id", { id })
      .andWhere("DATE_TRUNC('month', expense.expenseDate) = DATE_TRUNC('month', CURRENT_DATE)")
      .getRawOne(),
    user
      .createQueryBuilder("user")
      .select(["user.name AS name"])
      .where("user.id = :id", { id })
      .getRawOne(),
  ]);
  return { ...userDetails, ...incomeNumbers, ...expenseNumbers };
};

const getIncome = async (id) => {
  id = Number(id);
  const income = await appDataSource
    .getRepository("User")
    .createQueryBuilder("user")
    .innerJoin("user.incomes", "income", "income.earned = user.id")
    .select(["income.id, income.name, income.amount, income.type, income.receivedDate"])
    .where("user.id = :id", { id })
    .getRawMany();
  return income;
};

const getExpense = async (id) => {
  id = Number(id);
  const expense = await appDataSource
    .getRepository("User")
    .createQueryBuilder("user")
    .innerJoin("user.expenses", "expense", "expense.spentBy = user.id")
    .select(["expense.id, expense.name, expense.amount, expense.type, expense.expenseDate"])
    .where("user.id = :id", { id })
    .getRawMany();
  return expense;
};

const getSaving = async (id) => {
  id = Number(id);
  const savings = await appDataSource
    .getRepository("User")
    .createQueryBuilder("user")
    .innerJoin("user.savings", "saving", "saving.savedBy = user.id")
    .select(["saving.id, saving.name, saving.targetAmount, saving.deadline"])
    .where("user.id = :id", { id })
    .getRawMany();

  if (!savings.length) return savings;

  const results = await Promise.all(
    savings.map(async (s) => {
      const fromDate = new Date();
      const toDate = new Date(s.deadline);
      const [incomeRow, expenseRow] = await Promise.all([
        appDataSource
          .getRepository("Income")
          .createQueryBuilder("income")
          .select("SUM(income.amount)", "totalIncome")
          .where(
            "income.earned = :userId AND income.receivedDate BETWEEN :fromDate AND :toDate",
            { userId: id, fromDate, toDate }
          )
          .getRawOne(),
        appDataSource
          .getRepository("Expense")
          .createQueryBuilder("expense")
          .select("SUM(expense.amount)", "totalExpense")
          .where(
            "expense.spentBy = :userId AND expense.expenseDate BETWEEN :fromDate AND :toDate",
            { userId: id, fromDate, toDate }
          )
          .getRawOne(),
      ]);
      return { ...s, ...incomeRow, ...expenseRow };
    })
  );
  return results;
};

module.exports = {
  getUserDetails,
  updateUserDetails,
  getNumbers,
  getIncome,
  getExpense,
  getSaving,
  getNumbersMonth,
};
