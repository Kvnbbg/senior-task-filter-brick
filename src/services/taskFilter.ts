import type { Task, TaskFilterCriteria, FilterResult, TaskStatus, TaskPriority } from '../models/Task';
import { isTaskStatus, isTaskPriority } from '../models/Task';

/**
 * Pure, deterministic filter service.
 * No side effects. Fully typed. Exhaustive handling of criteria.
 * Designed to be easily unit-tested and composed.
 */
export function filterTasks(
  tasks: readonly Task[],
  criteria: TaskFilterCriteria
): FilterResult<Task> {
  // Validate criteria lightly (runtime guard for external data)
  if (criteria.statuses && criteria.statuses.some((s) => !isTaskStatus(s))) {
    return { success: false, error: 'Invalid status in filter criteria' };
  }
  if (criteria.priorities && criteria.priorities.some((p) => !isTaskPriority(p))) {
    return { success: false, error: 'Invalid priority in filter criteria' };
  }

  const filtered = tasks.filter((task) => matchesCriteria(task, criteria));

  return { success: true, data: filtered };
}

function matchesCriteria(task: Task, criteria: TaskFilterCriteria): boolean {
  // Status filter
  if (criteria.statuses && criteria.statuses.length > 0) {
    if (!criteria.statuses.includes(task.status)) return false;
  }

  // Priority filter
  if (criteria.priorities && criteria.priorities.length > 0) {
    if (!criteria.priorities.includes(task.priority)) return false;
  }

  // Assignee
  if (criteria.assigneeId !== undefined) {
    if (task.assigneeId !== criteria.assigneeId) return false;
  }

  // Search query (case-insensitive on title + description)
  if (criteria.searchQuery && criteria.searchQuery.trim().length > 0) {
    const query = criteria.searchQuery.toLowerCase();
    const haystack = `${task.title} ${task.description}`.toLowerCase();
    if (!haystack.includes(query)) return false;
  }

  // Due date range
  if (criteria.dueBefore && task.dueDate) {
    if (new Date(task.dueDate) > new Date(criteria.dueBefore)) return false;
  }
  if (criteria.dueAfter && task.dueDate) {
    if (new Date(task.dueDate) < new Date(criteria.dueAfter)) return false;
  }

  return true;
}

/**
 * Utility: count tasks by status (for UI badges etc.)
 * Exhaustive switch ensures all statuses are handled.
 */
export function countByStatus(tasks: readonly Task[]): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = {
    PENDING: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };

  for (const task of tasks) {
    counts[task.status] += 1;
  }

  return counts;
}
