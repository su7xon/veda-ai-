import { Worker } from 'bullmq';
import { config } from './config';
import { redis } from './services/redis';
import { Assignment } from './models/Assignment';
import { QuestionPaper } from './models/QuestionPaper';
import { generateQuestionsWithAI } from './services/ai';
import { emitJobUpdate } from './services/socket';
import mongoose from 'mongoose';

// Connect to MongoDB for worker
mongoose
  .connect(config.MONGODB_URI)
  .then(() => console.log('Worker connected to MongoDB'))
  .catch((err) => console.error('Worker MongoDB connection error:', err));

const questionGenerationWorker = new Worker(
  'question-generation',
  async (job) => {
    const { assignmentId } = job.data;
    console.log(`Processing job ${job.id} for assignment ${assignmentId}`);

    try {
      // Fetch assignment
      const assignment = await Assignment.findById(assignmentId);
      if (!assignment) {
        throw new Error(`Assignment ${assignmentId} not found`);
      }

      // Update progress
      await job.updateProgress(10);
      emitJobUpdate(assignmentId, 'generating', {
        progress: 10,
        message: 'Preparing question generation...',
      });

      // Generate questions with AI
      await job.updateProgress(30);
      emitJobUpdate(assignmentId, 'generating', {
        progress: 30,
        message: 'AI is generating questions...',
      });

      const generatedPaper = await generateQuestionsWithAI({
        title: assignment.title,
        subject: assignment.subject,
        className: assignment.className,
        schoolName: assignment.schoolName,
        questionTypes: assignment.questionTypes,
        totalQuestions: assignment.totalQuestions,
        totalMarks: assignment.totalMarks,
        additionalInfo: assignment.additionalInfo,
      });

      await job.updateProgress(70);
      emitJobUpdate(assignmentId, 'generating', {
        progress: 70,
        message: 'Saving generated questions...',
      });

      // Save question paper
      const questionPaper = new QuestionPaper({
        assignmentId: assignment._id,
        ...generatedPaper,
      });
      await questionPaper.save();

      // Update assignment status
      assignment.status = 'completed';
      await assignment.save();

      await job.updateProgress(100);
      emitJobUpdate(assignmentId, 'completed', {
        progress: 100,
        message: 'Question paper generated successfully!',
        questionPaperId: questionPaper._id,
      });

      console.log(`Job ${job.id} completed successfully`);
      return { questionPaperId: questionPaper._id };
    } catch (error: any) {
      console.error(`Job ${job.id} failed:`, error);

      // Update assignment status to failed
      await Assignment.findByIdAndUpdate(assignmentId, {
        status: 'failed',
      });

      emitJobUpdate(assignmentId, 'failed', {
        message: error.message || 'Question generation failed',
      });

      throw error;
    }
  },
  {
    connection: redis,
    concurrency: 2,
  }
);

questionGenerationWorker.on('completed', (job) => {
  console.log(`Worker: Job ${job.id} completed`);
});

questionGenerationWorker.on('failed', (job, err) => {
  console.error(`Worker: Job ${job?.id} failed:`, err);
});

console.log('Question generation worker started');
