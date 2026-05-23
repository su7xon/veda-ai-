import type { Assignment, QuestionPaper, QuestionType } from '@/types';

const API_URL = '/api';

interface CreateAssignmentData {
  title: string;
  subject: string;
  className: string;
  schoolName: string;
  dueDate: string;
  questionTypes: QuestionType[];
  totalQuestions: number;
  totalMarks: number;
  additionalInfo: string;
  fileUrl?: string;
}

const handleResponse = async (res: Response) => {
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data;
};

export const api = {
  // Assignments
  getAssignments: async (): Promise<Assignment[]> => {
    const res = await fetch(`${API_URL}/assignments`);
    const data = await handleResponse(res);
    return data.data;
  },

  getAssignment: async (id: string): Promise<Assignment> => {
    const res = await fetch(`${API_URL}/assignments/${id}`);
    const data = await handleResponse(res);
    return data.data;
  },

  createAssignment: async (data: CreateAssignmentData): Promise<Assignment> => {
    const res = await fetch(`${API_URL}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await handleResponse(res);
    return result.data;
  },

  generateQuestions: async (id: string): Promise<{ assignment: Assignment; jobId: string }> => {
    const res = await fetch(`${API_URL}/assignments/${id}/generate`, {
      method: 'POST',
    });
    const result = await handleResponse(res);
    return result.data;
  },

  deleteAssignment: async (id: string): Promise<void> => {
    const res = await fetch(`${API_URL}/assignments/${id}`, {
      method: 'DELETE',
    });
    await handleResponse(res);
  },

  // Question Papers
  getQuestionPaper: async (assignmentId: string): Promise<QuestionPaper> => {
    const res = await fetch(`${API_URL}/question-papers/by-assignment/${assignmentId}`);
    const data = await handleResponse(res);
    return data.data;
  },
};
