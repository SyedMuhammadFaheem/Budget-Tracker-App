import React, { useEffect, useState } from "react";
import { Table, Button, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import apiClient from "../../api/client";

function IncomeTable() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState([]);

  useEffect(() => {
    const getIncome = async () => {
      try {
        const response = await apiClient.get(`/user/get-income/${id}`);
        if (response.data.error) throw new Error(response.data.error);
        setData(response.data.income);
      } catch (error) {
        message.error(error.response?.data?.error || error.message);
      }
    };
    getIncome();
  }, [id]);

  const deleteIncome = async (incomeId) => {
    try {
      await apiClient.delete(`/income/delete-income/${incomeId}`);
      message.success("Income deleted");
      setData((prev) => prev.filter((item) => item.id !== incomeId));
    } catch (error) {
      message.error(error.response?.data?.error || error.message);
    }
  };

  const incomeColumns = [
    { title: "ID", dataIndex: "id", key: "id", align: "center" },
    { title: "Name", dataIndex: "name", key: "name", align: "center" },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      align: "center",
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      align: "center",
      filters: [
        { text: "Regular", value: "regular" },
        { text: "One-time", value: "one-time" },
        { text: "Passive", value: "passive" },
      ],
      onFilter: (value, record) => record.type === value,
    },
    {
      title: "Received Date",
      dataIndex: "receivedDate",
      key: "receivedDate",
      align: "center",
      sorter: (a, b) => new Date(a.receivedDate) - new Date(b.receivedDate),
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
            aria-label="Delete income"
            onClick={() => deleteIncome(record.id)}
          />
          <Button
            type="link"
            icon={<EditOutlined />}
            aria-label="Edit income"
            onClick={() => navigate(`/user/edit-incomes/${id}/${record.id}`)}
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
        onClick={() => navigate(`/user/add-new-income/${id}`)}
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
        Add New Income
      </Button>
      <Table columns={incomeColumns} dataSource={data} rowKey="id" pagination={false} />
    </>
  );
}

export default IncomeTable;
