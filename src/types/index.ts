export interface QuestionType {
  type: string;
  count: number;
  marks: number;
}

export interface Assignment {
  _id: string;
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
  status: 'draft' | 'generating' | 'completed' | 'failed';
  jobId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  questionNumber: number;
  text: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  marks: number;
  answer?: string;
}

export interface QuestionSection {
  title: string;
  instruction: string;
  questions: Question[];
}

export interface QuestionPaper {
  _id: string;
  assignmentId: string;
  schoolName: string;
  subject: string;
  className: string;
  timeAllowed: string;
  maximumMarks: number;
  generalInstructions: string[];
  sections: QuestionSection[];
  answerKey?: QuestionSection[];
  createdAt: string;
  updatedAt: string;
}

export interface JobUpdate {
  assignmentId: string;
  status: string;
  progress?: number;
  message?: string;
  questionPaperId?: string;
}
