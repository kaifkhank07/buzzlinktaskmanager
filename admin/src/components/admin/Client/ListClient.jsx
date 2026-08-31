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

const ListClient = () => {
  const {
    clients,
    totalClients,
    clientLoading,

    customers,
    getCustomers,

    createClient,
    updateClient,
    deleteClient,
    restoreClient,
    purgeDeletedClients,
    getClients,
  } = useContext(MyContext);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');

  const [selectedUser, setSelectedUser] = useState(null);

  const [deleteId, setDeleteId] = useState('');
  const [openDelete, setOpenDelete] = useState(false);
  const [openRestore, setOpenRestore] = useState(false);
  const [openPurge, setOpenPurge] = useState(false);

  const [type, setType] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');

  const [openCreate, setOpenCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    customer: "",
    contactPerson: {
      name: "",
      phone: "",
      email: "",
    },
    isActive: true,
  });

  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState({
    _id: "",
    name: "",
    email: "",
    phone: "",
    customer: "",
    contactPerson: {
      name: "",
      phone: "",
      email: "",
    },
    isActive: true,
  });

  useEffect(() => {
    getCustomers({ limit: 1000 });
  }, []);

  useEffect(() => {
    getClients({
      page,
      limit,
      search,
    });
  }, [page, search, type, role, status]);

  const totalPages = Math.ceil(totalClients / limit);

  const handleCreate = async () => {
    await createClient(formData);

    setOpenCreate(false);

    getClients({
      page,
      limit,
      search,
    });
  };

  const handleEdit = async () => {
    const payload = { ...editData };

    delete payload._id;

    if (!payload.password) {
      delete payload.password;
    }

    await updateClient(editData._id, payload);

    setOpenEdit(false);

    getClients({
      page,
      limit,
      search,
    });
  };

  const handleDelete = async () => {
    await deleteClient(deleteId);

    setOpenDelete(false);
    setDeleteId('');

    getClients({
      page,
      limit,
      search,
    });
  };

  const handleRestore = async () => {
    await restoreClient(deleteId);

    setOpenDelete(false);
    setDeleteId("");
    setSelectedUser(null);

    getClients({
      page,
      limit,
      search,
    });
  };

  const handlePurge = async () => {
    await purgeDeletedClients();
    setOpenPurge(false);
    getClients({ page, limit, search });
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
                <Typography>Total Client</Typography>
                <Typography fontWeight={700}>{totalClients}</Typography>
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
          placeholder="Search Name / Email / Client ID"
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

        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            color="error"
            onClick={() => setOpenPurge(true)}
          >
            Permanently Delete All
          </Button>

          <Button
            variant="contained"
            onClick={() => setOpenCreate(true)}
          >
            New Client
          </Button>
        </Stack>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Client ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Customer ID</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>IsDeleted</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {clients.length ? (
              clients.map((client) => (
                <TableRow key={client._id}>
                  <TableCell>{client.clientId}</TableCell>
                  <TableCell>{client.name}</TableCell>
                  <TableCell>{client.email}</TableCell>
                  <TableCell>{client.phone || '-'}</TableCell>
                  <TableCell>{client.customer?.customerId || "-"}</TableCell>

                  <TableCell>
                    <Chip
                      label={client.isActive ? 'Active' : 'Inactive'}
                      color={client.isActive ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={client.isDeleted ? 'Yes' : 'No'}
                      color={client.isDeleted ? 'error' : 'success'}
                      size="small"
                    />
                  </TableCell>

                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <Button
                        size="small"
                        variant="contained"
                        disabled={client.isDeleted}
                        onClick={() => {
                          setEditData({
                            _id: client._id,
                            name: client.name,
                            email: client.email,
                            phone: client.phone || "",
                            customer: client.customer?._id || "",
                            contactPerson: {
                              name: client.contactPerson?.name || "",
                              phone: client.contactPerson?.phone || "",
                              email: client.contactPerson?.email || "",
                            },
                            isActive: client.isActive,
                          });
                          setOpenEdit(true);
                        }}
                      >
                        Edit
                      </Button>

                      {
                        !client.isDeleted ? (
                          <Button
                            color="error"
                            variant="contained"
                            onClick={() => {
                              setSelectedUser(client);
                              setDeleteId(client._id);
                              setOpenDelete(true);
                            }}
                          >
                            Delete
                          </Button>

                        ) : (
                          <Button
                            color="success"
                            variant="contained"
                            disabled={!client.isDeleted}
                            onClick={() => {
                              setSelectedUser(client);
                              setDeleteId(client._id);
                              setOpenRestore(true);
                            }}
                          >
                            Restore
                          </Button>
                        )
                      }




                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell align="center" colSpan={8}>
                  {clientLoading ? "Loading..." : "No Clients Found"}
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
        <DialogTitle>Create Client</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Client Name"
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
              label="Phone"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              fullWidth
            />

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
              fullWidth
            >
              {customers.map((customer) => (
                <MenuItem key={customer._id} value={customer._id}>
                  {customer.name}
                </MenuItem>
              ))}
            </TextField>

            <Typography fontWeight={600}>
              Contact Person
            </Typography>

            <TextField
              label="Contact Person Name"
              value={formData.contactPerson.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  contactPerson: {
                    ...formData.contactPerson,
                    name: e.target.value,
                  },
                })
              }
            />

            <TextField
              label="Contact Person Phone"
              value={formData.contactPerson.phone}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  contactPerson: {
                    ...formData.contactPerson,
                    phone: e.target.value,
                  },
                })
              }
            />

            <TextField
              label="Contact Person Email"
              value={formData.contactPerson.email}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  contactPerson: {
                    ...formData.contactPerson,
                    email: e.target.value,
                  },
                })
              }
            />

            <TextField
              select
              label="Status"
              value={String(formData.isActive)}
              onChange={(e) =>
                setFormData({
                  ...formData,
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
          <Button
            onClick={() => {
              setOpenCreate(false);

              setFormData({
                name: "",
                email: "",
                phone: "",
                customer: "",
                contactPerson: {
                  name: "",
                  phone: "",
                  email: "",
                },
                isActive: true,
              });
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={clientLoading}
          >
            {clientLoading ? "Creating..." : "Create"}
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
        <DialogTitle>Edit Client</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Client Name"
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
              label="Phone"
              value={editData.phone}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  phone: e.target.value,
                })
              }
              fullWidth
            />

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
              fullWidth
            >
              {customers.map((customer) => (
                <MenuItem key={customer._id} value={customer._id}>
                  {customer.name}
                </MenuItem>
              ))}
            </TextField>

            <Typography fontWeight={600}>
              Contact Person
            </Typography>

            <TextField
              label="Contact Person Name"
              value={editData.contactPerson.name}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  contactPerson: {
                    ...editData.contactPerson,
                    name: e.target.value,
                  },
                })
              }
            />

            <TextField
              label="Contact Person Phone"
              value={editData.contactPerson.phone}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  contactPerson: {
                    ...editData.contactPerson,
                    phone: e.target.value,
                  },
                })
              }
            />

            <TextField
              label="Contact Person Email"
              value={editData.contactPerson.email}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  contactPerson: {
                    ...editData.contactPerson,
                    email: e.target.value,
                  },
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
            disabled={clientLoading}
          >
            {clientLoading ? "Updating..." : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Delete Client</DialogTitle>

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
        <DialogTitle>Restore Client</DialogTitle>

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
            disabled={clientLoading}
          >
            Restore
          </Button>
        </DialogActions>
      </Dialog>

      {/* Purge All Deleted Dialog */}
      <Dialog
        open={openPurge}
        onClose={() => setOpenPurge(false)}
      >
        <DialogTitle>Permanently Delete All</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to <strong>permanently delete all</strong> soft-deleted clients? This action cannot be undone.
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setOpenPurge(false)}
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handlePurge}
            disabled={clientLoading}
          >
            {clientLoading ? "Deleting..." : "Delete All Permanently"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ListClient;
