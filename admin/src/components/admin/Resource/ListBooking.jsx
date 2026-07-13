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

const initialBooking = {
    _id: "",
    name: "",
    description: "",
    resource: "",
    project: "",
    bookedBy: "",
    startTime: "",
    endTime: "",
    status: "approved",
};

const ListBooking = () => {
    const {
        resourceBookings,
        totalResourceBookings,
        resourceBookingLoading,

        resources,
        getResources,

        projects,
        getProjects,

        users,
        getUsers,

        createResourceBooking,
        updateResourceBooking,
        deleteResourceBooking,
        getResourceBookings,
    } = useContext(MyContext);

    const [page, setPage] = useState(1);
    const limit = 10;
    const [search, setSearch] = useState("");

    const [selectedItem, setSelectedItem] = useState(null);

    const [deleteId, setDeleteId] = useState("");

    const [openCreate, setOpenCreate] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);

    const [formData, setFormData] = useState(initialBooking);
    const [editData, setEditData] = useState(initialBooking);

    const totalPages = Math.max(1, Math.ceil(totalResourceBookings / limit));

    useEffect(() => {
        getResources({ limit: 1000 });
        getProjects({ limit: 1000 });
        getUsers({ limit: 1000 });
    }, []);

    useEffect(() => {
        loadBookings();
    }, [page, search]);

    const loadBookings = () => {
        getResourceBookings({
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

    // const formatDate = (date) =>
    //     date ? new Date(date).toLocaleDateString() : "-";
    const formatDate = (date) =>
        date
            ? new Date(date).toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            })
            : "-";

    const resetCreateForm = () => {
        setFormData(initialBooking);
        setOpenCreate(false);
    };

    const resetEditForm = () => {
        setEditData(initialBooking);
        setOpenEdit(false);
    };

    const openEditDialog = (booking) => {
        setEditData({
            _id: booking._id,
            name: booking.name || "",
            description: booking.description || "",
            resource: booking.resource?._id || "",
            project: booking.project?._id || "",
            bookedBy: booking.bookedBy?._id || "",
            startTime: booking.startTime
                ? new Date(new Date(booking.startTime).getTime() - new Date(booking.startTime).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
                : "",
            endTime: booking.endTime
                ? new Date(new Date(booking.endTime).getTime() - new Date(booking.endTime).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
                : "",
            status: booking.status || "approved",
        });

        setOpenEdit(true);
    };

    const handleCreate = async () => {
        const payload = {
            ...formData,
            resource: formData.resource === "" ? null : formData.resource,
        };
        const res = await createResourceBooking(payload);

        if (res?.success) {
            resetCreateForm();
            loadBookings();
        }
    };

    const handleEdit = async () => {
        const payload = { ...editData };
        delete payload._id;
        if (payload.resource === "") {
            payload.resource = null;
        }

        const res = await updateResourceBooking(editData._id, payload);

        if (res?.success) {
            resetEditForm();
            loadBookings();
        }
    };

    const handleDelete = async () => {
        const res = await deleteResourceBooking(deleteId);

        if (res?.success) {
            setDeleteId("");
            setSelectedItem(null);
            setOpenDelete(false);
            loadBookings();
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
                                <Typography>Total Bookings</Typography>
                                <Typography fontWeight={700}>
                                    {totalResourceBookings}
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
                    placeholder="Search Booking..."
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
                    New Booking
                </Button>
            </Stack>

            {/* Table */}
            <Box sx={{ overflowX: "auto" }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Resource</TableCell>
                            <TableCell>Project</TableCell>
                            <TableCell>Booked By</TableCell>
                            <TableCell>Start Time</TableCell>
                            <TableCell>End Time</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="center">Action</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {resourceBookings.length > 0 ? (
                            resourceBookings.map((item) => (
                                <TableRow key={item._id}>
                                    <TableCell>{item.name}</TableCell>

                                    <TableCell>
                                        {item.resource?.name || "No Resource"}
                                    </TableCell>

                                    <TableCell sx={{ textTransform: "capitalize" }}>
                                        {item.project?.name || "-"}
                                    </TableCell>

                                    <TableCell>
                                        {item.bookedBy?.name || "-"}
                                    </TableCell>

                                    <TableCell>
                                        {formatDate(item.startTime)}
                                    </TableCell>

                                    <TableCell>
                                        {formatDate(item.endTime)}
                                    </TableCell>

                                    <TableCell sx={{ textTransform: "capitalize" }}>
                                        <Chip
                                            label={item.status}
                                            size="small"
                                            color={
                                                item.status === "approved"
                                                    ? "success"
                                                    : item.status === "pending"
                                                        ? "warning"
                                                        : "error"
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
                                    {resourceBookingLoading
                                        ? "Loading..."
                                        : "No Resources Booking Found"}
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
                    setFormData(initialBooking);
                }}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Create Resource Booking</DialogTitle>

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
                            select
                            fullWidth
                            label="Resource"
                            name="resource"
                            value={formData.resource}
                            onChange={handleFormChange(setFormData)}
                        >
                            <MenuItem value="">No Resource</MenuItem>
                            {resources.map((r) => (
                                <MenuItem key={r._id} value={r._id}>
                                    {r.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            fullWidth
                            label="Project"
                            name="project"
                            value={formData.project}
                            onChange={handleFormChange(setFormData)}
                        >
                            {projects.map((p) => (
                                <MenuItem key={p._id} value={p._id}>
                                    {p.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            fullWidth
                            label="Booked By"
                            name="bookedBy"
                            value={formData.bookedBy}
                            onChange={handleFormChange(setFormData)}
                        >
                            {users.map((u) => (
                                <MenuItem key={u._id} value={u._id}>
                                    {u.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            fullWidth
                            type="datetime-local"
                            label="Start Time"
                            name="startTime"
                            value={formData.startTime}
                            onChange={handleFormChange(setFormData)}
                            InputLabelProps={{ shrink: true }}
                        />

                        <TextField
                            fullWidth
                            type="datetime-local"
                            label="End Time"
                            name="endTime"
                            value={formData.endTime}
                            onChange={handleFormChange(setFormData)}
                            InputLabelProps={{ shrink: true }}
                        />

                        <TextField
                            select
                            fullWidth
                            label="Status"
                            name="status"
                            value={formData.status}
                            onChange={handleFormChange(setFormData)}
                        >
                            <MenuItem value="approved">Approved</MenuItem>
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="rejected">Rejected</MenuItem>
                        </TextField>
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button
                        onClick={() => {
                            setOpenCreate(false);
                            setFormData(initialBooking);
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleCreate}
                        disabled={resourceBookingLoading}
                    >
                        {resourceBookingLoading ? "Creating..." : "Create"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog
                open={openEdit}
                onClose={() => {
                    setOpenEdit(false);
                    setEditData(initialBooking);
                }}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Edit Resource Booking</DialogTitle>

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
                            select
                            fullWidth
                            label="Resource"
                            name="resource"
                            value={editData.resource}
                            onChange={handleFormChange(setEditData)}
                        >
                            <MenuItem value="">No Resource</MenuItem>
                            {resources.map((r) => (
                                <MenuItem key={r._id} value={r._id}>
                                    {r.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            fullWidth
                            label="Project"
                            name="project"
                            value={editData.project}
                            onChange={handleFormChange(setEditData)}
                        >
                            {projects.map((p) => (
                                <MenuItem key={p._id} value={p._id}>
                                    {p.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            fullWidth
                            label="Booked By"
                            name="bookedBy"
                            value={editData.bookedBy}
                            onChange={handleFormChange(setEditData)}
                        >
                            {users.map((u) => (
                                <MenuItem key={u._id} value={u._id}>
                                    {u.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            fullWidth
                            type="datetime-local"
                            label="Start Time"
                            name="startTime"
                            value={editData.startTime}
                            onChange={handleFormChange(setEditData)}
                            InputLabelProps={{ shrink: true }}
                        />

                        <TextField
                            fullWidth
                            type="datetime-local"
                            label="End Time"
                            name="endTime"
                            value={editData.endTime}
                            onChange={handleFormChange(setEditData)}
                            InputLabelProps={{ shrink: true }}
                        />

                        <TextField
                            select
                            fullWidth
                            label="Status"
                            name="status"
                            value={editData.status}
                            onChange={handleFormChange(setEditData)}
                        >
                            <MenuItem value="approved">Approved</MenuItem>
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="rejected">Rejected</MenuItem>
                        </TextField>
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button
                        onClick={() => {
                            setOpenEdit(false);
                            setEditData(initialBooking);
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleEdit}
                        disabled={resourceBookingLoading}
                    >
                        {resourceBookingLoading ? "Updating..." : "Update"}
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
                <DialogTitle>Delete Resource Booking</DialogTitle>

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
                        disabled={resourceBookingLoading}
                    >
                        {resourceBookingLoading ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ListBooking;
