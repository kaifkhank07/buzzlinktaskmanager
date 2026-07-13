import React, { useContext, useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Stack,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
} from '@mui/material';
import { IconUsers, IconSearch } from '@tabler/icons-react';

import { MyContext } from '../../../context/MyContext/MyContext';
import { IconUser } from '@tabler/icons';
import { Link } from 'react-router';

const ListUser = () => {
  const {
    users,
    totalUsers,
    userLoading,

    customers,
    getCustomers,

    departments,
    // getDepartments,

    roles,
    getRoles,

    createUser,
    updateUser,
    deleteUser,
    restoreUser,
    getUsers,
  } = useContext(MyContext);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');

  const [selectedUser, setSelectedUser] = useState(null);

  const [deleteId, setDeleteId] = useState('');
  const [openDelete, setOpenDelete] = useState(false);
  const [openRestore, setOpenRestore] = useState(false);

  const [type, setType] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');

  const [openCreate, setOpenCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    type: "employee",
    customer: "",
    department: "",
    role: "",
    phone: "",
    isActive: true,
  });

  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState({
    _id: "",
    name: "",
    email: "",
    password: "",
    type: "employee",
    customer: "",
    department: "",
    role: "",
    phone: "",
    isActive: true,
  });

  useEffect(() => {
    getCustomers({ limit: 1000 });
    // getDepartments({ limit: 1000 });
    getRoles({ limit: 1000 });
  }, []);

  useEffect(() => {
    getUsers({
      page,
      limit,
      search,
      type,
      role,
      status,
    });
  }, [page, search, type, role, status]);

  const totalPages = Math.ceil(totalUsers / limit);

  const handleCreate = async () => {
    await createUser(formData);

    setOpenCreate(false);

    getUsers({
      page,
      limit,
      search,
      type,
      role,
      status,
    });
  };

  const handleEdit = async () => {
    const payload = { ...editData };

    delete payload._id;

    if (!payload.password) {
      delete payload.password;
    }

    await updateUser(editData._id, payload);

    setOpenEdit(false);

    getUsers({
      page,
      limit,
      search,
      type,
      role,
      status,
    });
  };

  const handleDelete = async () => {
    await deleteUser(deleteId);

    setOpenDelete(false);
    setDeleteId('');

    getUsers({
      page,
      limit,
      search,
      type,
      role,
      status,
    });
  };

  const handleRestore = async () => {
    await restoreUser(deleteId);

    setOpenDelete(false);
    setDeleteId("");
    setSelectedUser(null);

    getUsers({
      page,
      limit,
      search,
      type,
      role,
      status,
    });
  };

  return (
    <Box>
      {/* Summary */}
      <Grid container spacing={3} mb={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Box bgcolor="primary.light" p={3}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                width={40}
                height={40}
                bgcolor="primary.main"
                display="flex"
                justifyContent="center"
                alignItems="center"
              >
                <IconUsers color="white" size={22} />
              </Box>

              <Box>
                <Typography>Total Users</Typography>
                <Typography fontWeight={700}>{totalUsers}</Typography>
              </Box>
            </Stack>
          </Box>
        </Grid>
      </Grid>

      {/* Search */}
      <Stack
        mb={3}
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        spacing={2}
      >
        <TextField
          size="small"
          placeholder="Search Name / Email / User ID"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconSearch size={18} />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 350 }}
        />

        <Button
          variant="contained"
          onClick={() => setOpenCreate(true)}
        >
          New User
        </Button>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              {/* <TableCell>Department</TableCell> */}
              <TableCell>Role</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>IsDeleted</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {users.length ? (
              users.map((user) => (
                <TableRow key={user._id}>
                  <TableCell>{user.userId}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone || '-'}</TableCell>
                  {/* <TableCell>{user.department?.name || '-'}</TableCell> */}
                  <TableCell>{user.role?.name || '-'}</TableCell>
                  <TableCell>{user.type}</TableCell>

                  <TableCell>
                    <Chip
                      label={user.isActive ? 'Active' : 'Inactive'}
                      color={user.isActive ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={user.isDeleted ? 'Yes' : 'No'}
                      color={user.isDeleted ? 'error' : 'success'}
                      size="small"
                    />
                  </TableCell>

                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setEditData({
                            _id: user._id,
                            name: user.name,
                            email: user.email,
                            password: "",
                            type: user.type,
                            customer: user.customer?._id || "",
                            department: user.department?._id || "",
                            role: user.role?._id || "",
                            phone: user.phone || "",
                            isActive: user.isActive,
                          });

                          setOpenEdit(true);
                        }}
                      >
                        Edit
                      </Button>

                      <Button
                        color="error"
                        variant="contained"
                        onClick={() => {
                          setSelectedUser(user);
                          setDeleteId(user._id);
                          setOpenDelete(true);
                        }}
                      >
                        Delete
                      </Button>

                      <Button
                        color="success"
                        variant="contained"
                        disabled={!user.isDeleted}
                        onClick={() => {
                          setSelectedUser(user);
                          setDeleteId(user._id);
                          setOpenRestore(true);
                        }}
                      >
                        Restore
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell align="center" colSpan={8}>
                  {userLoading ? "Loading..." : "No Users Found"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>

      {/* Pagination */}
      <Box mt={3} display="flex" justifyContent="space-between" alignItems="center">
        <Typography>
          Page {page} of {totalPages || 1}
        </Typography>

        <Stack direction="row" spacing={1}>
          <Button disabled={page === 1} onClick={() => setPage((prev) => prev - 1)}>
            Prev
          </Button>

          <Button disabled={page >= totalPages} onClick={() => setPage((prev) => prev + 1)}>
            Next
          </Button>
        </Stack>
      </Box>

      {/* Create Dialog */}
      <Dialog
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create User</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              fullWidth
            />

            <TextField
              label="Email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              fullWidth
            />

            <TextField
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              fullWidth
            />

            <TextField
              select
              label="Type"
              value={formData.type}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  type: e.target.value,
                  customer: e.target.value === "super-admin" ? "" : formData.customer,
                  role: e.target.value !== "employee" ? "" : formData.role,
                })
              }
            >
              <MenuItem value="super-admin">Super Admin</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="employee">Employee</MenuItem>
            </TextField>

            {formData.type !== "super-admin" && (
              <TextField
                select
                label="Customer"
                value={formData.customer}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    customer: e.target.value,
                  })
                }
              >
                {customers.map((customer) => (
                  <MenuItem key={customer._id} value={customer._id}>
                    {customer.name}
                  </MenuItem>
                ))}
              </TextField>
            )}

            {/* <TextField
              select
              label="Department"
              value={formData.department}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  department: e.target.value,
                })
              }
            >
              <MenuItem value="">None</MenuItem>

              {departments?.map((department) => (
                <MenuItem key={department._id} value={department._id}>
                  {department.name}
                </MenuItem>
              ))}
            </TextField> */}

            {formData.type === "employee" && (
              <TextField
                select
                label="Role"
                value={formData.role}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    role: e.target.value,
                  })
                }
              >
                <MenuItem value="">None</MenuItem>

                {roles.map((role) => (
                  <MenuItem key={role._id} value={role._id}>
                    {role.name}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              label="Phone"
              value={formData.phone}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  phone: e.target.value,
                })
              }
            />

            <TextField
              select
              label="Status"
              value={formData.isActive}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  isActive: e.target.value === "true",
                })
              }
            >
              <MenuItem value={true}>Active</MenuItem>
              <MenuItem value={false}>Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenCreate(false);

              setFormData({
                name: "",
                email: "",
                password: "",
                type: "employee",
                customer: "",
                department: "",
                role: "",
                phone: "",
                isActive: true,
              });
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={userLoading}
          >
            {userLoading ? "Creating..." : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit User</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Name"
              value={editData.name}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  name: e.target.value,
                })
              }
              fullWidth
            />

            <TextField
              label="Email"
              value={editData.email}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  email: e.target.value,
                })
              }
              fullWidth
            />

            <TextField
              label="New Password (Optional)"
              type="password"
              value={editData.password}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  password: e.target.value,
                })
              }
              fullWidth
            />

            <TextField
              select
              label="Type"
              value={editData.type}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  type: e.target.value,
                  customer: e.target.value === "super-admin" ? "" : editData.customer,
                  role: e.target.value !== "employee" ? "" : editData.role,
                })
              }
            >
              <MenuItem value="super-admin">Super Admin</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="employee">Employee</MenuItem>
            </TextField>

            {editData.type !== "super-admin" && (
              <TextField
                select
                label="Customer"
                value={editData.customer}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    customer: e.target.value,
                  })
                }
              >
                {customers.map((customer) => (
                  <MenuItem key={customer._id} value={customer._id}>
                    {customer.name}
                  </MenuItem>
                ))}
              </TextField>
            )}

            {/* <TextField
              select
              label="Department"
              value={editData.department}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  department: e.target.value,
                })
              }
            >
              <MenuItem value="">None</MenuItem>

              {departments?.map((department) => (
                <MenuItem key={department._id} value={department._id}>
                  {department.name}
                </MenuItem>
              ))}
            </TextField> */}

            {editData.type === "employee" && (
              <TextField
                select
                label="Role"
                value={editData.role}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    role: e.target.value,
                  })
                }
              >
                <MenuItem value="">None</MenuItem>

                {roles.map((role) => (
                  <MenuItem key={role._id} value={role._id}>
                    {role.name}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              label="Phone"
              value={editData.phone}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  phone: e.target.value,
                })
              }
            />

            <TextField
              select
              label="Status"
              value={String(editData.isActive)}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  isActive: e.target.value === "true",
                })
              }
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleEdit}
            disabled={userLoading}
          >
            {userLoading ? "Updating..." : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Delete User</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{selectedUser?.name}</strong>?
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenDelete(false);
              setSelectedUser(null);
            }}
          >
            Cancel
          </Button>

          <Button color="error" variant="contained" onClick={handleDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Restore Dialog */}
      <Dialog open={openRestore} onClose={() => setOpenRestore(false)}>
        <DialogTitle>Restore User</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to restore{" "}
            <strong>{selectedUser?.name}</strong>?
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenRestore(false);
              setSelectedUser(null);
            }}
          >
            Cancel
          </Button>

          <Button
            color="success"
            variant="contained"
            onClick={handleRestore}
            disabled={userLoading}
          >
            Restore
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ListUser;
