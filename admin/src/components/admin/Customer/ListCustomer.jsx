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

import { IconUser } from '@tabler/icons';
import { Link } from 'react-router';
import { MyContext } from '../../../context/MyContext/MyContext';

const ListCustomer = () => {
  const {
    customers,
    totalCustomers,
    customerLoading,
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  } = useContext(MyContext);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [openCreate, setOpenCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    isActive: true,
  });

  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState({
    _id: "",
    name: "",
    email: "",
    phone: "",
    isActive: true,
  });

  const [deleteId, setDeleteId] = useState('');
  const [openDelete, setOpenDelete] = useState(false);

  useEffect(() => {
    getCustomers({
      page,
      limit,
      search,
    });
  }, [page, search]);

  const totalPages = Math.ceil(totalCustomers / limit);

  const handleCreate = async () => {
    await createCustomer(formData);

    setOpenCreate(false);

    setFormData({
      name: '',
      email: '',
      phone: '',
      isActive: true,
    });

    getCustomers({
      page,
      limit,
      search,
    });
  };

  const handleEdit = async () => {
    await updateCustomer(editData._id, {
      name: editData.name,
      email: editData.email,
      phone: editData.phone,
      isActive: editData.isActive,
    });

    setOpenEdit(false);

    getCustomers({
      page,
      limit,
      search,
    });
  };

  const handleDelete = async () => {
    await deleteCustomer(deleteId);

    setOpenDelete(false);
    setDeleteId('');

    getCustomers({
      page,
      limit,
      search,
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
                <Typography>Total Customers</Typography>
                <Typography fontWeight={700}>{totalCustomers}</Typography>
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
          placeholder="Search Name / Email / Customer ID"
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

        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          New Customer
        </Button>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Customer ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {customers.length ? (
              customers.map((customer) => (
                <TableRow key={customer._id}>
                  <TableCell>{customer.customerId}</TableCell>
                  <TableCell>{customer.name}</TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone || '-'}</TableCell>

                  <TableCell>
                    <Chip
                      label={customer.isActive ? 'Active' : 'Inactive'}
                      color={customer.isActive ? 'success' : 'error'}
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
                            _id: customer._id,
                            name: customer.name,
                            email: customer.email,
                            phone: customer.phone || "",
                            isActive: customer.isActive,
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
                          setSelectedCustomer(customer);
                          setDeleteId(customer._id);
                          setOpenDelete(true);
                        }}
                      >
                        Delete
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell align="center" colSpan={6}>
                  {customerLoading ? 'Loading...' : 'No Customers Found'}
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
        <DialogTitle>Create Customer</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Name"
              fullWidth
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
            />

            <TextField
              label="Email"
              fullWidth
              value={formData.email}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  email: e.target.value,
                })
              }
            />

            <TextField
              label="Phone"
              fullWidth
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
                  isActive: e.target.value === 'true',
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
                name: '',
                email: '',
                phone: '',
                isActive: true,
              });
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={customerLoading}
          >
            {customerLoading ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Update Dialog */}
      <Dialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Customer</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Name"
              fullWidth
              value={editData.name}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  name: e.target.value,
                })
              }
            />

            <TextField
              label="Email"
              fullWidth
              value={editData.email}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  email: e.target.value,
                })
              }
            />

            <TextField
              label="Phone"
              fullWidth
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
            disabled={customerLoading}
          >
            {customerLoading ? "Updating..." : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Delete Customer</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{selectedCustomer?.name}</strong>?
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenDelete(false);
              setSelectedCustomer(null);
            }}
          >
            Cancel
          </Button>

          <Button color="error" variant="contained" onClick={handleDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ListCustomer;
