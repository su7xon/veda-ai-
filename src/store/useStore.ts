import { create } from 'zustand';
import type { Assignment, QuestionPaper, JobUpdate } from '@/types';

interface AppState {
  // Assignments
  assignments: Assignment[];
  currentAssignment: Assignment | null;
  currentQuestionPaper: QuestionPaper | null;
  isLoading: boolean;
  error: string | null;

  // Job status
  jobStatus: 'idle' | 'generating' | 'completed' | 'failed';
  jobProgress: number;
  jobMessage: string;

  // Actions
  setAssignments: (assignments: Assignment[]) => void;
  addAssignment: (assignment: Assignment) => void;
  setCurrentAssignment: (assignment: Assignment | null) => void;
  setCurrentQuestionPaper: (qp: QuestionPaper | null) => void;
  updateAssignmentStatus: (id: string, status: Assignment['status']) => void;
  setJobUpdate: (update: JobUpdate) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetJobStatus: () => void;
}

export const useStore = create<AppState>((set) => ({
  assignments: [],
  currentAssignment: null,
  currentQuestionPaper: null,
  isLoading: false,
  error: null,
  jobStatus: 'idle',
  jobProgress: 0,
  jobMessage: '',

  setAssignments: (assignments) => set({ assignments }),
  addAssignment: (assignment) =>
    set((state) => ({
      assignments: [assignment, ...state.assignments],
    })),
  setCurrentAssignment: (assignment) => set({ currentAssignment: assignment }),
  setCurrentQuestionPaper: (qp) => set({ currentQuestionPaper: qp }),
  updateAssignmentStatus: (id, status) =>
    set((state) => ({
      assignments: state.assignments.map((a) =>
        a._id === id ? { ...a, status } : a
      ),
      currentAssignment:
        state.currentAssignment?._id === id
          ? { ...state.currentAssignment, status }
          : state.currentAssignment,
    })),
  setJobUpdate: (update) =>
    set({
      jobStatus: update.status as 'idle' | 'generating' | 'completed' | 'failed',
      jobProgress: update.progress || 0,
      jobMessage: update.message || '',
    }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  resetJobStatus: () =>
    set({
      jobStatus: 'idle',
      jobProgress: 0,
      jobMessage: '',
    }),
}));
