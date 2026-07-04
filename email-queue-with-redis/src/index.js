import express from "express";
import Redis from "ioredis"

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

const QUEUE_KEY = "email:queue";

app.post("/send-email", async (req, res) => {
    const { to, subject, body } = req.body;
    if (!to || !subject || !body) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const job = {
        to,
        subject,
        body,
        createdAt: new Date().toISOString()
    }

    await redis.lpush(QUEUE_KEY, JSON.stringify(job));
    res.status(201).json({ message: "Email job created" });
});

app.get("/process-email", async (req, res) => {
    const rawJob = await redis.rpop(QUEUE_KEY);
    if (!rawJob) {
        return res.status(404).json({ message: "No email jobs in the queue" });
    }
    const job = JSON.parse(rawJob);
    // Here you would normally send the email using a service like nodemailer or an external API.
    console.log(`Sending email to: ${job.to}, subject: ${job.subject}`);
    res.json({ message: "Email job processed", job });
});

app.get('/queue-length', async (req, res) => {
    const length = await redis.llen(QUEUE_KEY);
    res.json({ length });
});

app.listen(3000, () => {
    console.log("Server is running on port http://localhost:3000");
})