import React, { useState, useMemo, useRef } from "react";
import {
  Form,
  Input,
  Button,
  Table,
  Card,
  Select,
  Popconfirm,
  message,
} from "antd";
import { v4 as uuid } from "uuid";
import axios from "axios";
import debounce from "lodash/debounce";

const API = "http://localhost:5000/api/users";

const Project = () => {
  const [projectInput, setProjectInput] = useState({
    id: uuid(),
    name: "",
    developer: [],
  });
  const [projectUser, setProjectUser] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const cancelRef = useRef(null);

  const debouncedSearch = useMemo(
    () =>
      debounce(async (name) => {
        if (!name) return setFilteredUsers([]);

        if (cancelRef.current) cancelRef.current.cancel("New search");
        cancelRef.current = axios.CancelToken.source();

        try {
          const res = await axios.get(`${API}/search`, {
            params: { searchName: name },
            cancelToken: cancelRef.current.token,
          });

          const users = res.data.rows || [];

          const options = users.length
            ? users.map((u) => ({ label: u.name, value: u.name }))
            : [{ label: "Not Found", value: "Not Found", disabled: true }];

          setFilteredUsers(options);
        } catch (err) {
          if (!axios.isCancel(err)) console.error(err);
        }
      }, 800),
    []
  );

  const handleSubmit = () => {
    if (!projectInput.name) return message.warning("Project name required!");
    if (!projectInput.developer.length)
      return message.warning("Assign at least one developer!");

    const existingProject = projectUser.some(
      (p) =>
        p.name.toLowerCase() === projectInput.name.toLowerCase() &&
        p.id !== editingId
    );

    if (existingProject) {
      message.error("This project is already assigned!");
      setProjectInput({ id: uuid(), name: "", developer: [] });
      setFilteredUsers([]);
      setEditingId(null);
      return;
    }

    if (editingId) {
      setProjectUser((prev) =>
        prev.map((p) =>
          p.id === editingId ? { ...projectInput, id: editingId } : p
        )
      );
      message.success("Project updated successfully!");
      setEditingId(null);
    } else {
      setProjectUser((prev) => [...prev, { ...projectInput, id: uuid() }]);
      message.success("Project added successfully!");
    }

    setProjectInput({ id: uuid(), name: "", developer: [] });
    setFilteredUsers([]);
  };

  const handleEdit = (record) => {
    setProjectInput({ name: record.name, developer: record.developer });
    setEditingId(record.id);
  };

  const handleDelete = (id) => {
    setProjectUser((prev) => prev.filter((p) => p.id !== id));
    message.success("Project deleted successfully!");
  };

  const columns = [
    { title: "Project Name", dataIndex: "name" },
    {
      title: "Developers",
      dataIndex: "developer",
      render: (devs) => devs.join(", "),
    },
    {
      title: "Actions",
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Button type="link" danger onClick={() => handleDelete(record.id)}>
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Card
        title={editingId ? "Edit Project" : "Add New Project"}
        style={{ maxWidth: 400, margin: "0 auto", marginBottom: 30 }}
      >
        <Form layout="vertical">
          <Form.Item label="Project Name">
            <Input
              name="name"
              placeholder="Enter project name"
              value={projectInput.name}
              onChange={(e) =>
                setProjectInput((curr) => ({ ...curr, name: e.target.value }))
              }
            />
          </Form.Item>

          <Form.Item label="Assign Developer">
            <Select
              key={projectInput.id}
              mode="multiple"
              placeholder="Select developers"
              value={projectInput.developer}
              onChange={(value) => {
                setProjectInput((curr) => ({ ...curr, developer: value }));
                setFilteredUsers([]);
                setSearchValue("");
                setOpen(false);
              }}
              showSearch
              filterOption={false}
              onSearch={(typing) => {
                setOpen(true);
                setSearchValue(typing);
                if (typing) debouncedSearch(typing);
                else setFilteredUsers([]);
              }}
              onInputKeyDown={(e) => {
                if (e.key === "Backspace" && !searchValue) {
                  setFilteredUsers([]);
                }
              }}
              options={filteredUsers}
              notFoundContent={null}
              open={open}
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" onClick={handleSubmit} block>
              {editingId ? "Update Project" : "Add Project"}
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Table
        columns={columns}
        dataSource={projectUser}
        rowKey="id"
        pagination={false}
        bordered
      />
    </div>
  );
};

export default Project;
