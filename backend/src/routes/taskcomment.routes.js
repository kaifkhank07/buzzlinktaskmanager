import express from "express";
import {
    createTaskComment,
    getTaskComments,
    getTaskComment,
    updateTaskComment,
    deleteTaskComment,
} from "../controllers/taskcomment.controller.js";
import { authenticate } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createTaskCommentSchema,
    updateTaskCommentSchema,
} from "../validations/taskcomment.validation.js";

const taskCommentRouter = express.Router();

taskCommentRouter.post(
    "/create/:taskId",
    authenticate,
    validate(createTaskCommentSchema),
    createTaskComment
);

taskCommentRouter.get(
    "/list/:taskId",
    authenticate,
    getTaskComments
);

taskCommentRouter.get(
    "/details/:id",
    authenticate,
    getTaskComment
);

taskCommentRouter.put(
    "/details/:id",
    authenticate,
    validate(updateTaskCommentSchema),
    updateTaskComment
);

taskCommentRouter.delete(
    "/details/:id",
    authenticate,
    deleteTaskComment
);

export default taskCommentRouter;