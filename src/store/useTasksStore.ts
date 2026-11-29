import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/migrations';
import { tasksStateSchema, type Task, type TagColor } from '@/lib/storage/schema';

export interface NewTask {
  title: string;
  estSessions?: number;
  tag?: { name: string; color: TagColor };
}

interface TasksState {
  tasks: Task[];
}

interface TasksActions {
  add: (task: NewTask) => string | null;
  update: (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  remove: (id: string) => void;
  toggle: (id: string) => void;
  /** move task `activeId` to the position of `overId` */
  reorder: (activeId: string, overId: string) => void;
  logSession: (id: string) => void;
}

export type TasksStore = TasksState & TasksActions;

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => a.order - b.order);
}

export const useTasksStore = create<TasksStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      add: ({ title, estSessions = 1, tag }) => {
        const clean = title.trim().slice(0, 200);
        if (!clean) return null;
        const id = crypto.randomUUID();
        const maxOrder = get().tasks.reduce((m, t) => Math.max(m, t.order), -1);
        const task: Task = {
          id,
          title: clean,
          tag,
          estSessions: Math.min(20, Math.max(1, Math.round(estSessions))),
          doneSessions: 0,
          completed: false,
          createdAt: Date.now(),
          order: maxOrder + 1,
        };
        set((s) => ({ tasks: [...s.tasks, task] }));
        return id;
      },
      update: (id, patch) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      remove: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      toggle: (id) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)) })),
      reorder: (activeId, overId) =>
        set((s) => {
          const sorted = sortTasks(s.tasks);
          const from = sorted.findIndex((t) => t.id === activeId);
          const to = sorted.findIndex((t) => t.id === overId);
          if (from < 0 || to < 0 || from === to) return s;
          const [moved] = sorted.splice(from, 1);
          sorted.splice(to, 0, moved);
          return { tasks: sorted.map((t, i) => ({ ...t, order: i })) };
        }),
      logSession: (id) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, doneSessions: t.doneSessions + 1 } : t)),
        })),
    }),
    {
      ...persistOptions<TasksStore, TasksState>({
        name: 'mochi-tasks',
        version: 1,
        schema: tasksStateSchema,
        partialize: ({ tasks }) => ({ tasks }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
