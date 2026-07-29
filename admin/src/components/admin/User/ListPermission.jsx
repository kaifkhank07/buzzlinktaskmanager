import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Stack,
  Typography,
  Button,
  TextField,
  InputAdornment,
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
  Chip,
} from '@mui/material';
import { IconSearch, IconLock } from '@tabler/icons-react';
import axios from 'axios';
import { toast } from 'react-toastify';

const ListPermission = () => {
  const [permissions, setPermissions] = useState([]);
  const [totalPermissions, setTotalPermissions] = useState(0);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [module, setModule] = useState('');

  const [openCreate, setOpenCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    module: 'project',
  });

  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState({
    _id: '',
    name: '',
    code: '',
    module: 'project',
  });

  const [selectedPermission, setSelectedPermission] = useState(null);
  const [deleteId, setDeleteId] = useState('');
  const [openDelete, setOpenDelete] = useState(false);

  const modules = [
    "client",
    "project",
    "task",
    "user",
    "resource",
    "booking",
    "credential",
  ];

  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search,
      };
      if (module) {
        params.module = module;
      }
      const { data } = await axios.get('/api/permission/admin/list', { params });
      if (data.success) {
        setPermissions(data.data || []);
        setTotalPermissions(data.total || 0);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to fetch permissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPermissions();
    }, 300);
    return () => clearTimeout(timer);
  }, [page, search, module]);

  const totalPages = Math.ceil(totalPermissions / limit) || 1;

  const handleCreate = async () => {
    try {
      setLoading(true);
      const { data } = await axios.post('/api/permission/admin/create', formData);
      if (data.success) {
        toast.success(data.message || 'Permission created successfully');
        setOpenCreate(false);
        setFormData({
          name: '',
          code: '',
          module: 'project',
        });
        fetchPermissions();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to create permission');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    try {
      setLoading(true);
      const { data } = await axios.put(`/api/permission/admin/details/${editData._id}`, {
        name: editData.name,
        code: editData.code,
        module: editData.module,
      });
      if (data.success) {
        toast.success(data.message || 'Permission updated successfully');
        setOpenEdit(false);
        fetchPermissions();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update permission');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      const { data } = await axios.delete(`/api/permission/admin/details/${deleteId}`);
      if (data.success) {
        toast.success(data.message || 'Permission deleted successfully');
        setOpenDelete(false);
        setDeleteId('');
        setSelectedPermission(null);
        fetchPermissions();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete permission');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* Summary card */}
      <Grid container spacing={3} mb={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Box bgcolor="primary.light" p={3} borderRadius={2}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                width={40}
                height={40}
                bgcolor="primary.main"
                display="flex"
                justifyContent="center"
                alignItems="center"
                borderRadius={1}
              >
                <IconLock color="white" size={22} />
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Total Permissions</Typography>
                <Typography fontWeight={700} variant="h6">{totalPermissions}</Typography>
              </Box>
            </Stack>
          </Box>
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Stack
        mb={3}
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexGrow={1} sx={{ maxWidth: 600 }}>
          <TextField
            size="small"
            placeholder="Search Permission Name / Code"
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
            fullWidth
          />
          <TextField
            select
            size="small"
            label="Filter by Module"
            value={module}
            onChange={(e) => {
              setPage(1);
              setModule(e.target.value);
            }}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">All Modules</MenuItem>
            {modules.map((m) => (
              <MenuItem key={m} value={m}>
                {m}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        <Button variant="contained" color="primary" onClick={() => setOpenCreate(true)}>
          New Permission
        </Button>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Code</TableCell>
              <TableCell>Module</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {permissions.length ? (
              permissions.map((permission) => (
                <TableRow key={permission._id}>
                  <TableCell>{permission.name}</TableCell>
                  <TableCell>
                    <Chip label={permission.code} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip label={permission.module} size="small" color="primary" variant="light" />
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setEditData({
                            _id: permission._id,
                            name: permission.name,
                            code: permission.code,
                            module: permission.module,
                          });
                          setOpenEdit(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        variant="contained"
                        onClick={() => {
                          setSelectedPermission(permission);
                          setDeleteId(permission._id);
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
                  {loading ? 'Loading...' : 'No Permissions Found'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>

      {/* Pagination */}
      <Box mt={3} display="flex" justifyContent="space-between" alignItems="center">
        <Typography>
          Page {page} of {totalPages}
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
      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create Permission</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Name"
              placeholder="Create User"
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
              label="Code"
              placeholder="create_user"
              fullWidth
              value={formData.code}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  code: e.target.value.toLowerCase().replace(/\s+/g, "_"),
                })
              }
            />
            <TextField
              select
              label="Module"
              value={formData.module}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  module: e.target.value,
                })
              }
              fullWidth
            >
              {modules.map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={loading}>
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Permission</DialogTitle>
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
              label="Code"
              fullWidth
              value={editData.code}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  code: e.target.value.toLowerCase().replace(/\s+/g, "_"),
                })
              }
            />
            <TextField
              select
              label="Module"
              value={editData.module}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  module: e.target.value,
                })
              }
              fullWidth
            >
              {modules.map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleEdit} disabled={loading}>
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Delete Permission</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete permission <strong>{selectedPermission?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setOpenDelete(false); setSelectedPermission(null); }}>
            Cancel
          </Button>
          <Button color="error" variant="contained" onClick={handleDelete} disabled={loading}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ListPermission;
