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
  Divider,
} from "@mui/material";
import { IconUsers, IconSearch } from "@tabler/icons-react";

import { MyContext } from "../../../context/MyContext/MyContext";

const createEmptyCredential = () => ({
  _id: "",
  name: "",
  scope: "project",
  credentialType: "general",
  description: "",
  customer: "",
  project: "",
  general: {
    username: "",
    password: "",
    url: "",
  },
  development: {
    livePublicUrl: "",
    designUrl: "",
    adminAccess: { url: "", username: "", password: "" },
    serverHosting: {
      provider: "",
      host: "",
      port: "",
      panelUrl: "",
      username: "",
      password: "",
      sshKey: "",
      notes: "",
    },
    sourceRepo: {
      provider: "",
      repoUrl: "",
      branch: "",
      username: "",
      token: "",
    },
    cloudStorage: {
      provider: "",
      bucketName: "",
      region: "",
      endpointUrl: "",
      accessKeyId: "",
      secretKey: "",
    },
    envFile: null,
  },
  envFileUpload: null,
  removeEnvFile: false,
  createdBy: "",
});

const buildAdminPayload = (state) => {
  const scope = state.scope || "project";
  const base = {
    name: state.name,
    scope,
    credentialType: state.credentialType || "general",
    description: state.description,
    customer: scope === "company" ? state.customer || undefined : undefined,
    project: scope === "company" ? undefined : state.project || undefined,
    createdBy: state.createdBy || undefined,
  };

  if (base.credentialType === "development") {
    return {
      ...base,
      development: {
        livePublicUrl: state.development.livePublicUrl,
        designUrl: state.development.designUrl,
        adminAccess: state.development.adminAccess,
        serverHosting: state.development.serverHosting,
        sourceRepo: state.development.sourceRepo,
        cloudStorage: state.development.cloudStorage,
        removeEnvFile: state.removeEnvFile,
      },
      envFileUpload: state.envFileUpload,
    };
  }

  return {
    ...base,
    general: state.general,
  };
};

