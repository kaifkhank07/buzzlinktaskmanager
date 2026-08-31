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

const initialProject = {
  _id: "",
  name: "",
  description: "",
  type: "web",
  status: "active",
  startDate: "",
  endDate: "",
  customer: "",
  client: "",
};

const ListProject = () => {
  const {
    projects,
    totalProjects,
    projectLoading,

    customers,
    getCustomers,

    clients,
    getClients,

    createProject,
    updateProject,
    deleteProject,
    restoreProject,
    purgeDeletedProjects,
    getProjects,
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
  const [openPurge, setOpenPurge] = useState(false);

  const [formData, setFormData] = useState(initialProject);
  const [editData, setEditData] = useState(initialProject);

  const totalPages = Math.max(1, Math.ceil(totalProjects / limit));

  useEffect(() => {
    Promise.all([
      getCustomers({ limit: 1000 }),
      getClients({ limit: 1000 }),
    ]);
  }, []);

  useEffect(() => {
    loadProjects();
  }, [page, search]);

  const loadProjects = () => {
    getProjects({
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
    setFormData(initialProject);
    setOpenCreate(false);
  };

  const resetEditForm = () => {
    setEditData(initialProject);
    setOpenEdit(false);
  };

  const openEditDialog = (project) => {
    setEditData({
      _id: project._id,
      name: project.name || "",
      description: project.description || "",
      type: project.type || "web",
      status: project.status || "active",

      startDate: project.startDate
        ? project.startDate.split("T")[0]
        : "",

      endDate: project.endDate
        ? project.endDate.split("T")[0]
        : "",

      customer: project.customer?._id || "",
      client: project.client?._id || "",
    });

    setOpenEdit(true);
  };

  const handleCreate = async () => {
    await createProject(formData);

    resetCreateForm();
    loadProjects();
  };

  const handleEdit = async () => {
    const payload = { ...editData };

    delete payload._id;

    await updateProject(editData._id, payload);

    resetEditForm();
    loadProjects();
  };

  const handleDelete = async () => {
    await deleteProject(deleteId);

    setDeleteId("");
    setSelectedItem(null);
    setOpenDelete(false);

    loadProjects();
  };

  const handleRestore = async () => {
    await restoreProject(deleteId);

    setDeleteId("");
    setSelectedItem(null);
    setOpenRestore(false);

    loadProjects();
  };

  const handlePurge = async () => {
    await purgeDeletedProjects();
    setOpenPurge(false);
    loadProjects();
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
                <Typography>Total Projects</Typography>
                <Typography fontWeight={700}>
                  {totalProjects}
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
          placeholder="Search Project..."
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
            New Project
          </Button>
        </Stack>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Start Date</TableCell>
              <TableCell>End Date</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Client</TableCell>
              <TableCell>Deleted</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {projects.length > 0 ? (
              projects.map((project) => (
                <TableRow key={project._id}>
                  <TableCell>{project.name}</TableCell>

                  <TableCell>
                    {project.description || "-"}
                  </TableCell>

                  <TableCell sx={{ textTransform: "capitalize" }}>
                    {project.type}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={project.status}
                      size="small"
                      color={
                        project.status === "completed"
                          ? "success"
                          : project.status === "on-hold"
                            ? "warning"
                            : "primary"
                      }
                    />
                  </TableCell>

                  <TableCell>
                    {formatDate(project.startDate)}
                  </TableCell>

                  <TableCell>
                    {formatDate(project.endDate)}
                  </TableCell>

                  <TableCell>
                    {project.customer?.customerId || "-"}
                  </TableCell>

                  <TableCell>
                    {project.client?.clientId || "-"}
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      color={
                        project.isDeleted
                          ? "error"
                          : "success"
                      }
                      label={
                        project.isDeleted
                          ? "Yes"
                          : "No"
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
                        disabled={project.isDeleted}
                        onClick={() => openEditDialog(project)}
                      >
                        Edit
                      </Button>

                      {project.isDeleted ? (
                        <Button
                          size="small"
                          color="success"
                          variant="contained"
                          onClick={() => {
                            setSelectedItem(project);
                            setDeleteId(project._id);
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
                            setSelectedItem(project);
                            setDeleteId(project._id);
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
                  colSpan={10}
                  align="center"
                >
                  {projectLoading
                    ? "Loading..."
                    : "No Projects Found"}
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
          setFormData(initialProject);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Project</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              name="name"
              label="Project Name"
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
              label="Project Type"
              value={formData.type}
              onChange={handleFormChange(setFormData)}
            >
              <MenuItem value="video">Video</MenuItem>
              <MenuItem value="social">Social</MenuItem>
              <MenuItem value="web">Web</MenuItem>
              <MenuItem value="podcast">Podcast</MenuItem>
              <MenuItem value="erp">ERP</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>

            <TextField
              fullWidth
              select
              name="status"
              label="Status"
              value={formData.status}
              onChange={handleFormChange(setFormData)}
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="on-hold">On Hold</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </TextField>

            <TextField
              fullWidth
              type="date"
              name="startDate"
              label="Start Date"
              InputLabelProps={{ shrink: true }}
              value={formData.startDate}
              onChange={handleFormChange(setFormData)}
            />

            <TextField
              fullWidth
              type="date"
              name="endDate"
              label="End Date"
              InputLabelProps={{ shrink: true }}
              value={formData.endDate}
              onChange={handleFormChange(setFormData)}
            />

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

            <TextField
              fullWidth
              select
              name="client"
              label="Client"
              value={formData.client}
              onChange={handleFormChange(setFormData)}
            >
              {clients.map((client) => (
                <MenuItem key={client._id} value={client._id}>
                  {client.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenCreate(false);
              setFormData(initialProject);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={projectLoading}
          >
            {projectLoading ? "Creating..." : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={openEdit}
        onClose={() => {
          setOpenEdit(false);
          setEditData(initialProject);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Project</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              name="name"
              label="Project Name"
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
              label="Project Type"
              value={editData.type}
              onChange={handleFormChange(setEditData)}
            >
              <MenuItem value="video">Video</MenuItem>
              <MenuItem value="social">Social</MenuItem>
              <MenuItem value="web">Web</MenuItem>
              <MenuItem value="podcast">Podcast</MenuItem>
              <MenuItem value="erp">ERP</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>

            <TextField
              fullWidth
              select
              name="status"
              label="Status"
              value={editData.status}
              onChange={handleFormChange(setEditData)}
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="on-hold">On Hold</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </TextField>

            <TextField
              fullWidth
              type="date"
              name="startDate"
              label="Start Date"
              InputLabelProps={{ shrink: true }}
              value={editData.startDate}
              onChange={handleFormChange(setEditData)}
            />

            <TextField
              fullWidth
              type="date"
              name="endDate"
              label="End Date"
              InputLabelProps={{ shrink: true }}
              value={editData.endDate}
              onChange={handleFormChange(setEditData)}
            />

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
              name="client"
              label="Client"
              value={editData.client}
              onChange={handleFormChange(setEditData)}
            >
              {clients.map((client) => (
                <MenuItem key={client._id} value={client._id}>
                  {client.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenEdit(false);
              setEditData(initialProject);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleEdit}
            disabled={projectLoading}
          >
            {projectLoading ? "Updating..." : "Update"}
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
        <DialogTitle>Delete Project</DialogTitle>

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
            disabled={projectLoading}
          >
            {projectLoading ? "Deleting..." : "Delete"}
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
        <DialogTitle>Restore Project</DialogTitle>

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
            disabled={projectLoading}
          >
            {projectLoading ? "Restoring..." : "Restore"}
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
            Are you sure you want to <strong>permanently delete all</strong> soft-deleted projects? This action cannot be undone.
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
            disabled={projectLoading}
          >
            {projectLoading ? "Deleting..." : "Delete All Permanently"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ListProject;
