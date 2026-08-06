const { body, validationResult } = require("express-validator");

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });
  next();
};

const loginRules = [
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

const signupRules = [
  body("username").trim().isLength({ min: 2, max: 50 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

const expenseRules = [
  body("name").trim().isLength({ min: 1, max: 100 }),
  body("amount").isFloat({ min: 0.01 }),
  body("type").isIn(["groceries", "entertainment", "utilities", "transportation", "medical", "education", "other"]),
  body("expenseDate").isISO8601(),
];

const incomeRules = [
  body("name").trim().isLength({ min: 1, max: 100 }),
  body("amount").isFloat({ min: 0.01 }),
  body("type").isIn(["regular", "one-time", "passive"]),
  body("receivedDate").isISO8601(),
];

const savingRules = [
  body("name").trim().isLength({ min: 1, max: 100 }),
  body("targetAmount").isFloat({ min: 0.01 }),
  body("deadline")
    .isISO8601()
    .custom((value) => new Date(value) > new Date())
    .withMessage("Deadline must be in the future"),
];

const updateUserRules = [
  body("name").trim().isLength({ min: 2, max: 50 }),
  body("email").isEmail().normalizeEmail(),
];

module.exports = {
  handleValidation,
  loginRules,
  signupRules,
  expenseRules,
  incomeRules,
  savingRules,
  updateUserRules,
};
