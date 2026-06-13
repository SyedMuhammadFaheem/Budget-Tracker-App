import React, { useState, useEffect } from "react";
import { Table, Button, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import apiClient from "../../api/client";

function ExpenseTable() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState([]);

  useEffect(() => {
    const getExpense = async () => {
      try {
        const response = await apiClient.get(`/user/get-expense/${id}`);
        if (response.data.error) throw new Error(response.data.error);
        setData(response.data.expense);
      } catch (error) {
        message.error(error.response?.data?.error || error.message);
      }
    };
    getExpense();
  }, [id]);

  const deleteExpense = async (expenseId) => {
    try {
      await apiClient.delete(`/expense/delete-expense/${expenseId}`);
      message.success("Expense deleted");
      setData((prev) => prev.filter((item) => item.id !== expenseId));
    } catch (error) {
      message.error(error.response?.data?.error || error.message);
    }
  };

  const expenseColumns = [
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
        { text: "Groceries", value: "groceries" },
        { text: "Entertainment", value: "entertainment" },
        { text: "Utilities", value: "utilities" },
        { text: "Transportation", value: "transportation" },
        { text: "Medical", value: "medical" },
        { text: "Education", value: "education" },
        { text: "Other", value: "other" },
      ],
      onFilter: (value, record) => record.type === value,
    },
    {
      title: "Expense Date",
      dataIndex: "expenseDate",
      key: "expenseDate",
      align: "center",
      sorter: (a, b) => new Date(a.expenseDate) - new Date(b.expenseDate),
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
            aria-label="Delete expense"
            onClick={() => deleteExpense(record.id)}
          />
          <Button
            type="link"
            icon={<EditOutlined />}
            aria-label="Edit expense"
            onClick={() => navigate(`/user/edit-expenses/${id}/${record.id}`)}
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
        onClick={() => navigate(`/user/add-new-expense/${id}`)}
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
        Add New Expense
      </Button>
      <Table columns={expenseColumns} dataSource={data} rowKey="id" pagination={false} />
    </>
  );
}

export default ExpenseTable;
