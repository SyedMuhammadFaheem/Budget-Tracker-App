import React, { useState, useEffect } from "react";
import { Table, Button, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import apiClient from "../../api/client";

function SavingTable() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState([]);

  useEffect(() => {
    const getSaving = async () => {
      try {
        const response = await apiClient.get(`/user/get-saving/${id}`);
        if (response.data.error) throw new Error(response.data.error);
        setData(response.data.saving);
      } catch (error) {
        message.error(error.response?.data?.error || error.message);
      }
    };
    getSaving();
  }, [id]);

  const deleteSaving = async (savingId) => {
    try {
      await apiClient.delete(`/saving/delete-saving/${savingId}`);
      message.success("Saving deleted");
      setData((prev) => prev.filter((item) => item.id !== savingId));
    } catch (error) {
      message.error(error.response?.data?.error || error.message);
    }
  };

  const savingColumns = [
    { title: "ID", dataIndex: "id", key: "id", align: "center" },
    { title: "Name", dataIndex: "name", key: "name", align: "center" },
    {
      title: "Target Amount",
      dataIndex: "targetAmount",
      key: "targetAmount",
      align: "center",
      sorter: (a, b) => a.targetAmount - b.targetAmount,
    },
    {
      title: "Deadline",
      dataIndex: "deadline",
      key: "deadline",
      align: "center",
      sorter: (a, b) => new Date(a.deadline) - new Date(b.deadline),
    },
    {
      title: "Action",
      key: "action",
      align: "center",
      render: (_, record) => (
        <span>
          <Button
            type="link"
            icon={<DeleteOutlined />}
            aria-label="Delete saving goal"
            onClick={() => deleteSaving(record.id)}
          />
          <Button
            type="link"
            icon={<EditOutlined />}
            aria-label="Edit saving goal"
            onClick={() => navigate(`/user/edit-savings/${id}/${record.id}`)}
          />
        </span>
      ),
    },
  ];

  return (
    <>
      <Button
        type="primary"
        size="large"
        icon={<PlusOutlined />}
        onClick={() => navigate(`/user/add-new-saving/${id}`)}
        style={{
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          margin: "8px 0 8px 8px",
          borderRadius: "4px",
          width: "fit-content",
          padding: "0 12px",
        }}
      >
        Add New Saving
      </Button>
      <Table columns={savingColumns} dataSource={data} rowKey="id" pagination={false} />
    </>
  );
}

export default SavingTable;
