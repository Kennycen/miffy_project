import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/persist';
import { examStateSchema, type Exam } from './schema';

interface ExamState {
  exam?: Exam;
}
interface ExamActions {
  setExam: (exam: Omit<Exam, 'createdAt'>) => void;
  clearExam: () => void;
}
export type ExamStore = ExamState & ExamActions;

export const useExamStore = create<ExamStore>()(
  persist(
    (set) => ({
      exam: undefined,
      setExam: (exam) => set((s) => ({ exam: { ...exam, createdAt: s.exam?.createdAt ?? Date.now() } })),
      clearExam: () => set({ exam: undefined }),
    }),
    {
      ...persistOptions<ExamStore, ExamState>({
        name: 'miffy-exam',
        version: 1,
        schema: examStateSchema,
        partialize: ({ exam }) => ({ exam }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
