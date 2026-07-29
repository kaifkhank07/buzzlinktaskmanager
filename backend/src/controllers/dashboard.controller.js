import Project from "../models/project.model.js";
import Task from "../models/task.model.js";
import User from "../models/user.model.js";
import Customer from "../models/customer.model.js";

// 1. Get Super Admin Dashboard Analytics (Global scope across all customers)
export const getSuperAdminDashboard = async (req, res) => {
    try {
        // Fetch all projects in the system (Super Admin access)
        const projects = await Project.find({ isDeleted: false }, "_id name status type createdAt");
        const projectIds = projects.map((p) => p._id);

        // Run queries in parallel
        const [
            totalTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks,
            overdueTasks,
            deletedTasks,
            totalEmployees,
            activeEmployees,
            tasksByStatus,
            tasksByPriority,
            projectTaskStats,
            recentlyCreatedTasks,
            recentlyCompletedTasks,
            employeeTaskStats,
            recentlyCreatedProjects,
            totalCustomers,
            activeCustomers,
        ] = await Promise.all([
            // Total Tasks
            Task.countDocuments({ isDeleted: false }),
            // Pending Tasks
            Task.countDocuments({ status: "to-do", isDeleted: false }),
            // In Progress Tasks
            Task.countDocuments({ status: "in-progress", isDeleted: false }),
            // Completed Tasks
            Task.countDocuments({ status: "completed", isDeleted: false }),
            // Overdue Tasks
            Task.countDocuments({
                status: { $ne: "completed" },
                dueDate: { $lt: new Date() },
                isDeleted: false,
            }),
            // Deleted Tasks
            Task.countDocuments({ isDeleted: true }),
            // Total Employees
            User.countDocuments({ type: "employee", isDeleted: false }),
            // Active Employees
            User.countDocuments({ type: "employee", isActive: true, isDeleted: false }),
            // Tasks by Status
            Task.aggregate([
                { $match: { isDeleted: false } },
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),
            // Tasks by Priority
            Task.aggregate([
                { $match: { isDeleted: false } },
                { $group: { _id: "$priority", count: { $sum: 1 } } },
            ]),
            // Tasks metrics grouped by project
            Task.aggregate([
                { $match: { isDeleted: false } },
                {
                    $group: {
                        _id: "$project",
                        total: { $sum: 1 },
                        completed: {
                            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
                        },
                    },
                },
            ]),
            // Recently Created Tasks
            Task.find({ isDeleted: false })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate("project", "name")
                .populate("assignedTo", "name email"),
            // Recently Completed Tasks
            Task.find({ status: "completed", isDeleted: false })
                .sort({ completedDate: -1 })
                .limit(5)
                .populate("project", "name")
                .populate("assignedTo", "name email"),
            // Task count/workload per Employee
            Task.aggregate([
                { $match: { isDeleted: false, assignedTo: { $exists: true, $ne: null } } },
                {
                    $group: {
                        _id: "$assignedTo",
                        totalTasks: { $sum: 1 },
                        completedTasks: {
                            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
                        },
                        pendingTasks: {
                            $sum: { $cond: [{ $eq: ["$status", "to-do"] }, 1, 0] },
                        },
                        inProgressTasks: {
                            $sum: { $cond: [{ $eq: ["$status", "in-progress"] }, 1, 0] },
                        },
                    },
                },
            ]),
            // Recently Created Projects
            Project.find({ isDeleted: false }, "name createdAt")
                .sort({ createdAt: -1 })
                .limit(5),
            // Total Customers
            Customer.countDocuments({ isDeleted: false }),
            // Active Customers
            Customer.countDocuments({ isActive: true, isDeleted: false }),
        ]);

        // Process project progress details in memory
        const projectProgressMap = {};
        projectTaskStats.forEach((stat) => {
            if (stat._id) {
                projectProgressMap[stat._id.toString()] = {
                    total: stat.total,
                    completed: stat.completed,
                };
            }
        });

        const projectProgress = projects.map((proj) => {
            const stats = projectProgressMap[proj._id.toString()] || { total: 0, completed: 0 };
            return {
                _id: proj._id,
                name: proj.name,
                status: proj.status,
                type: proj.type,
                totalTasks: stats.total,
                completedTasks: stats.completed,
                progress: stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0,
            };
        });

        // Retrieve Employee Info for employee analytics
        const employeeIds = employeeTaskStats.map((stat) => stat._id);
        const employees = await User.find({ _id: { $in: employeeIds } }, "name email");
        const employeeMap = {};
        employees.forEach((emp) => {
            employeeMap[emp._id.toString()] = emp;
        });

        const employeeAnalytics = employeeTaskStats.map((stat) => {
            const empInfo = employeeMap[stat._id.toString()] || { name: "Unassigned User", email: "" };
            return {
                employeeId: stat._id,
                name: empInfo.name,
                email: empInfo.email,
                totalTasks: stat.totalTasks,
                completedTasks: stat.completedTasks,
                pendingTasks: stat.pendingTasks,
                inProgressTasks: stat.inProgressTasks,
                completionRate: stat.totalTasks > 0 ? Math.round((stat.completedTasks / stat.totalTasks) * 100) : 0,
            };
        });

        // Reconstruct activity feed dynamically from logs
        const activities = [];
        recentlyCreatedProjects.forEach((proj) => {
            activities.push({
                type: "project_created",
                description: `Project "${proj.name}" was created.`,
                timestamp: proj.createdAt,
            });
        });
        recentlyCreatedTasks.forEach((t) => {
            activities.push({
                type: "task_created",
                description: `Task "${t.name}" was created and assigned to ${t.assignedTo?.name || "Unassigned"}.`,
                timestamp: t.createdAt,
            });
        });
        recentlyCompletedTasks.forEach((t) => {
            activities.push({
                type: "task_completed",
                description: `Task "${t.name}" was completed by ${t.assignedTo?.name || "Unassigned"}.`,
                timestamp: t.completedDate || t.updatedAt,
            });
        });

        // Sort by timestamp desc and take top 10
        activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        const recentActivities = activities.slice(0, 10);

        res.json({
            success: true,
            data: {
                overview: {
                    totalProjects: projects.length,
                    activeProjects: projects.filter((p) => p.status === "active").length,
                    completedProjects: projects.filter((p) => p.status === "completed").length,
                    totalTasks,
                    pendingTasks,
                    inProgressTasks,
                    completedTasks,
                    overdueTasks,
                    deletedTasks,
                    totalEmployees,
                    activeEmployees,
                    totalCustomers,
                    activeCustomers,
                },
                taskAnalytics: {
                    byStatus: tasksByStatus.reduce(
                        (acc, curr) => {
                            acc[curr._id] = curr.count;
                            return acc;
                        },
                        { "to-do": 0, "in-progress": 0, "review": 0, "completed": 0 }
                    ),
                    byPriority: tasksByPriority.reduce(
                        (acc, curr) => {
                            acc[curr._id] = curr.count;
                            return acc;
                        },
                        { low: 0, medium: 0, high: 0, urgent: 0 }
                    ),
                    recentlyCreated: recentlyCreatedTasks,
                    recentlyCompleted: recentlyCompletedTasks,
                },
                employeeAnalytics,
                projectProgress,
                recentActivities,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// 2. Get Admin Dashboard Analytics (Isolated by their customer tenant ID)
export const getAdminDashboard = async (req, res) => {
    try {
        const customerId = req.user.customer;

        // Fetch projects belonging to this customer
        const projects = await Project.find({ customer: customerId, isDeleted: false }, "_id name status type createdAt");
        const projectIds = projects.map((p) => p._id);

        // Run queries in parallel
        const [
            totalTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks,
            overdueTasks,
            deletedTasks,
            totalEmployees,
            activeEmployees,
            tasksByStatus,
            tasksByPriority,
            projectTaskStats,
            recentlyCreatedTasks,
            recentlyCompletedTasks,
            employeeTaskStats,
            recentlyCreatedProjects,
        ] = await Promise.all([
            // Total Tasks
            Task.countDocuments({ project: { $in: projectIds }, isDeleted: false }),
            // Pending Tasks
            Task.countDocuments({ project: { $in: projectIds }, status: "to-do", isDeleted: false }),
            // In Progress Tasks
            Task.countDocuments({ project: { $in: projectIds }, status: "in-progress", isDeleted: false }),
            // Completed Tasks
            Task.countDocuments({ project: { $in: projectIds }, status: "completed", isDeleted: false }),
            // Overdue Tasks
            Task.countDocuments({
                project: { $in: projectIds },
                status: { $ne: "completed" },
                dueDate: { $lt: new Date() },
                isDeleted: false,
            }),
            // Deleted Tasks
            Task.countDocuments({ project: { $in: projectIds }, isDeleted: true }),
            // Total Employees
            User.countDocuments({ customer: customerId, type: "employee", isDeleted: false }),
            // Active Employees
            User.countDocuments({ customer: customerId, type: "employee", isActive: true, isDeleted: false }),
            // Tasks by Status
            Task.aggregate([
                { $match: { project: { $in: projectIds }, isDeleted: false } },
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),
            // Tasks by Priority
            Task.aggregate([
                { $match: { project: { $in: projectIds }, isDeleted: false } },
                { $group: { _id: "$priority", count: { $sum: 1 } } },
            ]),
            // Tasks metrics grouped by project
            Task.aggregate([
                { $match: { project: { $in: projectIds }, isDeleted: false } },
                {
                    $group: {
                        _id: "$project",
                        total: { $sum: 1 },
                        completed: {
                            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
                        },
                    },
                },
            ]),
            // Recently Created Tasks
            Task.find({ project: { $in: projectIds }, isDeleted: false })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate("project", "name")
                .populate("assignedTo", "name email"),
            // Recently Completed Tasks
            Task.find({ project: { $in: projectIds }, status: "completed", isDeleted: false })
                .sort({ completedDate: -1 })
                .limit(5)
                .populate("project", "name")
                .populate("assignedTo", "name email"),
            // Task count/workload per Employee
            Task.aggregate([
                { $match: { project: { $in: projectIds }, isDeleted: false, assignedTo: { $exists: true, $ne: null } } },
                {
                    $group: {
                        _id: "$assignedTo",
                        totalTasks: { $sum: 1 },
                        completedTasks: {
                            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
                        },
                        pendingTasks: {
                            $sum: { $cond: [{ $eq: ["$status", "to-do"] }, 1, 0] },
                        },
                        inProgressTasks: {
                            $sum: { $cond: [{ $eq: ["$status", "in-progress"] }, 1, 0] },
                        },
                    },
                },
            ]),
            // Recently Created Projects
            Project.find({ customer: customerId, isDeleted: false }, "name createdAt")
                .sort({ createdAt: -1 })
                .limit(5),
        ]);

        // Process project progress details in memory
        const projectProgressMap = {};
        projectTaskStats.forEach((stat) => {
            if (stat._id) {
                projectProgressMap[stat._id.toString()] = {
                    total: stat.total,
                    completed: stat.completed,
                };
            }
        });

        const projectProgress = projects.map((proj) => {
            const stats = projectProgressMap[proj._id.toString()] || { total: 0, completed: 0 };
            return {
                _id: proj._id,
                name: proj.name,
                status: proj.status,
                type: proj.type,
                totalTasks: stats.total,
                completedTasks: stats.completed,
                progress: stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0,
            };
        });

        // Retrieve Employee Info for employee analytics
        const employeeIds = employeeTaskStats.map((stat) => stat._id);
        const employees = await User.find({ _id: { $in: employeeIds } }, "name email");
        const employeeMap = {};
        employees.forEach((emp) => {
            employeeMap[emp._id.toString()] = emp;
        });

        const employeeAnalytics = employeeTaskStats.map((stat) => {
            const empInfo = employeeMap[stat._id.toString()] || { name: "Unassigned User", email: "" };
            return {
                employeeId: stat._id,
                name: empInfo.name,
                email: empInfo.email,
                totalTasks: stat.totalTasks,
                completedTasks: stat.completedTasks,
                pendingTasks: stat.pendingTasks,
                inProgressTasks: stat.inProgressTasks,
                completionRate: stat.totalTasks > 0 ? Math.round((stat.completedTasks / stat.totalTasks) * 100) : 0,
            };
        });

        // Reconstruct activity feed dynamically from logs
        const activities = [];
        recentlyCreatedProjects.forEach((proj) => {
            activities.push({
                type: "project_created",
                description: `Project "${proj.name}" was created.`,
                timestamp: proj.createdAt,
            });
        });
        recentlyCreatedTasks.forEach((t) => {
            activities.push({
                type: "task_created",
                description: `Task "${t.name}" was created and assigned to ${t.assignedTo?.name || "Unassigned"}.`,
                timestamp: t.createdAt,
            });
        });
        recentlyCompletedTasks.forEach((t) => {
            activities.push({
                type: "task_completed",
                description: `Task "${t.name}" was completed by ${t.assignedTo?.name || "Unassigned"}.`,
                timestamp: t.completedDate || t.updatedAt,
            });
        });

        // Sort by timestamp desc and take top 10
        activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        const recentActivities = activities.slice(0, 10);

        res.json({
            success: true,
            data: {
                overview: {
                    totalProjects: projects.length,
                    activeProjects: projects.filter((p) => p.status === "active").length,
                    completedProjects: projects.filter((p) => p.status === "completed").length,
                    totalTasks,
                    pendingTasks,
                    inProgressTasks,
                    completedTasks,
                    overdueTasks,
                    deletedTasks,
                    totalEmployees,
                    activeEmployees,
                },
                taskAnalytics: {
                    byStatus: tasksByStatus.reduce(
                        (acc, curr) => {
                            acc[curr._id] = curr.count;
                            return acc;
                        },
                        { "to-do": 0, "in-progress": 0, "review": 0, "completed": 0 }
                    ),
                    byPriority: tasksByPriority.reduce(
                        (acc, curr) => {
                            acc[curr._id] = curr.count;
                            return acc;
                        },
                        { low: 0, medium: 0, high: 0, urgent: 0 }
                    ),
                    recentlyCreated: recentlyCreatedTasks,
                    recentlyCompleted: recentlyCompletedTasks,
                },
                employeeAnalytics,
                projectProgress,
                recentActivities,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// 3. Get Employee Dashboard Analytics (Personal context for assigned employee tasks)
export const getEmployeeDashboard = async (req, res) => {
    try {
        const userId = req.user.userId;

        // Run queries in parallel
        const [
            myTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks,
            overdueTasks,
            recentlyAssignedTasks,
            recentlyCompletedTasks,
            myTasksWithHistory,
            completedThisWeek,
            completedThisMonth,
        ] = await Promise.all([
            // My Tasks (Total)
            Task.countDocuments({ assignedTo: userId, isDeleted: false }),
            // Pending Tasks
            Task.countDocuments({ assignedTo: userId, status: "to-do", isDeleted: false }),
            // In Progress Tasks
            Task.countDocuments({ assignedTo: userId, status: "in-progress", isDeleted: false }),
            // Completed Tasks
            Task.countDocuments({ assignedTo: userId, status: "completed", isDeleted: false }),
            // Overdue Tasks
            Task.countDocuments({
                assignedTo: userId,
                status: { $ne: "completed" },
                dueDate: { $lt: new Date() },
                isDeleted: false,
            }),
            // Recently Assigned
            Task.find({ assignedTo: userId, isDeleted: false })
                .sort({ assignedDate: -1, createdAt: -1 })
                .limit(5)
                .populate("project", "name"),
            // Recently Completed
            Task.find({ assignedTo: userId, status: "completed", isDeleted: false })
                .sort({ completedDate: -1 })
                .limit(5)
                .populate("project", "name"),
            // Fetch task IDs and history for mapping status changes and projects
            Task.find({ assignedTo: userId, isDeleted: false }, "name project status statusHistory").lean(),
            // Completed this week
            Task.countDocuments({
                assignedTo: userId,
                status: "completed",
                completedDate: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
                isDeleted: false,
            }),
            // Completed this month
            Task.countDocuments({
                assignedTo: userId,
                status: "completed",
                completedDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
                isDeleted: false,
            }),
        ]);

        // Process status changes
        const statusChanges = [];
        myTasksWithHistory.forEach((task) => {
            if (task.statusHistory) {
                task.statusHistory.forEach((history) => {
                    statusChanges.push({
                        taskName: task.name,
                        from: history.from,
                        to: history.to,
                        changedAt: history.changedAt,
                        message: history.message || `Status changed from ${history.from} to ${history.to}`,
                    });
                });
            }
        });

        // Sort status changes and limit to 10
        statusChanges.sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt));
        const recentStatusChanges = statusChanges.slice(0, 10);

        // Fetch My Projects (projects with at least one task assigned to this user)
        const projectIds = [...new Set(myTasksWithHistory.map((t) => t.project?.toString()).filter(Boolean))];
        const projects = await Project.find({ _id: { $in: projectIds }, isDeleted: false }, "name status type");

        // Calculate progress of employee's own assigned tasks per project
        const projectTaskStats = {};
        myTasksWithHistory.forEach((task) => {
            if (task.project) {
                const projId = task.project.toString();
                if (!projectTaskStats[projId]) {
                    projectTaskStats[projId] = { total: 0, completed: 0 };
                }
                projectTaskStats[projId].total++;
                if (task.status === "completed") {
                    projectTaskStats[projId].completed++;
                }
            }
        });

        const myProjects = projects.map((proj) => {
            const stats = projectTaskStats[proj._id.toString()] || { total: 0, completed: 0 };
            return {
                _id: proj._id,
                name: proj.name,
                status: proj.status,
                type: proj.type,
                myTotalTasks: stats.total,
                myCompletedTasks: stats.completed,
                myProgress: stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0,
            };
        });

        res.json({
            success: true,
            data: {
                overview: {
                    myTasks,
                    pendingTasks,
                    inProgressTasks,
                    completedTasks,
                    overdueTasks,
                },
                recentActivity: {
                    recentlyAssigned: recentlyAssignedTasks,
                    recentlyCompleted: recentlyCompletedTasks,
                    recentStatusChanges,
                },
                myProjects,
                productivity: {
                    completedThisWeek,
                    completedThisMonth,
                    completionPercentage: myTasks > 0 ? Math.round((completedTasks / myTasks) * 100) : 0,
                    pendingWorkload: pendingTasks + inProgressTasks,
                },
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
