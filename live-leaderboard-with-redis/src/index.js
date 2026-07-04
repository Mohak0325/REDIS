import express from 'express';
import Redis from 'ioredis';

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

const LEADERBOARD_KEY = 'leaderboard:scores';

// To increment the view count for a post
app.post("/user/:id/view", async (req, res) => {
    const id = req.params.id;

    await redis.incr(`user:${id}:views`);
    const viewCount = await redis.get(`user:${id}:views`);

    res.json({ message: `User ${id} has ${viewCount} views.` });


});

// To post a score for a user in the leaderboard
app.post("/leaderboard/score", async (req, res) => {
    const {userId, score} = req.body;

    await redis.zincrby(LEADERBOARD_KEY, score, userId);
    res.status(200).send("Score added to leaderboard");
});

// To get the leaderboard with scores
app.get("/leaderboard", async (req, res) => {
    const leaderboard = await redis.zrevrange(LEADERBOARD_KEY, 0, 1, 'WITHSCORES');
    res.status(200).send({ leaderboard });
});

// To get the rank of a user in the leaderboard
app.get("/leaderboard/:userId/rank", async (req, res) => {
    const userId = req.params.userId;
    const rank = await redis.zrevrank(LEADERBOARD_KEY, userId);
    res.status(200).send({ rank });
});

// To get all the keys
app.get("/keys", async (req, res) => {
    const keys = await redis.keys('*');
    res.status(200).send({ keys });
});

// To get the count of all keys
app.get("/keys/count", async (req, res) => {
    const count = await redis.dbsize();
    res.status(200).send({ count });
});

// To delete all keys in Redis
app.get("/keys/delete", async (req, res) => {
    const keys = await redis.keys('*');
    if (keys.length > 0) {
        await redis.del(keys);
        res.status(200).send({ message: "All keys deleted" });
    } else {
        res.status(200).send({ message: "No keys to delete" });
    }
});


app.listen(3000, () => {
    console.log("Server is running on port http://localhost:3000");
})