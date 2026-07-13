import express from "express";
import {
    createTask,
    getTasks,
    getTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    restoreTask,
    getMyTasks,
} from "../controllers/task.controller.js";
import { authenticate } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createTaskSchema,
    updateTaskSchema,
    updateTaskStatusSchema,
} from "../validations/task.validation.js";

const taskRouter = express.Router();

taskRouter.post(
    "/create",
    authenticate,
    validate(createTaskSchema),
    createTask
);

taskRouter.get(
    "/list",
    authenticate,
    getTasks
);

taskRouter.get(
    "/details/:id",
    authenticate,
    getTask
);

taskRouter.get(
    "/my-tasks",
    authenticate,
    getMyTasks
);

taskRouter.put(
    "/details/:id",
    authenticate,
    validate(updateTaskSchema),
    updateTask
);

taskRouter.patch(
    "/status/:id",
    authenticate,
    validate(updateTaskStatusSchema),
    updateTaskStatus
);

taskRouter.delete(
    "/details/:id",
    authenticate,
    deleteTask
);

taskRouter.patch(
    "/restore/:id",
    authenticate,
    restoreTask
);

export default taskRouter;