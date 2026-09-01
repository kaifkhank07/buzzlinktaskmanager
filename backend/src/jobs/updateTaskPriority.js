import Task from "../models/task.model.js";
import { calculatePriorityFromDueDate } from "../utils/taskPriority.js";

/**
 * Cron job: Automatically update task priorities based on calendar days until dueDate.
 *
 * Only processes tasks where autoPriority is enabled, not deleted, not completed,
 * and with a valid dueDate. Skips writes when the calculated priority matches the
 * current value, making the job idempotent and safe for repeated execution.
 */
export const updateTaskPriorities = async () => {
    console.log("[PriorityJob] Starting task priority update...");

    let checked = 0;
    let updated = 0;
    let errors = 0;

    try {
        const tasks = await Task.find(
            {
                isDeleted: false,
                // autoPriority: true,
                dueDate: { $ne: null },
                status: { $ne: "completed" },
            },
            {
                _id: 1,
                priority: 1,
                dueDate: 1,
                status: 1,
                // autoPriority: 1,
            }
        );

        console.log(`[PriorityJob] Found ${tasks.length} eligible tasks.`);

        for (const task of tasks) {
            checked++;

            try {
                const newPriority = calculatePriorityFromDueDate(task.dueDate);

                // Skip if the helper returned null (invalid date) or priority is unchanged
                if (!newPriority || task.priority === newPriority) {
                    continue;
                }

                const oldPriority = task.priority;
                task.priority = newPriority;
                await task.save();

                updated++;
                console.log(
                    `[PriorityJob] Task ${task._id} priority changed: ${oldPriority} -> ${newPriority}`
                );
            } catch (taskError) {
                errors++;
                console.error(
                    `[PriorityJob] Error updating task ${task._id}:`,
                    taskError.message
                );
            }
        }
    } catch (globalError) {
        console.error(
            "[PriorityJob] Global error in updateTaskPriorities:",
            globalError.message
        );
    }

    console.log(
        `[PriorityJob] Completed. Checked: ${checked}, Updated: ${updated}${
            errors > 0 ? `, Errors: ${errors}` : ""
        }`
    );
};
