import React, { useContext, useEffect, useState } from "react";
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
} from "@mui/material";
import { IconUsers, IconSearch } from "@tabler/icons-react";

import { MyContext } from "../../../context/MyContext/MyContext";

const initialResource = {
  _id: "",
  name: "",
  description: "",
  type: "",
  customer: "",
  isActive: true,
};

const ListResource = () => {
  const {
    resources,
    totalResources,
    resourceLoading,

    customers,
    getCustomers,

    createResource,
    updateResource,
    deleteResource,
    restoreResource,
    getResources,
  } = useContext(MyContext);

  const [page, setPage] = useState(1);
  const limit = 10;
  const [search, setSearch] = useState("");

  const [selectedItem, setSelectedItem] = useState(null);

  const [deleteId, setDeleteId] = useState("");

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openRestore, setOpenRestore] = useState(false);

  const [formData, setFormData] = useState(initialResource);
  const [editData, setEditData] = useState(initialResource);

  const totalPages = Math.max(1, Math.ceil(totalResources / limit));

  useEffect(() => {
    getCustomers({ limit: 1000 });
  }, []);

  useEffect(() => {
    loadResources();
  }, [page, search]);

  const loadResources = () => {
    getResources({
      page,
      limit,
      search,
    });
  };

  const handleFormChange = (setter) => (e) => {
    const { name, value } = e.target;

    setter((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "-";

  const resetCreateForm = () => {
    setFormData(initialResource);
    setOpenCreate(false);
  };

  const resetEditForm = () => {
    setEditData(initialResource);
    setOpenEdit(false);
  };

  const openEditDialog = (resource) => {
    setEditData({
      _id: resource._id,
      name: resource.name || "",
      description: resource.description || "",
      type: resource.type || "",
      customer: resource.customer?._id || "",
      isActive: resource.isActive,
    });

    setOpenEdit(true);
  };

  const handleCreate = async () => {
    const res = await createResource(formData);

    if (res?.success) {
      resetCreateForm();
      loadResources();
    }
  };

  const handleEdit = async () => {
    const payload = { ...editData };
    delete payload._id;

    const res = await updateResource(editData._id, payload);

    if (res?.success) {
      resetEditForm();
      loadResources();
    }
  };

  const handleDelete = async () => {
    const res = await deleteResource(deleteId);

    if (res?.success) {
      setDeleteId("");
      setSelectedItem(null);
      setOpenDelete(false);
      loadResources();
    }
  };

  const handleRestore = async () => {
    const res = await restoreResource(deleteId);

    if (res?.success) {
      setDeleteId("");
      setSelectedItem(null);
      setOpenRestore(false);
      loadResources();
    }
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
                <Typography>Total Resources</Typography>
                <Typography fontWeight={700}>
                  {totalResources}
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Grid>
      </Grid>

      {/* Search */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        spacing={2}
        mb={3}
      >
        <TextField
          size="small"
          placeholder="Search Resource..."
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
          New Resource
        </Button>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>IsDeleted</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {resources.length > 0 ? (
              resources.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{item.name}</TableCell>

                  <TableCell>
                    {item.description || "-"}
                  </TableCell>

                  <TableCell sx={{ textTransform: "capitalize" }}>
                    {item.type}
                  </TableCell>

                  <TableCell>
                    {item.customer?.customerId || "-"}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={item.isActive ? "Active" : "Inactive"}
                      size="small"
                      color={
                        item.isActive
                          ? "success"
                          : "error"
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        item.isDeleted
                          ? "Yes"
                          : "No"
                      }
                      color={
                        item.isDeleted
                          ? "error"
                          : "success"
                      }
                    />
                  </TableCell>

                  <TableCell align="center">
                    <Stack
                      direction="row"
                      spacing={1}
                      justifyContent="center"
                    >
                      <Button
                        size="small"
                        variant="contained"
                        disabled={item.isDeleted}
                        onClick={() => openEditDialog(item)}
                      >
                        Edit
                      </Button>

                      {item.isDeleted ? (
                        <Button
                          size="small"
                          color="success"
                          variant="contained"
                          onClick={() => {
                            setSelectedItem(item);
                            setDeleteId(item._id);
                            setOpenRestore(true);
                          }}
                        >
                          Restore
                        </Button>
                      ) : (
                        <Button
                          size="small"
                          color="error"
                          variant="contained"
                          onClick={() => {
                            setSelectedItem(item);
                            setDeleteId(item._id);
                            setOpenDelete(true);
                          }}
                        >
                          Delete
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  align="center"
                >
                  {resourceLoading
                    ? "Loading..."
                    : "No Resources Found"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>

      {/* Pagination */}
      <Box
        mt={3}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography>
          Page {page} of {totalPages}
        </Typography>

        <Stack direction="row" spacing={1}>
          <Button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </Button>

          <Button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </Stack>
      </Box>

      {/* Create Dialog */}
      <Dialog
        open={openCreate}
        onClose={() => {
          setOpenCreate(false);
          setFormData(initialResource);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Resource</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              name="name"
              label="Resource Name"
              value={formData.name}
              onChange={handleFormChange(setFormData)}
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleFormChange(setFormData)}
            />

            <TextField
              fullWidth
              select
              name="type"
              label="Resource Type"
              value={formData.type}
              onChange={handleFormChange(setFormData)}
            >
              <MenuItem value="">Select Type</MenuItem>
              <MenuItem value="camera">Camera</MenuItem>
              <MenuItem value="studio">Studio</MenuItem>
              <MenuItem value="audio">Audio</MenuItem>
              <MenuItem value="lighting">Lighting</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>

            <TextField
              fullWidth
              select
              name="customer"
              label="Customer"
              value={formData.customer}
              onChange={handleFormChange(setFormData)}
            >
              {customers.map((customer) => (
                <MenuItem key={customer._id} value={customer._id}>
                  {customer.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenCreate(false);
              setFormData(initialResource);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={resourceLoading}
          >
            {resourceLoading ? "Creating..." : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={openEdit}
        onClose={() => {
          setOpenEdit(false);
          setEditData(initialResource);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Resource</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              name="name"
              label="Resource Name"
              value={editData.name}
              onChange={handleFormChange(setEditData)}
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              name="description"
              label="Description"
              value={editData.description}
              onChange={handleFormChange(setEditData)}
            />

            <TextField
              fullWidth
              select
              name="type"
              label="Resource Type"
              value={editData.type}
              onChange={handleFormChange(setEditData)}
            >
              <MenuItem value="">Select Type</MenuItem>
              <MenuItem value="camera">Camera</MenuItem>
              <MenuItem value="studio">Studio</MenuItem>
              <MenuItem value="audio">Audio</MenuItem>
              <MenuItem value="lighting">Lighting</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>

            <TextField
              fullWidth
              select
              name="customer"
              label="Customer"
              value={editData.customer}
              onChange={handleFormChange(setEditData)}
            >
              {customers.map((customer) => (
                <MenuItem key={customer._id} value={customer._id}>
                  {customer.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              select
              name="isActive"
              label="Status"
              value={String(editData.isActive)}
              onChange={(e) =>
                setEditData((prev) => ({
                  ...prev,
                  isActive: e.target.value === "true",
                }))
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
              setOpenEdit(false);
              setEditData(initialResource);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleEdit}
            disabled={resourceLoading}
          >
            {resourceLoading ? "Updating..." : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog
        open={openDelete}
        onClose={() => {
          setOpenDelete(false);
          setDeleteId("");
          setSelectedItem(null);
        }}
      >
        <DialogTitle>Delete Resource</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to delete{" "}
            <strong>{selectedItem?.name}</strong>?
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenDelete(false);
              setDeleteId("");
              setSelectedItem(null);
            }}
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={resourceLoading}
          >
            {resourceLoading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Restore Dialog */}
      <Dialog
        open={openRestore}
        onClose={() => {
          setOpenRestore(false);
          setDeleteId("");
          setSelectedItem(null);
        }}
      >
        <DialogTitle>Restore Resource</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to restore{" "}
            <strong>{selectedItem?.name}</strong>?
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenRestore(false);
              setDeleteId("");
              setSelectedItem(null);
            }}
          >
            Cancel
          </Button>

          <Button
            color="success"
            variant="contained"
            onClick={handleRestore}
            disabled={resourceLoading}
          >
            {resourceLoading ? "Restoring..." : "Restore"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ListResource;
