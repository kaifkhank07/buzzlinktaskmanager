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

const initialCredential = {
  _id: "",
  name: "",
  description: "",
  project: "",
  username: "",
  password: "",
  url: "",
  createdBy: "",
};

const ListCredential = () => {
  const {
    credentials,
    totalCredentials,
    credentialLoading,

    projects,
    getProjects,

    users,
    getUsers,

    createCredential,
    updateCredential,
    deleteCredential,
    getCredentials,
  } = useContext(MyContext);

  const [page, setPage] = useState(1);
  const limit = 10;
  const [search, setSearch] = useState("");

  const [selectedItem, setSelectedItem] = useState(null);

  const [deleteId, setDeleteId] = useState("");

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  // const [openRestore, setOpenRestore] = useState(false);

  const [formData, setFormData] = useState(initialCredential);
  const [editData, setEditData] = useState(initialCredential);

  const totalPages = Math.max(1, Math.ceil(totalCredentials / limit));

  useEffect(() => {
    Promise.all([
      getProjects({ limit: 1000 }),
      getUsers({ limit: 1000 }),
    ]);
  }, []);

  useEffect(() => {
    loadCredentials();
  }, [page, search]);

  const loadCredentials = () => {
    getCredentials({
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
    setFormData(initialCredential);
    setOpenCreate(false);
  };

  const resetEditForm = () => {
    setEditData(initialCredential);
    setOpenEdit(false);
  };

  const openEditDialog = (credential) => {
    setEditData({
      _id: credential._id,
      name: credential.name || "",
      description: credential.description || "",
      project: credential.project?._id || "",
      username: credential.username || "",
      password: credential.password || "",
      url: credential.url || "",
      createdBy: credential.createdBy?._id || "",
    });

    setOpenEdit(true);
  };

  const handleCreate = async () => {
    const res = await createCredential(formData);

    if (res.success) {
      resetCreateForm();
      loadCredentials();
    }
  };

  const handleEdit = async () => {
    const payload = { ...editData };
    delete payload._id;

    const res = await updateCredential(editData._id, payload);

    if (res.success) {
      resetEditForm();
      loadCredentials();
    }
  };

  const handleDelete = async () => {
    const res = await deleteCredential(deleteId);

    if (res.success) {
      setDeleteId("");
      setSelectedItem(null);
      setOpenDelete(false);
      loadCredentials();
    }
  };

  // const handleRestore = async () => {
  //   await restoreProject(deleteId);

  //   setDeleteId("");
  //   setSelectedItem(null);
  //   setOpenRestore(false);

  //   loadProjects();
  // };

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
                <Typography>Total Credentials</Typography>
                <Typography fontWeight={700}>
                  {totalCredentials}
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
          placeholder="Search Credential..."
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
          New Credential
        </Button>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Project</TableCell>
              <TableCell>Username</TableCell>
              <TableCell>Password</TableCell>
              <TableCell>URL</TableCell>
              <TableCell>Created By</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {credentials.length > 0 ? (
              credentials.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{item.name}</TableCell>

                  <TableCell>{item.description || "-"}</TableCell>

                  <TableCell>{item.project?.name || "-"}</TableCell>

                  <TableCell>{item.username || "-"}</TableCell>

                  <TableCell>{item.password || "-"}</TableCell>

                  <TableCell>{item.url || "-"}</TableCell>

                  <TableCell>{item.createdBy?.name || "-"}</TableCell>

                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => openEditDialog(item)}
                      >
                        Edit
                      </Button>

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
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={8}
                  align="center"
                >
                  {credentialLoading
                    ? "Loading..."
                    : "No Credentials Found"}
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
          setFormData(initialCredential);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Credential</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              name="name"
              label="Name"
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
              select
              fullWidth
              name="project"
              label="Project"
              value={formData.project}
              onChange={handleFormChange(setFormData)}
            >
              {projects.map((project) => (
                <MenuItem key={project._id} value={project._id}>
                  {project.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              name="username"
              label="Username"
              value={formData.username}
              onChange={handleFormChange(setFormData)}
            />

            <TextField
              fullWidth
              name="password"
              label="Password"
              value={formData.password}
              onChange={handleFormChange(setFormData)}
            />

            <TextField
              fullWidth
              name="url"
              label="URL"
              value={formData.url}
              onChange={handleFormChange(setFormData)}
            />

            <TextField
              select
              fullWidth
              name="createdBy"
              label="Created By"
              value={formData.createdBy}
              onChange={handleFormChange(setFormData)}
            >
              {users.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  {user.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenCreate(false);
              setFormData(initialCredential);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={credentialLoading}
          >
            {credentialLoading ? "Creating..." : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={openEdit}
        onClose={() => {
          setOpenEdit(false);
          setEditData(initialCredential);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Credential</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              name="name"
              label="Name"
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
              select
              fullWidth
              name="project"
              label="Project"
              value={editData.project}
              onChange={handleFormChange(setEditData)}
            >
              {projects.map((project) => (
                <MenuItem key={project._id} value={project._id}>
                  {project.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              name="username"
              label="Username"
              value={editData.username}
              onChange={handleFormChange(setEditData)}
            />

            <TextField
              fullWidth
              name="password"
              label="Password"
              value={editData.password}
              onChange={handleFormChange(setEditData)}
            />

            <TextField
              fullWidth
              name="url"
              label="URL"
              value={editData.url}
              onChange={handleFormChange(setEditData)}
            />

            <TextField
              select
              fullWidth
              name="createdBy"
              label="Created By"
              value={editData.createdBy}
              onChange={handleFormChange(setEditData)}
            >
              {users.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  {user.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenEdit(false);
              setEditData(initialCredential);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleEdit}
            disabled={credentialLoading}
          >
            {credentialLoading ? "Updating..." : "Update"}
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
        <DialogTitle>Delete Credential</DialogTitle>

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
            disabled={credentialLoading}
          >
            {credentialLoading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Restore Dialog */}
      {/* <Dialog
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
            disabled={credentialLoading}
          >
            {credentialLoading ? "Restoring..." : "Restore"}
          </Button>
        </DialogActions>
      </Dialog> */}
    </Box>
  );
};

export default ListCredential;
