import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  Form,
  Input,
  InputNumber,
  Button,
  Table,
  Card,
  Space,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
// import { useSelector, useDispatch } from "react-redux";
// import { setUsers, addUsers, updateUsers, deleteUsers, setLoading } from "./redux/UserSlice";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import "ag-grid-enterprise";
import debounce from "lodash/debounce";
import { io } from "socket.io-client";

const API = "http://localhost:5000/api/users";

const App = () => {
  const [input, setInput] = useState({
    _id: "",
    name: "",
    age: "",
    email: "",
    phoneNo: "",
  });
  const [searchName, setSearchName] = useState();
  const cancelTok = useRef();
  // const [users, setUsers] = useState([]);
  // const dispatch = useDispatch();
  // const { users, loading, pagination } = useSelector((state) => state.users);
  const [button, setButton] = useState("Add");
  const gridRef = useRef();
  // const [pag, setPag] = useState({
  //   current: 1,
  //   pageSize: 3,
  //   total: 0
  // });
  // const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // useEffect(() => {
  //   fetchUsers();
  // }, []);

  // const fetchUsers = async (page = 1, pageSize = 3) => {
  //   // setLoading(true);
  //   // dispatch(setLoading(true));
  //   try {
  //     const res = await axios.get(`${API}?page=${page}&limit=${pageSize}`);
  //     // setUsers(res.data.users);
  //     // setPag({
  //     //   current: res.data.page, pageSize,
  //     //   total: res.data.total
  //     // });
  //     // dispatch(setUsers(res.data));
  //   } catch (error) {
  //     console.error(error);
  //   } finally {
  //     // setLoading(false);
  //     // dispatch(setLoading(false));
  //   }
  // };

  const OnSearch = debounce((val) => {
    setSearchName(val.trim());
  }, 800);

  const datasource = {
    getRows: async (params) => {
      try {
        if (cancelTok.current) 
        cancelTok.current.cancel();
        cancelTok.current = axios.CancelToken.source();

        const { startRow, endRow } = params.request;
        const url = searchName?.trim()
          ? "http://localhost:5000/api/users/search"
          : "http://localhost:5000/api/users";

        const res = await axios.get(url, {
          params: {
            startRow,
            endRow,
            searchName: searchName?.trim() || "",
          },
          cancelToken: cancelTok.current.token,
        });

        const rows = res.data.rows || res.data;
        const lastRow = res.data.lastRow ?? (rows.length < 10 ? rows.length : -1);
        params.success({ rowData: rows, rowCount: lastRow });
      } catch (error) {
        if (!axios.isCancel(error))
          console.error("Error fetching rows:", error);
        params.fail();
      }
    },
  };

  useEffect(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.setGridOption("serverSideDatasource", datasource);
      gridRef.current.api.refreshServerSide({ purge: true });
    }
  }, [searchName]);

  useEffect(() => {
    const socket = io("http://localhost:5000", { transports: ["websocket"] });

    socket.on("connect", () => {
      console.log("Socket connected");
    });

    socket.on("userUpdated", () => {
      console.log("Some changes happened");
      if (gridRef.current?.api) {
        gridRef.current.api.refreshServerSide({ purge: true });
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const onGridReady = (params) => {
    params.api.setGridOption("serverSideDatasource", datasource);
  };

  const handleAdd = (e) => {
    const { name, value } = e.target;
    setInput((curr) => ({ ...curr, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      const res = await axios.post(API, input);
      // dispatch(addUsers(res.data));
      gridRef.current.api.applyServerSideTransaction({
        add: [res.data.user],
      });
      handleRefresh();
      setInput({ _id: "", name: "", age: 0, email: "", phoneNo: "" });
      // fetchUsers(pag.current, pag.pageSize);
      // fetchUsers(pagination.current,pagination.pageSize);
      message.success("User added successfully!");
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      gridRef.current.api.applyServerSideTransaction({
        remove: [{ _id: id }],
      });
      handleRefresh();
      // dispatch(deleteUsers(id));
      // fetchUsers(pag.current, pag.pageSize);
      // fetchUsers(pagination.current,pagination.pageSize);
      message.success("User deleted successfully!");
    } catch (error) {
      console.error(error);
    }
  };

  const startEditing = (user) => {
    setInput(user);
    setButton("Edit");
  };

  const cancelEditing = () => {
    setInput({ _id: "", name: "", age: 0, email: "", phoneNo: "" });
    setButton("Add");
  };

  const handleEdit = async () => {
    try {
      const res = await axios.put(`${API}/${input._id}`, input);
      gridRef.current.api.applyServerSideTransaction({
        update: [res.data.user],
      });
      handleRefresh();
      // dispatch(updateUsers(res.data));
      cancelEditing();
      // fetchUsers(pag.current, pag.pageSize);
      // fetchUsers(pagination.current,pagination.pageSize);
      message.success("User updated successfully!");
    } catch (error) {
      console.error(error);
    }
  };

  // const columns = [
  //   { title: "Name", dataIndex: "name" },
  //   { title: "Age", dataIndex: "age" },
  //   { title: "Email", dataIndex: "email" },
  //   { title: "Phone No", dataIndex: "phoneNo" },
  //   {
  //     title: "Actions",
  //     render: (_, user) => (
  //       <Space>
  //         <Button type="primary" onClick={() => startEditing(user)}>Edit</Button>
  //         <Button danger onClick={() => handleDelete(user._id)}>Delete</Button>
  //       </Space>
  //     ),
  //   },
  // ];

  const columnDefs = [
    { headerName: "Name", field: "name", sortable: true },
    { headerName: "Age", field: "age", sortable: true },
    { headerName: "Email", field: "email", sortable: true },
    { headerName: "Phone No", field: "phoneNo", sortable: true },
    {
      headerName: "Actions",
      field: "actions",
      cellRenderer: (params) => (
        <div>
          <Button
            type="primary"
            onClick={() => startEditing(params.data)}
            style={{ marginRight: "8px" }}
          >
            Edit
          </Button>
          <Button danger onClick={() => handleDelete(params.data._id)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const defaultColDef = {
    flex: 1,
    minWidth: 120,
    cellStyle: { textAlign: "left" },
    headerClass: "ag-center-header",
  };

  const handleRefresh = () => {
    setSearchName("");
    if (gridRef.current?.api) {
      gridRef.current.api.refreshServerSide({ purge: true });
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <Button
        type="default"
        style={{ marginBottom: 20 }}
        onClick={() => navigate("/projects")}
      >
        Go to Project Page
      </Button>

      <Card
        title={button === "Add" ? "Add User" : "Edit User"}
        style={{ width: 400, margin: "20px auto" }}
      >
        <Form layout="vertical">
          <Form.Item label="Name" required>
            <Input
              placeholder="Enter the name"
              value={input.name}
              name="name"
              onChange={handleAdd}
            />
          </Form.Item>

          <Form.Item label="Age" required>
            <InputNumber
              placeholder="Enter the age"
              value={input.age}
              onChange={(value) =>
                setInput({ ...input, age: value || 0 })
              }
              style={{ width: "100%" }}
            />
          </Form.Item>

          <Form.Item label="Email" required>
            <Input
              placeholder="Enter the email"
              value={input.email}
              name="email"
              onChange={handleAdd}
            />
          </Form.Item>

          <Form.Item label="Phone No" required>
            <Input
              placeholder="Enter the number"
              value={input.phoneNo}
              name="phoneNo"
              onChange={handleAdd}
            />
          </Form.Item>

          <Form.Item>
            {button === "Add" ? (
              <Button
                type="primary"
                onClick={handleSubmit}
                style={{ width: "100%" }}
              >
                ADD
              </Button>
            ) : (
              <Space
                style={{
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <Button type="primary" onClick={handleEdit}>
                  UPDATE
                </Button>
                <Button onClick={cancelEditing}>CANCEL</Button>
              </Space>
            )}
          </Form.Item>
        </Form>
      </Card>

      {/* <Table dataSource={users} columns={columns} rowKey="_id" loading={loading} pagination={{
        // current: pag.current,
        // pageSize: pag.pageSize,
        // total: pag.total,
        current: pagination.current,
        pageSize: pagination.pageSize,
        total: pagination.total,
        onChange: (page, pageSize) => fetchUsers(page, pageSize),
        showTotal: (total, range) => `Total items : ${total}`
      }} /> */}

      <input
        type="text"
        placeholder="Search"
        onChange={(e) => OnSearch(e.target.value)}
        style={{
          marginBottom: "10px",
          padding: "6px",
          width: "250px",
          borderRadius: "8px",
          border: "1px solid #ccc",
        }}
      />

      <Button
        type="primary"
        onClick={handleRefresh}
        style={{ marginLeft: "8px" }}
      >
        Refresh the Grid
      </Button>

      <div
        className="ag-theme-quartz"
        style={{ height: 500, width: "100%" }}
      >
        <AgGridReact
          ref={gridRef}
          onGridReady={onGridReady}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          rowModelType="serverSide"
          cacheBlockSize={10}
          getRowId={(params) => params.data._id}
        />
      </div>
    </div>
  );
};

export default App;
