import { Queue } from 'bullmq';
import { config } from '../config';
import { redis } from './redis';

export const questionGenerationQueue = new Queue('question-generation', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

export const addQuestionGenerationJob = async (assignmentId: string) => {
  const job = await questionGenerationQueue.add('generate-questions', {
    assignmentId,
  });
  return job.id;
};
