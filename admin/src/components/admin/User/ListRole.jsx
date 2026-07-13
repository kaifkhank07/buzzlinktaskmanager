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

const ListRole = () => {
  const {
    roles,
    totalRoles,
    roleLoading,
    getRoles,
    createRole,
    updateRole,
    deleteRole,
  } = useContext(MyContext);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');

  const [selectedRole, setSelectedRole] = useState(null);

  const [openCreate, setOpenCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isActive: true,
  });

  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState({
    _id: "",
    name: "",
    description: "",
    isActive: true,
  });

  const [deleteId, setDeleteId] = useState('');
  const [openDelete, setOpenDelete] = useState(false);

  useEffect(() => {
    getRoles({
      page,
      limit,
      search,
    });
  }, [page, search]);

  const totalPages = Math.ceil(totalRoles / limit);

  const handleCreate = async () => {
    await createRole(formData);

    setOpenCreate(false);

    setFormData({
      name: '',
      description: '',
      isActive: true,
    });

    getRoles({
      page,
      limit,
      search,
    });
  };

  const handleEdit = async () => {
    await updateRole(editData._id, {
      name: editData.name,
      description: editData.description,
      isActive: editData.isActive,
    });

    setOpenEdit(false);

    getRoles({
      page,
      limit,
      search,
    });
  };

  const handleDelete = async () => {
    await deleteRole(deleteId);

    setOpenDelete(false);
    setDeleteId('');

    getRoles({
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
                <Typography>Total Roles</Typography>
                <Typography fontWeight={700}>{totalRoles}</Typography>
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
          placeholder="Search Role Name"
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
          New Role
        </Button>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {roles.length ? (
              roles.map((role) => (
                <TableRow key={role._id}>
                  <TableCell>{role.name}</TableCell>
                  <TableCell>{role.description || "-"}</TableCell>

                  <TableCell>
                    <Chip
                      label={role.isActive ? "Active" : "Inactive"}
                      color={role.isActive ? "success" : "error"}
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
                            _id: role._id,
                            name: role.name,
                            description: role.description || "",
                            isActive: role.isActive,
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
                          setSelectedRole(role);
                          setDeleteId(role._id);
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
                <TableCell align="center" colSpan={4}>
                  {roleLoading ? "Loading..." : "No Roles Found"}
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
        <DialogTitle>Create Role</DialogTitle>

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
              label="Description"
              multiline
              rows={3}
              fullWidth
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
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
                description: '',
                isActive: true,
              });
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={roleLoading}
          >
            {roleLoading ? 'Creating...' : 'Create'}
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
        <DialogTitle>Edit Role</DialogTitle>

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
              label="Description"
              multiline
              rows={3}
              fullWidth
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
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
            disabled={roleLoading}
          >
            {roleLoading ? "Updating..." : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Delete Role</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{selectedRole?.name}</strong>?
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenDelete(false);
              setSelectedRole(null);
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

export default ListRole;
