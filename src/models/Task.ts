/**
 * Domain models - sealed and strictly typed.
 * Invariants are enforced at the type level.
 * No optional properties that allow invalid states.
 */

/** Branded type for Task ID to prevent primitive obsession and accidental string mixing */
export type TaskId = string & { readonly __brand: 'TaskId' };

export const createTaskId = (id: string): TaskId => id as TaskId;

/** Sealed status using discriminated union style via const + type */
export const TaskStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

/** Priority as sealed union */
export const TaskPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;

export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority];

/**
 * Core domain entity.
 * All fields are required. Status and Priority are sealed unions.
 * Readonly to prevent accidental mutation outside controlled functions.
 */
export interface Task {
  readonly id: TaskId;
  readonly title: string;
  readonly description: string;
  readonly status: TaskStatus;
  readonly priority: TaskPriority;
  readonly assigneeId: string | null; // null is explicit for unassigned
  readonly dueDate: string | null; // ISO string or null
  readonly createdAt: string; // ISO
  readonly updatedAt: string; // ISO
}

/**
 * Filter criteria - sealed options, no free-form strings.
 * Uses exact optional where appropriate.
 */
export interface TaskFilterCriteria {
  readonly statuses?: readonly TaskStatus[];
  readonly priorities?: readonly TaskPriority[];
  readonly assigneeId?: string;
  readonly searchQuery?: string;
  readonly dueBefore?: string; // ISO
  readonly dueAfter?: string; // ISO
}

/** Result of a filter operation - explicit success/error via discriminated union */
export type FilterResult<T> =
  | { readonly success: true; readonly data: readonly T[] }
  | { readonly success: false; readonly error: string };

/** Exhaustive type guard helpers */
export const isTaskStatus = (value: string): value is TaskStatus =>
  Object.values(TaskStatus).includes(value as TaskStatus);

export const isTaskPriority = (value: string): value is TaskPriority =>
  Object.values(TaskPriority).includes(value as TaskPriority);
