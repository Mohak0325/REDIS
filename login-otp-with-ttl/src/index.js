import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

function otpKey(phoneNumber) {
  return `otp:${phoneNumber}`;
}

app.post("/otp", async (req, res) => {
    const { phoneNumber } = req.body;
    if(!phoneNumber) {
        return res.status(400).json({ message: "Phone number is required" });
    }   

    const otp = Math.floor(100000 + Math.random() * 90000).toString();
    await redis.set(otpKey(phoneNumber), otp, "EX", 30); // OTP expires in 30 seconds

    res.json({ message: "OTP sent", otp }); 
});

app.post("/verify-otp", async (req, res) => {
    const { phoneNumber, otp } = req.body;
    if(!phoneNumber || !otp) {
        return res.status(400).json({ message: "Phone number and OTP are required" });
    }

    const storedOtp = await redis.get(otpKey(phoneNumber));

    if(!storedOtp) {
        return res.status(400).json({ message: "OTP has expired or does not exist" });
    }

    if(storedOtp !== otp) {
        return res.status(400).json({ message: "Invalid OTP" });
    }

    await redis.del(otpKey(phoneNumber)); // Delete OTP after successful verification

    res.json({ message: "OTP verified successfully" });

});

app.get("/otp/:phone/ttl", async (req, res) => {
    const { phone } = req.params;
    const ttl = await redis.ttl(otpKey(phone));

    res.json({ phone, ttl });
})

app.listen(3000, () => {
    console.log("Server is running on port http://localhost:3000");
});



