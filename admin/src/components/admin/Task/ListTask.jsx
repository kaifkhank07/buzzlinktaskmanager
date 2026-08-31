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
import {
  IconMessage,
  IconTrash,
  IconSend,
} from "@tabler/icons-react";
import {
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
} from "@mui/material";
import { IconChecklist, IconSearch } from "@tabler/icons-react";

import { MyContext } from "../../../context/MyContext/MyContext";

const initialTask = {
  _id: "",
  name: "",
  description: "",
  priority: "medium",
  status: "to-do",
  dueDate: "",
  completedDate: "",
  project: "",
  assignedTo: "",
};

const ListTask = () => {
  const {
    // Tasks
    tasks,
    totalTasks,
    taskLoading,
    createTask,
    getTasks,
    updateTask,
    updateTaskStatus,
    deleteTask,
    restoreTask,
    purgeDeletedTasks,

    // Projects
    projects,
    getProjects,

    // Users
    users,
    getUsers,
  } = useContext(MyContext);

  const {
    taskComments,
    taskCommentLoading,
    getTaskComments,
    createTaskComment,
    deleteTaskComment,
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
  const [openStatus, setOpenStatus] = useState(false);
  const [openPurge, setOpenPurge] = useState(false);

  const [statusData, setStatusData] = useState({
    status: "",
    message: "",
  });

  const [formData, setFormData] = useState(initialTask);
  const [editData, setEditData] = useState(initialTask);


  const [openComments, setOpenComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const totalPages = Math.max(
    1,
    Math.ceil(totalTasks / limit)
  );

  useEffect(() => {
    getProjects({ limit: 1000 });
    getUsers({ limit: 1000 });
  }, []);

  useEffect(() => {
    loadTasks();
  }, [page, search]);

  const loadTasks = () => {
    getTasks({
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

  const handleCreate = async () => {
    await createTask(formData);

    setFormData(initialTask);
    setOpenCreate(false);

    loadTasks();
  };

  const handleEdit = async () => {
    const payload = { ...editData };

    delete payload._id;

    await updateTask(editData._id, payload);

    setEditData(initialTask);
    setOpenEdit(false);

    loadTasks();
  };

  const handleDelete = async () => {
    await deleteTask(deleteId);

    setDeleteId("");
    setSelectedItem(null);
    setOpenDelete(false);

    loadTasks();
  };

  const handleRestore = async () => {
    await restoreTask(deleteId);

    setDeleteId("");
    setSelectedItem(null);
    setOpenRestore(false);

    loadTasks();
  };

  const handleStatusUpdate = async () => {
    await updateTaskStatus(
      selectedItem._id,
      statusData
    );

    setStatusData({
      status: "",
      message: "",
    });

    setSelectedItem(null);
    setOpenStatus(false);

    loadTasks();
  };

  const handlePurge = async () => {
    await purgeDeletedTasks();
    setOpenPurge(false);
    loadTasks();
  };


  const handleOpenComments = async (task) => {
    setSelectedItem(task);

    await getTaskComments(task._id);

    setOpenComments(true);
  };

  const handleCommentSubmit = async () => {
    if (!commentText.trim()) return;

    await createTaskComment(selectedItem._id, {
      text: commentText,
    });

    setCommentText("");

    await getTaskComments(selectedItem._id);
  };

  const handleCommentDelete = async (commentId) => {
    await deleteTaskComment(commentId);

    await getTaskComments(selectedItem._id);
  };

  return (
    <Box>
      {/* Summary */}
      <Grid container spacing={3} mb={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Box bgcolor="primary.light" p={3}>
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
            >
              <Box
                width={40}
                height={40}
                bgcolor="primary.main"
                display="flex"
                justifyContent="center"
                alignItems="center"
              >
                <IconChecklist
                  color="white"
                  size={22}
                />
              </Box>

              <Box>
                <Typography>Total Tasks</Typography>
                <Typography fontWeight={700}>
                  {totalTasks}
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Grid>
      </Grid>

      {/* Search */}
      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        justifyContent="space-between"
        spacing={2}
        mb={3}
      >
        <TextField
          size="small"
          placeholder="Search Task..."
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
          sx={{
            maxWidth: 350,
          }}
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
            onClick={() =>
              setOpenCreate(true)
            }
          >
            New Task
          </Button>
        </Stack>
      </Stack>

      {/* Table */}
      <Box sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Project</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Assigned Date</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Deleted</TableCell>
              <TableCell align="center">
                Actions
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {tasks.length ? (
              tasks.map((task) => (
                <TableRow key={task._id}>
                  <TableCell>
                    <Typography fontWeight={600}>
                      {task.name}
                    </Typography>

                    {/* <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {task.description}
                    </Typography> */}
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={task.priority}
                      color={
                        task.priority === "urgent"
                          ? "error"
                          : task.priority === "high"
                            ? "warning"
                            : task.priority === "medium"
                              ? "primary"
                              : "success"
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={task.status}
                      color={
                        task.status === "completed"
                          ? "success"
                          : task.status === "review"
                            ? "warning"
                            : task.status ===
                              "in-progress"
                              ? "info"
                              : "default"
                      }
                    />
                  </TableCell>

                  <TableCell>
                    {task.project?.name || "-"}
                  </TableCell>

                  <TableCell>
                    {task.assignedTo?.name || "-"}
                  </TableCell>

                  <TableCell>
                    {formatDate(task.assignedDate)}
                  </TableCell>

                  <TableCell>
                    {formatDate(task.dueDate) || "-"}
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        task.isDeleted
                          ? "Yes"
                          : "No"
                      }
                      color={
                        task.isDeleted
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
                        disabled={task.isDeleted}
                        onClick={() => {

                          setEditData({
                            _id: task._id,
                            name: task.name,
                            description:
                              task.description,
                            priority:
                              task.priority,
                            dueDate:
                              task.dueDate?.split(
                                "T"
                              )[0] || "",
                            completedDate:
                              task.completedDate?.split(
                                "T"
                              )[0] || "",
                            project:
                              task.project?._id ||
                              "",
                            assignedTo:
                              task.assignedTo?._id ||
                              "",
                          });

                          setOpenEdit(true);

                        }}
                      >
                        Edit
                      </Button>

                      <Button
                        size="small"
                        color="secondary"
                        variant="contained"
                        disabled={task.isDeleted}
                        onClick={() => {
                          setSelectedItem(task);

                          setStatusData({
                            status: task.status,
                            message: "",
                          });

                          setOpenStatus(true);
                        }}
                      >
                        Status
                      </Button>

                      {task.isDeleted ? (

                        <Button
                          size="small"
                          color="success"
                          variant="contained"
                          onClick={() => {
                            setDeleteId(task._id);
                            setSelectedItem(task);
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
                            setDeleteId(task._id);
                            setSelectedItem(task);
                            setOpenDelete(true);
                          }}
                        >
                          Delete
                        </Button>
                      )}

                      <Button
                        size="small"
                        color="info"
                        variant="contained"
                        startIcon={<IconMessage size={16} />}
                        onClick={() => handleOpenComments(task)}
                      >
                        Comments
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
                  {taskLoading
                    ? "Loading..."
                    : "No Tasks Found"}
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

        <Stack
          direction="row"
          spacing={1}
        >
          <Button
            disabled={page === 1}
            onClick={() =>
              setPage((p) => p - 1)
            }
          >
            Prev
          </Button>

          <Button
            disabled={
              page >= totalPages
            }
            onClick={() =>
              setPage((p) => p + 1)
            }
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
          setFormData(initialTask);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Task</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              name="name"
              label="Task Name"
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
              name="priority"
              label="Priority"
              value={formData.priority}
              onChange={handleFormChange(setFormData)}
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="urgent">Urgent</MenuItem>
            </TextField>

            <TextField
              fullWidth
              type="date"
              name="dueDate"
              label="Due Date"
              InputLabelProps={{ shrink: true }}
              value={formData.dueDate}
              onChange={handleFormChange(setFormData)}
            />

            <TextField
              fullWidth
              select
              name="project"
              label="Project"
              value={formData.project}
              onChange={handleFormChange(setFormData)}
            >
              {projects.map((project) => (
                <MenuItem
                  key={project._id}
                  value={project._id}
                >
                  {project.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              select
              name="assignedTo"
              label="Assigned To"
              value={formData.assignedTo}
              onChange={handleFormChange(setFormData)}
            >
              <MenuItem value="">
                Unassigned
              </MenuItem>

              {users.map((user) => (
                <MenuItem
                  key={user._id}
                  value={user._id}
                >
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
              setFormData(initialTask);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={taskLoading}
          >
            {taskLoading
              ? "Creating..."
              : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={openEdit}
        onClose={() => {
          setOpenEdit(false);
          setEditData(initialTask);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Task</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              name="name"
              label="Task Name"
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
              name="priority"
              label="Priority"
              value={editData.priority}
              onChange={handleFormChange(setEditData)}
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="urgent">Urgent</MenuItem>
            </TextField>

            <TextField
              fullWidth
              type="date"
              name="dueDate"
              label="Due Date"
              InputLabelProps={{ shrink: true }}
              value={editData.dueDate}
              onChange={handleFormChange(setEditData)}
            />

            <TextField
              fullWidth
              select
              name="project"
              label="Project"
              value={editData.project}
              onChange={handleFormChange(setEditData)}
            >
              {projects.map((project) => (
                <MenuItem
                  key={project._id}
                  value={project._id}
                >
                  {project.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              select
              name="assignedTo"
              label="Assigned To"
              value={editData.assignedTo}
              onChange={handleFormChange(setEditData)}
            >
              <MenuItem value="">
                Unassigned
              </MenuItem>

              {users.map((user) => (
                <MenuItem
                  key={user._id}
                  value={user._id}
                >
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
              setEditData(initialTask);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleEdit}
            disabled={taskLoading}
          >
            {taskLoading
              ? "Updating..."
              : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog
        open={openStatus}
        onClose={() => {
          setOpenStatus(false);
          setSelectedItem(null);
          setStatusData({
            status: "",
            message: "",
          });
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Update Task Status
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <Typography fontWeight={600}>
              {selectedItem?.name}
            </Typography>

            <TextField
              select
              fullWidth
              label="Status"
              value={statusData.status}
              onChange={(e) =>
                setStatusData((prev) => ({
                  ...prev,
                  status: e.target.value,
                }))
              }
            >
              <MenuItem value="to-do">
                To Do
              </MenuItem>

              <MenuItem value="in-progress">
                In Progress
              </MenuItem>

              <MenuItem value="review">
                Review
              </MenuItem>

              <MenuItem value="completed">
                Completed
              </MenuItem>
            </TextField>

            <TextField
              fullWidth
              multiline
              rows={4}
              label="Message"
              placeholder="Optional message..."
              value={statusData.message}
              onChange={(e) =>
                setStatusData((prev) => ({
                  ...prev,
                  message: e.target.value,
                }))
              }
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenStatus(false);
              setSelectedItem(null);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleStatusUpdate}
            disabled={taskLoading}
          >
            {taskLoading
              ? "Updating..."
              : "Update Status"}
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
        <DialogTitle>Delete Task</DialogTitle>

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
            disabled={taskLoading}
          >
            {taskLoading ? "Deleting..." : "Delete"}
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
        <DialogTitle>Restore Task</DialogTitle>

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
            disabled={taskLoading}
          >
            {taskLoading ? "Restoring..." : "Restore"}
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
            Are you sure you want to <strong>permanently delete all</strong> soft-deleted tasks? This action cannot be undone.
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
            disabled={taskLoading}
          >
            {taskLoading ? "Deleting..." : "Delete All Permanently"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Comment Dialog */}
      <Dialog
        open={openComments}
        onClose={() => {
          setOpenComments(false);
          setSelectedItem(null);
          setCommentText("");
        }}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          Comments
        </DialogTitle>

        <DialogContent>

          <Typography
            fontWeight={600}
            mb={2}
          >
            {selectedItem?.name}
          </Typography>

          <Stack
            direction="row"
            spacing={2}
            mb={3}
          >
            <TextField
              fullWidth
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) =>
                setCommentText(e.target.value)
              }
            />

            <Button
              variant="contained"
              onClick={handleCommentSubmit}
            >
              <IconSend size={18} />
            </Button>
          </Stack>

          <Divider sx={{ mb: 2 }} />

          {taskComments.length ? (

            <List>

              {taskComments.map((comment) => (

                <React.Fragment key={comment._id}>

                  <ListItem
                    secondaryAction={
                      <IconButton
                        color="error"
                        onClick={() =>
                          handleCommentDelete(comment._id)
                        }
                      >
                        <IconTrash size={18} />
                      </IconButton>
                    }
                  >

                    <ListItemText
                      primary={comment.text}
                      secondary={`${comment.commentedBy?.name} • ${new Date(
                        comment.createdAt
                      ).toLocaleString()}`}
                    />

                  </ListItem>

                  <Divider />

                </React.Fragment>

              ))}

            </List>

          ) : (

            <Typography
              color="text.secondary"
              align="center"
              py={3}
            >
              No comments yet.
            </Typography>

          )}

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() => {
              setOpenComments(false);
              setSelectedItem(null);
              setCommentText("");
            }}
          >
            Close
          </Button>

        </DialogActions>

      </Dialog>
    </Box>
  );
};

export default ListTask;


// {
//   <TextField
//     select
//     size="small"
//     value={task.status}
//     onChange={(e) =>
//       updateTaskStatus(task._id, {
//         status: e.target.value,
//         message: "",
//       })
//     }
//   >
//     <MenuItem value="to-do">To Do</MenuItem>
//     <MenuItem value="in-progress">In Progress</MenuItem>
//     <MenuItem value="review">Review</MenuItem>
//     <MenuItem value="completed">Completed</MenuItem>
//   </TextField>
// }
