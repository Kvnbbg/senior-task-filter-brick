import { filterTasks, countByStatus } from '../services/taskFilter';
import { createTaskId, type Task, TaskStatus, TaskPriority } from '../models/Task';

const sampleTasks: readonly Task[] = [
  {
    id: createTaskId('1'),
    title: 'Implémenter le typage strict',
    description: 'Ajouter branded types et unions discriminées',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    assigneeId: 'dev-1',
    dueDate: '2026-12-15T00:00:00Z',
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-02T00:00:00Z',
  },
  {
    id: createTaskId('2'),
    title: 'Écrire les tests unitaires',
    description: 'Couverture 100% sur la logique de filtre',
    status: TaskStatus.PENDING,
    priority: TaskPriority.CRITICAL,
    assigneeId: null,
    dueDate: null,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  },
  {
    id: createTaskId('3'),
    title: 'Documenter la PR',
    description: 'Contexte, choix techniques, preuves de tests',
    status: TaskStatus.COMPLETED,
    priority: TaskPriority.MEDIUM,
    assigneeId: 'dev-2',
    dueDate: '2026-12-03T00:00:00Z',
    createdAt: '2026-11-30T00:00:00Z',
    updatedAt: '2026-12-02T00:00:00Z',
  },
];

describe('taskFilter service', () => {
  describe('filterTasks', () => {
    it('returns all tasks when no criteria', () => {
      const result = filterTasks(sampleTasks, {});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(3);
      }
    });

    it('filters by status', () => {
      const result = filterTasks(sampleTasks, { statuses: [TaskStatus.PENDING] });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
        expect(result.data[0]?.title).toContain('tests unitaires');
      }
    });

    it('filters by multiple statuses', () => {
      const result = filterTasks(sampleTasks, {
        statuses: [TaskStatus.PENDING, TaskStatus.IN_PROGRESS],
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(2);
      }
    });

    it('filters by priority', () => {
      const result = filterTasks(sampleTasks, { priorities: [TaskPriority.CRITICAL] });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
      }
    });

    it('filters by search query (case insensitive)', () => {
      const result = filterTasks(sampleTasks, { searchQuery: 'typage' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
        expect(result.data[0]?.title).toContain('typage');
      }
    });

    it('filters by assignee', () => {
      const result = filterTasks(sampleTasks, { assigneeId: 'dev-1' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
      }
    });

    it('combines multiple criteria', () => {
      const result = filterTasks(sampleTasks, {
        statuses: [TaskStatus.IN_PROGRESS, TaskStatus.PENDING],
        priorities: [TaskPriority.HIGH, TaskPriority.CRITICAL],
        searchQuery: 'tests',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
        expect(result.data[0]?.status).toBe(TaskStatus.PENDING);
      }
    });

    it('rejects invalid status in criteria', () => {
      const result = filterTasks(sampleTasks, { statuses: ['INVALID' as any] });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('Invalid status');
      }
    });

    it('handles empty result set', () => {
      const result = filterTasks(sampleTasks, { statuses: [TaskStatus.CANCELLED] });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(0);
      }
    });
  });

  describe('countByStatus', () => {
    it('counts tasks correctly per status', () => {
      const counts = countByStatus(sampleTasks);
      expect(counts.PENDING).toBe(1);
      expect(counts.IN_PROGRESS).toBe(1);
      expect(counts.COMPLETED).toBe(1);
      expect(counts.CANCELLED).toBe(0);
    });

    it('returns zeros for empty array', () => {
      const counts = countByStatus([]);
      expect(Object.values(counts).every((c) => c === 0)).toBe(true);
    });
  });
});
