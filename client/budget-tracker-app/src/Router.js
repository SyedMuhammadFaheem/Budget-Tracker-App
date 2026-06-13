import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Spin } from "antd";
import PrivateRoute from "./components/PrivateRoute";

const Login = lazy(() => import("./pages/Register/Login"));
const Signup = lazy(() => import("./pages/Register/Signup"));
const Dashboard = lazy(() => import("./pages/User/Dashboard"));
const EditUserDetails = lazy(() => import("./pages/User/EditUserDetails"));
const EditExpenses = lazy(() => import("./pages/Expense/EditExpenses"));
const AddExpenses = lazy(() => import("./pages/Expense/AddExpenses"));
const AddIncome = lazy(() => import("./pages/Income/AddIncome"));
const EditSavings = lazy(() => import("./pages/Saving/EditSavings"));
const AddSaving = lazy(() => import("./pages/Saving/AddSaving"));
const EditIncomes = lazy(() => import("./pages/Income/EditIncomes"));
const NotFound = lazy(() => import("./pages/Others/NotFound"));
const LandingPage = lazy(() => import("./pages/Others/LandingPage"));

const fallback = (
  <div style={{ display: "flex", justifyContent: "center", marginTop: "20vh" }}>
    <Spin size="large" />
  </div>
);

function Router() {
  return (
    <BrowserRouter>
      <Suspense fallback={fallback}>
        <Routes>
          <Route element={<PrivateRoute />}>
            <Route path="/user/dashboard/:id" element={<Dashboard />} />
            <Route path="/user/edit-user-profile/:id" element={<EditUserDetails />} />
            <Route path="/user/edit-expenses/:id/:expenseId" element={<EditExpenses />} />
            <Route path="/user/edit-savings/:id/:savingId" element={<EditSavings />} />
            <Route path="/user/edit-incomes/:id/:incomeId" element={<EditIncomes />} />
            <Route path="/user/add-new-expense/:id" element={<AddExpenses />} />
            <Route path="/user/add-new-income/:id" element={<AddIncome />} />
            <Route path="/user/add-new-saving/:id" element={<AddSaving />} />
          </Route>
          <Route path="/user/login" element={<Login />} />
          <Route path="/user/signup" element={<Signup />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default Router;
