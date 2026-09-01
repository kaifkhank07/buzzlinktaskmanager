/**
 * Calculate task priority based on calendar days remaining until dueDate.
 *
 * Priority rules:
 *   0–2 days       → urgent
 *   3–5 days       → high
 *   6–10 days      → medium
 *   > 10 days      → low
 *   Overdue        → urgent
 *
 * Both dates are normalized to midnight to avoid time-of-day misclassification.
 *
 * @param {Date|string} dueDate - The task's due date.
 * @returns {string|null} One of "low", "medium", "high", "urgent", or null if dueDate is invalid.
 */
export const calculatePriorityFromDueDate = (dueDate) => {
    if (!dueDate) return null;

    const due = new Date(dueDate);
    if (isNaN(due.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    due.setHours(0, 0, 0, 0);

    const diffMs = due.getTime() - today.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    // Overdue or within 2 days
    if (diffDays <= 2) {
        return "urgent";
    }

    // 3–5 days
    if (diffDays <= 5) {
        return "high";
    }

    // 6–10 days
    if (diffDays <= 10) {
        return "medium";
    }

    // More than 10 days
    return "low";
};
