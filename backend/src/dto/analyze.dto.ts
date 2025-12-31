import { z } from 'zod';

export const analyzeDto = z.object({
    name: z.string().trim().min(1).nonempty(),
    description: z.string().trim().min(1).max(500).nonempty(),
    age: z.number().min(0),
});