const CredentialFormFields = ({ data, setData, projects, customers, users }) => {
  const handleRootChange = (e) => {
    const { name, value } = e.target;
    if (name === "scope") {
      setData((prev) => ({
        ...prev,
        scope: value,
        project: value === "company" ? "" : prev.project,
      }));
      return;
    }
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGeneralChange = (field) => (e) => {
    const { value } = e.target;
    setData((prev) => ({
      ...prev,
      general: {
        ...prev.general,
        [field]: value,
      },
    }));
  };

  const handleDevFieldChange = (field) => (e) => {
    const { value } = e.target;
    setData((prev) => ({
      ...prev,
      development: {
        ...prev.development,
        [field]: value,
      },
    }));
  };

  const handleDevNestedChange = (section, field) => (e) => {
    const { value } = e.target;
    setData((prev) => ({
      ...prev,
      development: {
        ...prev.development,
        [section]: {
          ...(prev.development[section] || {}),
          [field]: value,
        },
      },
    }));
  };

  const selectedEnvName =
    data.envFileUpload?.name ||
    (!data.removeEnvFile && data.development?.envFile?.hasFile
      ? data.development.envFile.fileName
      : "");

  return (
    <Stack spacing={2} mt={1}>
      <TextField
        select
        fullWidth
        name="scope"
        label="Credential Scope"
        value={data.scope || "project"}
        onChange={handleRootChange}
      >
        <MenuItem value="project">Project Credential</MenuItem>
        <MenuItem value="company">Company Credential (Independent)</MenuItem>
      </TextField>

      <TextField
        select
        fullWidth
        name="credentialType"
        label="Credential Type"
        value={data.credentialType || "general"}
        onChange={handleRootChange}
      >
        <MenuItem value="general">General</MenuItem>
        <MenuItem value="development">Development</MenuItem>
      </TextField>

      <TextField
        fullWidth
        name="name"
        label="Name"
        value={data.name}
        onChange={handleRootChange}
      />

      <TextField
        fullWidth
        multiline
        rows={2}
        name="description"
        label="Description"
        value={data.description}
        onChange={handleRootChange}
      />

      {data.scope === "company" ? (
        <TextField
          select
          fullWidth
          name="customer"
          label="Customer"
          value={data.customer || ""}
          onChange={handleRootChange}
        >
          {customers.map((customer) => (
            <MenuItem key={customer._id} value={customer._id}>
              {customer.name}
            </MenuItem>
          ))}
        </TextField>
      ) : (
        <TextField
          select
          fullWidth
          name="project"
          label="Project"
          value={data.project}
          onChange={handleRootChange}
        >
          {projects.map((project) => (
            <MenuItem key={project._id} value={project._id}>
              {project.name}
            </MenuItem>
          ))}
        </TextField>
      )}

      {data.credentialType !== "development" ? (
        <>
          <TextField
            fullWidth
            label="Username"
            value={data.general?.username || ""}
            onChange={handleGeneralChange("username")}
          />

          <TextField
            fullWidth
            label="Password"
            value={data.general?.password || ""}
            onChange={handleGeneralChange("password")}
          />

          <TextField
            fullWidth
            label="URL"
            value={data.general?.url || ""}
            onChange={handleGeneralChange("url")}
          />
        </>
      ) : (
        <>
          <Divider textAlign="left">Live & Design URLs</Divider>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Live Public URL"
                value={data.development?.livePublicUrl || ""}
                onChange={handleDevFieldChange("livePublicUrl")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Design URL"
                value={data.development?.designUrl || ""}
                onChange={handleDevFieldChange("designUrl")}
              />
            </Grid>
          </Grid>

          <Divider textAlign="left">Admin Panel Access</Divider>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Admin URL"
                value={data.development?.adminAccess?.url || ""}
                onChange={handleDevNestedChange("adminAccess", "url")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Admin Username"
                value={data.development?.adminAccess?.username || ""}
                onChange={handleDevNestedChange("adminAccess", "username")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Admin Password"
                value={data.development?.adminAccess?.password || ""}
                onChange={handleDevNestedChange("adminAccess", "password")}
              />
            </Grid>
          </Grid>

          <Divider textAlign="left">Server & Hosting</Divider>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Provider"
                value={data.development?.serverHosting?.provider || ""}
                onChange={handleDevNestedChange("serverHosting", "provider")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Host / IP"
                value={data.development?.serverHosting?.host || ""}
                onChange={handleDevNestedChange("serverHosting", "host")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Port"
                value={data.development?.serverHosting?.port || ""}
                onChange={handleDevNestedChange("serverHosting", "port")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Panel URL"
                value={data.development?.serverHosting?.panelUrl || ""}
                onChange={handleDevNestedChange("serverHosting", "panelUrl")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Server Username"
                value={data.development?.serverHosting?.username || ""}
                onChange={handleDevNestedChange("serverHosting", "username")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Server Password"
                value={data.development?.serverHosting?.password || ""}
                onChange={handleDevNestedChange("serverHosting", "password")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="SSH Key"
                value={data.development?.serverHosting?.sshKey || ""}
                onChange={handleDevNestedChange("serverHosting", "sshKey")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Server Notes"
                value={data.development?.serverHosting?.notes || ""}
                onChange={handleDevNestedChange("serverHosting", "notes")}
              />
            </Grid>
          </Grid>

          <Divider textAlign="left">Source Repository</Divider>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Git Provider"
                value={data.development?.sourceRepo?.provider || ""}
                onChange={handleDevNestedChange("sourceRepo", "provider")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Repository URL"
                value={data.development?.sourceRepo?.repoUrl || ""}
                onChange={handleDevNestedChange("sourceRepo", "repoUrl")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Branch"
                value={data.development?.sourceRepo?.branch || ""}
                onChange={handleDevNestedChange("sourceRepo", "branch")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Repo Username"
                value={data.development?.sourceRepo?.username || ""}
                onChange={handleDevNestedChange("sourceRepo", "username")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Access Token / Password"
                value={data.development?.sourceRepo?.token || ""}
                onChange={handleDevNestedChange("sourceRepo", "token")}
              />
            </Grid>
          </Grid>

          <Divider textAlign="left">Cloud Storage Details</Divider>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Storage Provider"
                value={data.development?.cloudStorage?.provider || ""}
                onChange={handleDevNestedChange("cloudStorage", "provider")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Bucket / Container"
                value={data.development?.cloudStorage?.bucketName || ""}
                onChange={handleDevNestedChange("cloudStorage", "bucketName")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Region"
                value={data.development?.cloudStorage?.region || ""}
                onChange={handleDevNestedChange("cloudStorage", "region")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Endpoint URL"
                value={data.development?.cloudStorage?.endpointUrl || ""}
                onChange={handleDevNestedChange("cloudStorage", "endpointUrl")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Access Key ID"
                value={data.development?.cloudStorage?.accessKeyId || ""}
                onChange={handleDevNestedChange("cloudStorage", "accessKeyId")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Secret Access Key"
                value={data.development?.cloudStorage?.secretKey || ""}
                onChange={handleDevNestedChange("cloudStorage", "secretKey")}
              />
            </Grid>
          </Grid>

          <Divider textAlign="left">Environment (.env) File</Divider>
          <Stack direction="row" spacing={2} alignItems="center">
            <Button variant="outlined" component="label">
              {selectedEnvName ? `Selected: ${selectedEnvName}` : "Upload .env File"}
              <input
                type="file"
                hidden
                accept=".env,.txt,text/plain"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setData((prev) => ({
                      ...prev,
                      envFileUpload: file,
                      removeEnvFile: false,
                    }));
                  }
                }}
              />
            </Button>
            {selectedEnvName && (
              <Button
                color="error"
                size="small"
                onClick={() =>
                  setData((prev) => ({
                    ...prev,
                    envFileUpload: null,
                    removeEnvFile: true,
                  }))
                }
              >
                Remove .env
              </Button>
            )}
          </Stack>
        </>
      )}

      <TextField
        select
        fullWidth
        name="createdBy"
        label="Created By"
        value={data.createdBy}
        onChange={handleRootChange}
      >
        {users.map((user) => (
          <MenuItem key={user._id} value={user._id}>
            {user.name}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
};

const ListCredential = () => {
  const {
    credentials,
    totalCredentials,
    credentialLoading,

    projects,
    getProjects,

    customers,
    getCustomers,

    users,
    getUsers,

    createCredential,
    updateCredential,
    deleteCredential,
    getCredentials,
    getCredentialById,
    downloadCredentialEnvFile,
  } = useContext(MyContext);

  const [page, setPage] = useState(1);
  const limit = 10;
  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState("");
  const [credentialTypeFilter, setCredentialTypeFilter] = useState("");
  const [revealedPasswords, setRevealedPasswords] = useState({});
  const [visiblePasswords, setVisiblePasswords] = useState({});

  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteId, setDeleteId] = useState("");

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  const [formData, setFormData] = useState(createEmptyCredential);
  const [editData, setEditData] = useState(createEmptyCredential);

  const totalPages = Math.max(1, Math.ceil(totalCredentials / limit));

  useEffect(() => {
    Promise.all([
      getProjects({ limit: 1000 }),
      getCustomers({ limit: 1000 }),
      getUsers({ limit: 1000 }),
    ]);
  }, []);

  useEffect(() => {
    loadCredentials();
  }, [page, search, credentialTypeFilter, scopeFilter]);

  const loadCredentials = () => {
    getCredentials({
      page,
      limit,
      search,
      scope: scopeFilter,
      credentialType: credentialTypeFilter,
    });
  };

  const resetCreateForm = () => {
    setFormData(createEmptyCredential());
    setOpenCreate(false);
  };

  const resetEditForm = () => {
    setEditData(createEmptyCredential());
    setOpenEdit(false);
  };

  const toggleRevealPassword = async (item) => {
    const isVisible = !!visiblePasswords[item._id];
    if (!isVisible && revealedPasswords[item._id] === undefined) {
      try {
        const res = await getCredentialById(item._id);
        const cred = res?.data;
        const secret =
          cred?.credentialType === "development"
            ? cred?.development?.adminAccess?.password || ""
            : cred?.general?.password || "";
        setRevealedPasswords((prev) => ({ ...prev, [item._id]: secret }));
      } catch {
        return;
      }
    }
    setVisiblePasswords((prev) => ({ ...prev, [item._id]: !isVisible }));
  };

  const openEditDialog = async (item) => {
    try {
      const res = await getCredentialById(item._id);
      const credential = res?.data || item;
      const gen = credential.general || {};
      const dev = credential.development || {};

      setEditData({
        _id: credential._id,
        name: credential.name || "",
        scope: credential.scope || (credential.project ? "project" : "company"),
        credentialType: credential.credentialType || "general",
        description: credential.description || "",
        customer:
          (typeof credential.customer === "object"
            ? credential.customer?._id
            : credential.customer) || "",
        project: credential.project?._id || "",
        general: {
          username: gen.username || "",
          password: gen.password || "",
          url: gen.url || "",
        },
        development: {
          livePublicUrl: dev.livePublicUrl || "",
          designUrl: dev.designUrl || "",
          adminAccess: {
            url: dev.adminAccess?.url || "",
            username: dev.adminAccess?.username || "",
            password: dev.adminAccess?.password || "",
          },
          serverHosting: {
            provider: dev.serverHosting?.provider || "",
            host: dev.serverHosting?.host || "",
            port: dev.serverHosting?.port || "",
            panelUrl: dev.serverHosting?.panelUrl || "",
            username: dev.serverHosting?.username || "",
            password: dev.serverHosting?.password || "",
            sshKey: dev.serverHosting?.sshKey || "",
            notes: dev.serverHosting?.notes || "",
          },
          sourceRepo: {
            provider: dev.sourceRepo?.provider || "",
            repoUrl: dev.sourceRepo?.repoUrl || "",
            branch: dev.sourceRepo?.branch || "",
            username: dev.sourceRepo?.username || "",
            token: dev.sourceRepo?.token || "",
          },
          cloudStorage: {
            provider: dev.cloudStorage?.provider || "",
            bucketName: dev.cloudStorage?.bucketName || "",
            region: dev.cloudStorage?.region || "",
            endpointUrl: dev.cloudStorage?.endpointUrl || "",
            accessKeyId: dev.cloudStorage?.accessKeyId || "",
            secretKey: dev.cloudStorage?.secretKey || "",
          },
          envFile: dev.envFile || null,
        },
        envFileUpload: null,
        removeEnvFile: false,
        createdBy: credential.createdBy?._id || "",
      });

      setOpenEdit(true);
    } catch {
      // toast handled in getCredentialById
    }
  };

  const handleCreate = async () => {
    const res = await createCredential(buildAdminPayload(formData));

    if (res.success) {
      resetCreateForm();
      loadCredentials();
    }
  };

  const handleEdit = async () => {
    const res = await updateCredential(editData._id, buildAdminPayload(editData));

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

      {/* Search & Filters */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        spacing={2}
        mb={3}
      >
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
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
            sx={{ minWidth: 260 }}
          />

          <TextField
            select
            size="small"
            label="Scope"
            value={scopeFilter}
            onChange={(e) => {
              setPage(1);
              setScopeFilter(e.target.value);
            }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">All Scopes</MenuItem>
            <MenuItem value="project">Project</MenuItem>
            <MenuItem value="company">Company</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            label="Type"
            value={credentialTypeFilter}
            onChange={(e) => {
              setPage(1);
              setCredentialTypeFilter(e.target.value);
            }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">All Types</MenuItem>
            <MenuItem value="general">General</MenuItem>
            <MenuItem value="development">Development</MenuItem>
          </TextField>
        </Stack>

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
              <TableCell>Type</TableCell>
              <TableCell>Scope / Project</TableCell>
              <TableCell>Username</TableCell>
              <TableCell>Password</TableCell>
              <TableCell>URL</TableCell>
              <TableCell>Created By</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {credentials.length > 0 ? (
              credentials.map((item) => {
                const isDev = item.credentialType === "development";
                const displayUser = isDev
                  ? item.development?.adminAccess?.username || "-"
                  : item.general?.username || "-";
                const hasPass = isDev
                  ? Boolean(item.development?.adminAccess?.hasPassword)
                  : Boolean(item.general?.hasPassword);
                const isVisible = !!visiblePasswords[item._id];
                const displayUrl = isDev
                  ? item.development?.livePublicUrl ||
                    item.development?.adminAccess?.url ||
                    item.development?.sourceRepo?.repoUrl ||
                    item.development?.designUrl ||
                    "-"
                  : item.general?.url || "-";

                return (
                  <TableRow key={item._id}>
                    <TableCell>
                      <Typography fontWeight={600}>{item.name}</Typography>
                      {item.description && (
                        <Typography variant="caption" color="text.secondary">
                          {item.description}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={item.credentialType || "general"}
                        color={isDev ? "primary" : "default"}
                        variant="outlined"
                      />
                    </TableCell>

                    <TableCell>
                      {item.scope === "company" ? (
                        <Stack spacing={0.5}>
                          <Chip
                            size="small"
                            label="Company"
                            color="success"
                            variant="outlined"
                            sx={{ width: "fit-content" }}
                          />
                          {item.customer?.name && (
                            <Typography variant="caption" color="text.secondary">
                              {item.customer.name}
                            </Typography>
                          )}
                        </Stack>
                      ) : (
                        item.project?.name || "-"
                      )}
                    </TableCell>

                    <TableCell>{displayUser}</TableCell>

                    <TableCell>
                      {hasPass ? (
                        <Stack direction="row" spacing={1} alignItems="center">
                          <span>
                            {isVisible ? revealedPasswords[item._id] || "••••••••" : "••••••••"}
                          </span>
                          <Button
                            size="small"
                            onClick={() => toggleRevealPassword(item)}
                          >
                            {isVisible ? "Hide" : "Show"}
                          </Button>
                        </Stack>
                      ) : (
                        "-"
                      )}
                    </TableCell>

                    <TableCell>{displayUrl}</TableCell>

                    <TableCell>{item.createdBy?.name || "-"}</TableCell>

                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        {item.development?.envFile?.hasFile && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() =>
                              downloadCredentialEnvFile(
                                item._id,
                                item.development?.envFile?.fileName || ".env"
                              )
                            }
                          >
                            .env
                          </Button>
                        )}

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
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  {credentialLoading ? "Loading..." : "No Credentials Found"}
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
        onClose={resetCreateForm}
        fullWidth
        maxWidth={formData.credentialType === "development" ? "md" : "sm"}
      >
        <DialogTitle>Create Credential</DialogTitle>

        <DialogContent>
          <CredentialFormFields
            data={formData}
            setData={setFormData}
            projects={projects}
            customers={customers}
            users={users}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={resetCreateForm}>Cancel</Button>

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
        onClose={resetEditForm}
        fullWidth
        maxWidth={editData.credentialType === "development" ? "md" : "sm"}
      >
        <DialogTitle>Edit Credential</DialogTitle>

        <DialogContent>
          <CredentialFormFields
            data={editData}
            setData={setEditData}
            projects={projects}
            customers={customers}
            users={users}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={resetEditForm}>Cancel</Button>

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
    </Box>
  );
};

export default ListCredential;
