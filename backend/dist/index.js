import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { analyzeDto } from "./dto/analyze.dto.js";
import { redisService } from "./services/redis.service.js";
import { AnalyzeStatus } from "./types/index.js";
import { addAnalyzeJob } from "./services/queue.service.js";
import { cors } from "hono/cors";
const app = new Hono();
app.use(cors());
app.get("/", (c) => {
    return c.text("Hello Hono!");
});
app.post("/analyze", zValidator("json", analyzeDto), async (c) => {
    const data = c.req.valid("json");
    if (!data)
        return c.json({ error: "Invalid data" }, 400);
    const requestId = crypto.randomUUID();
    // сохраняем в редис начальные значения
    await redisService.hset(`analyze:${requestId}`, {
        status: AnalyzeStatus.PENDING,
        age: data.age,
        name: data.name,
        description: data.description,
    });
    // ассинхронный подход реализовал через очередь BullMQ
    // так как уже есть Redis и в целом он подходит для поставленной задачи
    await addAnalyzeJob({
        requestId,
        age: data.age,
        name: data.name,
        description: data.description,
    });
    return c.json({ requestId, status: AnalyzeStatus.PENDING });
});
app.get("/analyze/:id", async (c) => {
    const id = c.req.param("id");
    const result = await redisService.hgetall(`analyze:${id}`);
    if (Object.keys(result).length === 0) {
        return c.json({ error: "Request not found" }, 404);
    }
    return c.json({ ...result, requestId: id });
});
serve({
    fetch: app.fetch,
    port: 3000,
}, (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
});
