import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { Spin } from "antd";
import apiClient from "../api/client";

function PrivateRoute() {
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    apiClient
      .get("/user/me")
      .then(() => setAuth(true))
      .catch(() => setAuth(false));
  }, []);

  if (auth === null) {
    return (
      <div style={{ display: "flex", justifyContent: "center", marginTop: "20vh" }}>
        <Spin size="large" />
      </div>
    );
  }

  return auth ? <Outlet /> : <Navigate to="/user/login" replace />;
}

export default PrivateRoute;
