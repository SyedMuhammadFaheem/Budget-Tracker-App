import React, { useEffect, useState } from "react";
import { Form, Input, Button, Row, Col, Divider, message } from "antd";
import { EditOutlined, SaveOutlined, CloseOutlined } from "@ant-design/icons";
import "../../styles/EditUserDetails.css";
import apiClient from "../../api/client";
import Navbar from "../Others/Navbar";
import { useNavigate, useParams } from "react-router-dom";

const EditUserDetails = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [isEditing, setIsEditing] = useState(false);
  const { id } = useParams();
  const [userData, setUserData] = useState(null);

  const handleEdit = () => {
    setIsEditing(true);
    form.setFieldsValue(userData);
  };

  const handleCancel = () => {
    setIsEditing(false);
    form.resetFields();
  };

  const handleSave = async (values) => {
    try {
      const { name, email } = values;
      const response = await apiClient.put(`/user/update-user-details/${id}`, { name, email });
      if (response.data.error) throw new Error(response.data.error);
      message.success("User Updated");
      navigate(`/user/dashboard/${id}`);
    } catch (error) {
      message.error(error.response?.data?.error || error.message);
    }
    setIsEditing(false);
  };

  useEffect(() => {
    const getUserDetails = async () => {
      try {
        const response = await apiClient.get(`/user/get-user-details/${id}`);
        if (response.data.error) throw new Error(response.data.error);
        const { password, ...safeData } = response.data.user;
        setUserData(safeData);
      } catch (error) {
        message.error(error.response?.data?.error || error.message);
      }
    };
    getUserDetails();
  }, [id]);

  if (userData === null) return null;

  return (
    <>
      <Navbar selectedValue="2" />
      <Divider orientation="center" style={{ color: "#1890ff" }}>Edit Profile</Divider>
      <div className="edit-user-details-container" style={{ marginTop: "20px" }}>
        <Form
          form={form}
          onFinish={handleSave}
          layout="vertical"
          initialValues={userData}
        >
          <Row gutter={[16, 16]} justify="center">
            <Col span={24}>
              <Form.Item
                label="Name"
                name="name"
                rules={[{ required: true, message: "Please enter a name!" }]}
              >
                <Input disabled={!isEditing} prefix={<EditOutlined />} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Please enter an email!" },
                  { type: "email", message: "Please enter a valid email address!" },
                ]}
              >
                <Input disabled={!isEditing} prefix={<EditOutlined />} />
              </Form.Item>
            </Col>
            <Col span={24} className="edit-user-details-btn-container">
              {isEditing ? (
                <div className="edit-user-details-btn-group">
                  <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>Save</Button>
                  <Button onClick={handleCancel} icon={<CloseOutlined />}>Cancel</Button>
                </div>
              ) : (
                <Button type="primary" onClick={handleEdit}>Edit Profile</Button>
              )}
            </Col>
          </Row>
        </Form>
      </div>
    </>
  );
};

export default EditUserDetails;
