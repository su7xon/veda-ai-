import OpenAI from 'openai';
import { config } from '../config';

const openai = new OpenAI({
  apiKey: config.OPENAI_API_KEY || 'sk-demo-key',
});

interface GenerateQuestionsParams {
  title: string;
  subject: string;
  className: string;
  schoolName: string;
  questionTypes: Array<{ type: string; count: number; marks: number }>;
  totalQuestions: number;
  totalMarks: number;
  additionalInfo: string;
}

interface GeneratedQuestion {
  questionNumber: number;
  text: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  marks: number;
  answer: string;
}

interface GeneratedSection {
  title: string;
  instruction: string;
  questions: GeneratedQuestion[];
}

export interface GeneratedQuestionPaper {
  schoolName: string;
  subject: string;
  className: string;
  timeAllowed: string;
  maximumMarks: number;
  generalInstructions: string[];
  sections: GeneratedSection[];
  answerKey: GeneratedSection[];
}

export const generateQuestionsWithAI = async (
  params: GenerateQuestionsParams
): Promise<GeneratedQuestionPaper> => {
  if (!config.OPENAI_API_KEY) {
    console.log('No OpenAI API key found, using mock data');
    return generateMockQuestions(params);
  }

  const prompt = buildPrompt(params);

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are an expert educational assessment creator. You create well-structured question papers for Indian schools following CBSE/ICSE patterns. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content || '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as GeneratedQuestionPaper;
    }

    throw new Error('Failed to parse AI response');
  } catch (error) {
    console.error('AI generation error:', error);
    console.log('Falling back to mock questions');
    return generateMockQuestions(params);
  }
};

const buildPrompt = (params: GenerateQuestionsParams): string => {
  const questionTypesStr = params.questionTypes
    .map((qt) => `${qt.type}: ${qt.count} questions (${qt.marks} marks each)`)
    .join('\n');

  return `Create a structured question paper with the following details:

Title: ${params.title}
Subject: ${params.subject}
Class: ${params.className}
School: ${params.schoolName}
Total Questions: ${params.totalQuestions}
Total Marks: ${params.totalMarks}

Question Types:
${questionTypesStr}

Additional Info: ${params.additionalInfo || 'None'}

Generate a complete question paper in the following JSON format:

{
  "schoolName": "School Name",
  "subject": "Subject",
  "className": "Class X",
  "timeAllowed": "X hours",
  "maximumMarks": ${params.totalMarks},
  "generalInstructions": ["instruction1", "instruction2"],
  "sections": [
    {
      "title": "Section A - Question Type",
      "instruction": "Attempt all questions. Each question carries X marks.",
      "questions": [
        {
          "questionNumber": 1,
          "text": "Question text here",
          "difficulty": "Easy|Moderate|Hard",
          "marks": X,
          "answer": "Detailed answer here"
        }
      ]
    }
  ],
  "answerKey": [
    {
      "title": "Section A - Answers",
      "instruction": "Answer key for Section A",
      "questions": [
        {
          "questionNumber": 1,
          "text": "Answer text here",
          "difficulty": "Easy|Moderate|Hard",
          "marks": X,
          "answer": "Detailed answer here"
        }
      ]
    }
  ]
}

Important:
1. Generate exactly ${params.totalQuestions} questions total across all sections
2. Distribute difficulty: ~40% Easy, ~40% Moderate, ~20% Hard
3. Each question MUST have a detailed answer in the answerKey
4. Ensure total marks add up to ${params.totalMarks}
5. Return ONLY valid JSON, no markdown formatting`;
};

const generateMockQuestions = (
  params: GenerateQuestionsParams
): GeneratedQuestionPaper => {
  const sections: GeneratedSection[] = [];
  const answerKeySections: GeneratedSection[] = [];
  let qNumber = 1;

  const difficulties: Array<'Easy' | 'Moderate' | 'Hard'> = ['Easy', 'Moderate', 'Hard'];

  for (const qt of params.questionTypes) {
    const questions: GeneratedQuestion[] = [];
    const answerQuestions: GeneratedQuestion[] = [];

    for (let i = 0; i < qt.count; i++) {
      const diff = difficulties[i % 3];
      questions.push({
        questionNumber: qNumber,
        text: `[${diff}] Sample ${qt.type} question ${i + 1} for ${params.subject} - Class ${params.className}`,
        difficulty: diff,
        marks: qt.marks,
        answer: `This is a sample answer for question ${qNumber}. In a real scenario, this would contain a detailed, accurate answer relevant to the question.`,
      });
      answerQuestions.push({
        questionNumber: qNumber,
        text: `Detailed answer for question ${qNumber}: This is a comprehensive answer that covers all key points that should be included in the student's response.`,
        difficulty: diff,
        marks: qt.marks,
        answer: `This is a sample answer for question ${qNumber}. In a real scenario, this would contain a detailed, accurate answer relevant to the question.`,
      });
      qNumber++;
    }

    sections.push({
      title: `Section ${String.fromCharCode(65 + sections.length)} - ${qt.type}`,
      instruction: `Attempt all questions. Each question carries ${qt.marks} mark${qt.marks > 1 ? 's' : ''}.`,
      questions,
    });

    answerKeySections.push({
      title: `Section ${String.fromCharCode(65 + answerKeySections.length)} - ${qt.type} Answers`,
      instruction: `Answer key for Section ${String.fromCharCode(65 + answerKeySections.length - 1)}`,
      questions: answerQuestions,
    });
  }

  return {
    schoolName: params.schoolName,
    subject: params.subject,
    className: params.className,
    timeAllowed: `${Math.ceil(params.totalMarks / 10) * 15} minutes`,
    maximumMarks: params.totalMarks,
    generalInstructions: [
      'All questions are compulsory unless stated otherwise.',
      'Write your Name, Roll Number, and Section on the answer sheet.',
      'Read each question carefully before answering.',
      'Manage your time effectively.',
    ],
    sections,
    answerKey: answerKeySections,
  };
};
