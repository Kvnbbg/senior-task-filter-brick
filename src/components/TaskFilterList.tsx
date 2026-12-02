import React, { useMemo, useState } from 'react';
import type { Task, TaskFilterCriteria, TaskStatus, TaskPriority } from '../models/Task';
import { TaskStatus as StatusConst, TaskPriority as PriorityConst } from '../models/Task';
import { filterTasks, countByStatus } from '../services/taskFilter';

interface TaskFilterListProps {
  readonly tasks: readonly Task[];
  readonly initialCriteria?: TaskFilterCriteria;
  readonly onTaskSelect?: (task: Task) => void;
}

/**
 * Isolated, strictly typed Task Filter UI brick.
 * - Uses sealed models
 * - Controlled filter state with exact types
 * - Tailwind classes for styling (no external CSS)
 * - Exhaustive rendering of statuses
 */
export const TaskFilterList: React.FC<TaskFilterListProps> = ({
  tasks,
  initialCriteria = {},
  onTaskSelect,
}) => {
  const [criteria, setCriteria] = useState<TaskFilterCriteria>(initialCriteria);
  const [searchInput, setSearchInput] = useState(initialCriteria.searchQuery ?? '');

  const filterResult = useMemo(
    () => filterTasks(tasks, { ...criteria, searchQuery: searchInput || undefined }),
    [tasks, criteria, searchInput]
  );

  const statusCounts = useMemo(() => countByStatus(tasks), [tasks]);

  const toggleStatus = (status: TaskStatus) => {
    setCriteria((prev) => {
      const current = prev.statuses ?? [];
      const next = current.includes(status)
        ? current.filter((s) => s !== status)
        : [...current, status];
      return { ...prev, statuses: next.length ? next : undefined };
    });
  };

  const togglePriority = (priority: TaskPriority) => {
    setCriteria((prev) => {
      const current = prev.priorities ?? [];
      const next = current.includes(priority)
        ? current.filter((p) => p !== priority)
        : [...current, priority];
      return { ...prev, priorities: next.length ? next : undefined };
    });
  };

  if (!filterResult.success) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
        Erreur de filtrage : {filterResult.error}
      </div>
    );
  }

  const filteredTasks = filterResult.data;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      {/* Filters */}
      <div className="mb-6 space-y-4">
        <input
          type="text"
          placeholder="Rechercher dans le titre ou la description..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />

        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Statut</p>
          <div className="flex flex-wrap gap-2">
            {(Object.values(StatusConst) as TaskStatus[]).map((status) => (
              <button
                key={status}
                onClick={() => toggleStatus(status)}
                className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                  criteria.statuses?.includes(status)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {status} ({statusCounts[status]})
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Priorité</p>
          <div className="flex flex-wrap gap-2">
            {(Object.values(PriorityConst) as TaskPriority[]).map((priority) => (
              <button
                key={priority}
                onClick={() => togglePriority(priority)}
                className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                  criteria.priorities?.includes(priority)
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {priority}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-3">
        <p className="text-sm text-gray-500">
          {filteredTasks.length} tâche{filteredTasks.length !== 1 ? 's' : ''} affichée{filteredTasks.length !== 1 ? 's' : ''}
        </p>

        {filteredTasks.length === 0 ? (
          <div className="text-center py-8 text-gray-400">Aucune tâche ne correspond aux critères.</div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => onTaskSelect?.(task)}
              className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-gray-900">{task.title}</h3>
                <span
                  className={`px-2 py-0.5 text-xs rounded-full ${
                    task.priority === 'CRITICAL'
                      ? 'bg-red-100 text-red-800'
                      : task.priority === 'HIGH'
                        ? 'bg-orange-100 text-orange-800'
                        : task.priority === 'MEDIUM'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                  }`}
                >
                  {task.priority}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{task.description}</p>
              <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                <span className="font-medium">{task.status}</span>
                {task.assigneeId && <span>Assigné à {task.assigneeId}</span>}
                {task.dueDate && <span>Échéance : {new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
