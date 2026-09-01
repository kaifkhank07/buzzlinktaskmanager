import xlsx from "xlsx";

/**
 * Reusable utility to export JSON data to CSV or Excel
 */
export const exportToFormat = (res, data, format, filename) => {
    const ws = xlsx.utils.json_to_sheet(data);

    if (format === "csv") {
        const csvContent = xlsx.utils.sheet_to_csv(ws);
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}.csv"`);
        return res.send(csvContent);
    } else {
        const wb = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(wb, ws, "Sheet1");
        const buffer = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}.xlsx"`);
        return res.send(buffer);
    }
};

/**
 * Task Mapping
 */
export const mapTasksForExport = (tasks) => {
    return tasks.map((task) => ({
        // "Task ID": task._id ? task._id.toString() : "",
        "Task Name": task.name || "",
        "Description": task.description || "",
        "Priority": task.priority || "",
        "Status": task.status || "",
        "Project": task.project && task.project.name ? task.project.name : "",
        "Assigned To": task.assignedTo && task.assignedTo.name ? task.assignedTo.name : "",
        // "Assigned User Email": task.assignedTo && task.assignedTo.email ? task.assignedTo.email : "",
        "Review By": task.reviewBy && task.reviewBy.name ? task.reviewBy.name : "",
        // "Review User Email": task.reviewBy && task.reviewBy.email ? task.reviewBy.email : "",
        "Due Date": task.dueDate ? new Date(task.dueDate).toISOString() : "",
        "Assigned Date": task.assignedDate ? new Date(task.assignedDate).toISOString() : "",
        "Completed Date": task.completedDate ? new Date(task.completedDate).toISOString() : "",
        "Created By": task.createdBy && task.createdBy.name ? task.createdBy.name : "",
        "Created Date": task.createdAt ? new Date(task.createdAt).toISOString() : "",
        "Updated Date": task.updatedAt ? new Date(task.updatedAt).toISOString() : "",
    }));
};

/**
 * Client Mapping
 */
export const mapClientsForExport = (clients) => {
    return clients.map((client) => ({
        "Client ID": client._id ? client._id.toString() : "",
        "Name": client.name || "",
        "Email": client.email || "",
        "Phone": client.phone || "",
        "Company": client.company || "",
        "Status": client.status || "",
        "Created Date": client.createdAt ? new Date(client.createdAt).toISOString() : "",
        "Updated Date": client.updatedAt ? new Date(client.updatedAt).toISOString() : "",
    }));
};

/**
 * Project Mapping
 */
export const mapProjectsForExport = (projects) => {
    return projects.map((proj) => ({
        "Project ID": proj._id ? proj._id.toString() : "",
        "Project Name": proj.name || "",
        "Description": proj.description || "",
        "Type": proj.type || "",
        "Status": proj.status || "",
        "Client": proj.client && proj.client.name ? proj.client.name : "",
        "Start Date": proj.startDate ? new Date(proj.startDate).toISOString() : "",
        "End Date": proj.endDate ? new Date(proj.endDate).toISOString() : "",
        "Created By": proj.createdBy && proj.createdBy.name ? proj.createdBy.name : "",
        "Created Date": proj.createdAt ? new Date(proj.createdAt).toISOString() : "",
        "Updated Date": proj.updatedAt ? new Date(proj.updatedAt).toISOString() : "",
    }));
};

/**
 * User Mapping
 */
export const mapUsersForExport = (users) => {
    return users.map((user) => ({
        "User ID": user.userId || "",
        "Name": user.name || "",
        "Email": user.email || "",
        "Type": user.type || "",
        "Phone": user.phone || "",
        "Department": user.department && user.department.name ? user.department.name : "",
        "Role": user.role && user.role.name ? user.role.name : "",
        "Active Status": user.isActive ? "Active" : "Inactive",
        "Created Date": user.createdAt ? new Date(user.createdAt).toISOString() : "",
    }));
};
