require("dotenv").config();
const dbConnect = require("typeorm");

const appDataSource = new dbConnect.DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: false,
  logging: process.env.NODE_ENV !== "production",
  entities: ["src/models/*.js"],
  migrations: ["src/migrations/*.js"],
});

module.exports = appDataSource;
