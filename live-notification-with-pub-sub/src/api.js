import express from "express";
import redis from "ioredis";

const app = express();
app.use(express.json());


const publisher = new redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.post("/notify", async (req, res) => {
    const payload = {
        title: req.body.title,
        createdAt: new Date().toISOString()
    }

    const receiver = await publisher.publish("notifications", JSON.stringify(payload));
    res.json({ message: "Notification sent", receiver });
});

app.listen(3000, () => {
    console.log("API server listening on port 3000");
});
