import React from "react";
import { Button, Form, Grid, Input, theme, Typography, message } from "antd";
import { LockOutlined, MailOutlined, UserAddOutlined, LockFilled, GoogleOutlined } from "@ant-design/icons";
import { useGoogleLogin } from "@react-oauth/google";
import apiClient from "../../api/client";
import logo from "../../images/logo.png";
import backgroundImage from "../../images/background.png";
import { useNavigate } from "react-router-dom";

const { useToken } = theme;
const { useBreakpoint } = Grid;
const { Text, Title, Link } = Typography;

function Signup() {
  const navigate = useNavigate();
  const { token } = useToken();
  const screens = useBreakpoint();
  const [form] = Form.useForm();

  const googleSignup = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await apiClient.post("/user/oauth/register", {
          idToken: tokenResponse.access_token,
        });
        if (res.data.error) throw new Error(res.data.error);
        message.success("Signup Success!");
        navigate(`/user/dashboard/${res.data.user.id}`);
      } catch (error) {
        message.error(error.response?.data?.error || error.message);
      }
    },
    onError: () => message.error("Google signup failed"),
  });

  const onFinish = async (values) => {
    if (values.confirmPassword !== values.password) {
      message.error("Password and Confirm Password don't match!");
      return;
    }
    const { confirmPassword, ...data } = values;
    try {
      const response = await apiClient.post("/user/signup", data);
      if (response.data.error) throw new Error(response.data.error);
      message.success("Signup Success!");
      form.resetFields();
      navigate(`/user/dashboard/${response.data.user.id}`);
    } catch (error) {
      message.error(error.response?.data?.error || error.message);
    }
  };

  const styles = {
    section: {
      display: "flex",
      minHeight: "100vh",
      backgroundImage:
        "linear-gradient(45deg, hsl(240, 46%, 95%) 0%, hsl(304, 30%, 94%) 10%, hsl(347, 49%, 95%) 20%, hsl(11, 49%, 95%) 30%, hsl(30, 35%, 94%) 40%, hsl(60, 16%, 94%) 50%, hsl(41, 19%, 94%) 60%, hsl(29, 19%, 94%) 70%, hsl(20, 15%, 94%) 80%, hsl(11, 10%, 93%) 90%, hsl(0, 6%, 93%) 100%)",
    },
    formContainer: {
      flex: 1,
      padding: "50px",
      backgroundImage:
        "linear-gradient(45deg, hsl(240, 46%, 95%) 0%, hsl(304, 30%, 94%) 10%, hsl(347, 49%, 95%) 20%, hsl(11, 49%, 95%) 30%, hsl(30, 35%, 94%) 40%, hsl(60, 16%, 94%) 50%, hsl(41, 19%, 94%) 60%, hsl(29, 19%, 94%) 70%, hsl(20, 15%, 94%) 80%, hsl(11, 10%, 93%) 90%, hsl(0, 6%, 93%) 100%)",
      borderRadius: "18px",
    },
    imageContainer: {
      flex: 1,
      backgroundImage: `url(${backgroundImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "18px",
    },
    form: { maxWidth: "400px", margin: "0 auto" },
    header: { marginBottom: token.marginXL, textAlign: "center" },
    text: { color: "black" },
    title: {
      color: "black",
      fontSize: screens.md ? token.fontSizeHeading2 : token.fontSizeHeading3,
    },
  };

  return (
    <section style={styles.section}>
      <style>{`.place-holder input::placeholder { color: #787676; opacity: 1; }`}</style>
      <div style={styles.formContainer}>
        <div style={styles.form}>
          <div style={styles.header}>
            <img src={logo} alt="logo" style={{ width: "140px", height: "140px" }} />
            <Title level={2} style={styles.title}>Sign Up</Title>
            <Text style={styles.text}>
              Welcome to Budget Tracker App! Please enter your details below to sign up.
            </Text>
          </div>
          <Form
            form={form}
            name="signup"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            layout="vertical"
            requiredMark="optional"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: "Please input your username properly!" }]}
            >
              <Input
                prefix={<UserAddOutlined style={{ color: "rgba(0,0,0,.80)" }} />}
                placeholder="John Doe"
                style={{ borderColor: "#4D4B4B" }}
                className="place-holder"
              />
            </Form.Item>
            <Form.Item
              name="email"
              rules={[{ type: "email", required: true, message: "Please input your email properly!" }]}
            >
              <Input
                prefix={<MailOutlined style={{ color: "rgba(0,0,0,.80)" }} />}
                placeholder="johndoe123@example.com"
                style={{ borderColor: "#4D4B4B" }}
                className="place-holder"
              />
            </Form.Item>
            <Form.Item
              name="password"
              rules={[{ required: true, message: "Please input your Password!" }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: "rgba(0,0,0,.80)" }} />}
                placeholder="Password"
                style={{ borderColor: "#4D4B4B" }}
                className="place-holder"
              />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              rules={[{ required: true, message: "Please confirm your Password!" }]}
            >
              <Input.Password
                prefix={<LockFilled style={{ color: "rgba(0,0,0,.80)" }} />}
                placeholder="Confirm Password"
                style={{ borderColor: "#4D4B4B" }}
                className="place-holder"
              />
            </Form.Item>
            <Form.Item style={{ marginBottom: "0px" }}>
              <Button block type="primary" htmlType="submit">Signup</Button>
              <Button
                block
                type="default"
                icon={<GoogleOutlined />}
                style={{ marginTop: "5px" }}
                onClick={() => googleSignup()}
              >
                Sign up with Google
              </Button>
              <div style={{ marginTop: "16px", textAlign: "center" }}>
                <Text>Already have an account? </Text>
                <Link href="/user/login">Sign in now</Link>
              </div>
            </Form.Item>
          </Form>
        </div>
      </div>
      <div style={styles.imageContainer}></div>
    </section>
  );
}

export default Signup;
