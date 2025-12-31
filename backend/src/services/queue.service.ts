import { Queue, Worker, Job } from 'bullmq';
import { redisService } from './redis.service.js';
import { OpenAIService } from './openAI.service.js';
import { type AnalyzePersonPayload, AnalyzeStatus } from '../types/index.js';
import type {  OpenAI } from 'openai';

const connection = redisService;

const queue = new Queue<AnalyzePersonPayload>('openai', { connection });

// обработчик задач
const worker = new Worker<AnalyzePersonPayload>(
  'openai',
  async (job: Job<AnalyzePersonPayload>) => {
    if (job.name === 'analyze') {
      return OpenAIService.analyzePerson(job.data);
    }
    throw new Error(`Unknown job name: ${job.name}`);
  },
  { connection, limiter: { max: 5, duration: 1000 } },
);

// обработка событий задач и смена статуса
worker.on('active', async (job) => {
  const requestId = job.data.requestId;
  if (!requestId) return;
    if (job.name === 'analyze') {
        await redisService.hset(`analyze:${requestId}`, { status: AnalyzeStatus.IN_PROGRESS });
    }
});

worker.on('completed', async (job, result: OpenAI.Responses.Response) => {
  const requestId = job.data.requestId;
  if (!requestId) return;
    if (job.name === 'analyze') {
        const {output_text, id} = result;
        await redisService.hset(`analyze:${requestId}`, {
            status: AnalyzeStatus.COMPLETED,
            result: JSON.stringify({output_text, id}),
        });
        }
});

worker.on('failed', async (job, err) => {
  const requestId = job?.data?.requestId;
  if (!requestId) return;
    if (job.name === 'analyze') {
    await redisService.hset(`analyze:${requestId}`, {
        status: AnalyzeStatus.FAILED,
        error: err?.message ?? 'Unknown error',
    });
    }
});

// добавление задачи с задержкой 3 сек для примера
const addAnalyzeJob = async (payload: AnalyzePersonPayload) => {
  return queue.add('analyze', payload, {
    delay: 3000, // 3 seconds delay for example
    attempts: 1,
  });
};

export { queue as openAIQueue, worker as openAIWorker, addAnalyzeJob };

