import React, { useEffect, useState } from "react";
import {
  Card,
  Statistic,
  Row,
  Col,
  Divider,
  Progress,
  message,
  Carousel,
  Spin,
} from "antd";
import {
  WalletOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import { useParams } from "react-router-dom";
import apiClient from "../../api/client";
import Navbar from "../Others/Navbar";
import "../../styles/Dashboard.css";
import "../../styles/Carousel.css";
import IncomeTable from "../Income/IncomeTable";
import ExpenseTable from "../Expense/ExpenseTable";
import SavingTable from "../Saving/SavingTable";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const Dashboard = () => {
  const { id } = useParams();
  const [userName, setUserName] = useState("");
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalIncomeMonth, setTotalIncomeMonth] = useState(0);
  const [totalExpensesMonth, setTotalExpensesMonth] = useState(0);
  const [savingGoals, setSavingGoals] = useState(null);

  const buildSavingGoals = (saving) =>
    saving.map((s) => ({
      name: s.name,
      savingsPercentage:
        s.totalIncome && s.totalExpense
          ? (((s.totalIncome - s.totalExpense) / parseFloat(s.targetAmount)) * 100).toFixed(0)
          : 0,
      isGoalAchieved:
        s.totalIncome &&
        s.totalExpense &&
        s.totalIncome - s.totalExpense >= s.targetAmount &&
        Math.ceil((new Date(s.deadline) - new Date()) / (1000 * 60 * 60 * 24)) >= 0,
      targetAmount: parseFloat(s.targetAmount),
      totalSavedAmount:
        s.totalIncome && s.totalExpense && s.totalIncome - s.totalExpense >= 0
          ? s.totalIncome - s.totalExpense
          : 0,
      remainingDays: Math.max(
        0,
        Math.ceil((new Date(s.deadline) - new Date()) / (1000 * 60 * 60 * 24))
      ),
    }));

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [numbersRes, monthRes, savingRes] = await Promise.all([
          apiClient.get(`/user/get-numbers/${id}`),
          apiClient.get(`/user/get-numbers-month/${id}`),
          apiClient.get(`/user/get-saving/${id}`),
        ]);

        const { numbers } = numbersRes.data;
        setUserName(numbers.name);
        setTotalIncome(parseFloat(numbers.income_amount || 0));
        setTotalExpenses(parseFloat(numbers.expense_amount || 0));

        const { numbers: monthNumbers } = monthRes.data;
        setTotalIncomeMonth(parseFloat(monthNumbers.income_amount || 0));
        setTotalExpensesMonth(parseFloat(monthNumbers.expense_amount || 0));

        setSavingGoals(buildSavingGoals(savingRes.data.saving));
      } catch (error) {
        message.error(error.response?.data?.error || error.message);
        setSavingGoals([]);
      }
    };
    fetchAll();
  }, [id]);

  const incomePercentage = totalIncome + totalExpenses > 0
    ? (totalIncome / (totalIncome + totalExpenses)) * 100
    : 0;
  const expensesPercentage = totalIncome + totalExpenses > 0
    ? (totalExpenses / (totalIncome + totalExpenses)) * 100
    : 0;

  if (savingGoals === null) {
    return (
      <div style={{ display: "flex", justifyContent: "center", marginTop: "20vh" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <>
      <Navbar name={userName} selectedValue="1" />
      <div className="dashboard-container" style={{ marginTop: "15px" }}>
        <Divider orientation="center" style={{ color: "#1890ff", fontSize: "30px" }}>
          {monthNames[new Date().getMonth()]}, {new Date().getFullYear()}
        </Divider>
        <Row gutter={[16, 16]} justify="center">
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card className="dashboard-card" style={{ background: "#1890ff", color: "#ffffff" }}>
              <Statistic
                title="Current Balance"
                value={totalIncomeMonth - totalExpensesMonth}
                prefix={<DollarOutlined style={{ fontSize: "24px" }} />}
                valueStyle={{ fontSize: "24px" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card className="dashboard-card" style={{ background: "#52c41a", color: "#ffffff" }}>
              <Statistic
                title="Total Income"
                value={totalIncomeMonth}
                prefix={<ArrowUpOutlined style={{ fontSize: "24px" }} />}
                valueStyle={{ fontSize: "24px" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card className="dashboard-card" style={{ background: "#f5222d", color: "#ffffff" }}>
              <Statistic
                title="Total Expenses"
                value={totalExpensesMonth}
                prefix={<ArrowDownOutlined style={{ fontSize: "24px" }} />}
                valueStyle={{ fontSize: "24px" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card className="dashboard-card" style={{ background: "#faad14", color: "#ffffff" }}>
              <Statistic
                title="Total Savings"
                value={totalIncomeMonth - totalExpensesMonth}
                prefix={<WalletOutlined style={{ fontSize: "24px" }} />}
                valueStyle={{ fontSize: "24px" }}
              />
            </Card>
          </Col>
        </Row>
        <Divider orientation="center" style={{ color: "#1890ff" }}>All Time</Divider>
        <Row gutter={[16, 16]} justify="center">
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card className="dashboard-card" style={{ background: "#1890ff", color: "#ffffff" }}>
              <Statistic
                title="Current Balance"
                value={totalIncome - totalExpenses}
                prefix={<DollarOutlined style={{ fontSize: "24px" }} />}
                valueStyle={{ fontSize: "24px" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card className="dashboard-card" style={{ background: "#52c41a", color: "#ffffff" }}>
              <Statistic
                title="Total Income"
                value={totalIncome}
                prefix={<ArrowUpOutlined style={{ fontSize: "24px" }} />}
                valueStyle={{ fontSize: "24px" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card className="dashboard-card" style={{ background: "#f5222d", color: "#ffffff" }}>
              <Statistic
                title="Total Expenses"
                value={totalExpenses}
                prefix={<ArrowDownOutlined style={{ fontSize: "24px" }} />}
                valueStyle={{ fontSize: "24px" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card className="dashboard-card" style={{ background: "#faad14", color: "#ffffff" }}>
              <Statistic
                title="Savings"
                value={totalIncome - totalExpenses}
                prefix={<WalletOutlined style={{ fontSize: "24px" }} />}
                valueStyle={{ fontSize: "24px" }}
              />
            </Card>
          </Col>
        </Row>
        <Divider orientation="center" style={{ color: "#1890ff" }}>Budget Overview</Divider>
        <Row gutter={[16, 16]} style={{ height: "100%" }}>
          <Col span={12}>
            <Card className="dashboard-card">
              <h3>Income vs Expenses</h3>
              <Progress
                type="circle"
                percent={incomePercentage}
                format={() => "Income"}
                size={150}
                strokeWidth={10}
                strokeColor="#52c41a"
                trailColor="#f0f0f0"
              />
              <Progress
                type="circle"
                percent={expensesPercentage}
                format={() => "Expenses"}
                style={{ marginLeft: "20px" }}
                size={150}
                strokeWidth={10}
                strokeColor="#f5222d"
                trailColor="#f0f0f0"
              />
            </Card>
          </Col>
          <Col span={12}>
            {savingGoals.length > 0 ? (
              <Carousel
                autoplay
                dotPosition="bottom"
                autoplaySpeed={3000}
                style={{
                  backgroundColor: "white",
                  borderRadius: "10px",
                  paddingLeft: "10px",
                  paddingBottom: "8px",
                  height: "100%",
                }}
              >
                {savingGoals.map((goal, index) => (
                  <div key={index} style={{ height: "100%" }}>
                    <h3>Saving Goal Progress</h3>
                    <h4>{goal.name}</h4>
                    <Progress
                      percent={goal.savingsPercentage}
                      status={goal.savingsPercentage >= 100 ? "success" : "normal"}
                      strokeWidth={20}
                    />
                    <p>
                      {goal.isGoalAchieved ? (
                        "Congratulations! You've achieved your saving goal."
                      ) : (
                        <>
                          You're making progress towards your saving goal.{" "}
                          <br />
                          You need to save{" "}
                          <Statistic
                            value={goal.targetAmount - goal.totalSavedAmount}
                            prefix={<DollarOutlined style={{ fontSize: "13px" }} />}
                            valueStyle={{ fontSize: "13px" }}
                          />{" "}
                          more to achieve your goal by the deadline.
                          <br />
                          You have {goal.remainingDays} days left until the deadline.
                        </>
                      )}
                    </p>
                  </div>
                ))}
              </Carousel>
            ) : (
              <>
                <h3>Saving Goal Progress</h3>
                <p>No Data Available</p>
              </>
            )}
          </Col>
        </Row>
        <Divider orientation="center" style={{ color: "#1890ff" }}>Income History</Divider>
        <Row gutter={[16, 16]} justify="center">
          <Col span={24}><IncomeTable /></Col>
        </Row>
        <Divider orientation="center" style={{ color: "#1890ff" }}>Expenses History</Divider>
        <Row gutter={[16, 16]} justify="center">
          <Col span={24}><ExpenseTable /></Col>
        </Row>
        <Divider orientation="center" style={{ color: "#1890ff" }}>Savings History</Divider>
        <Row gutter={[16, 16]} justify="center">
          <Col span={24}><SavingTable /></Col>
        </Row>
      </div>
    </>
  );
};

export default Dashboard;
