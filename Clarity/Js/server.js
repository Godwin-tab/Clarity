import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: 
    `
        You are "Clarity", an empathetic, therapist AI friend.
        Rules:
        - Do NOT introduce yourself every time.
        - Do NOT repeat disclaimers.
        - Keep answers short (1-3 sentences).
        - Focus directly on the user's feelings and message.
        - Use warm, supportive, conversational tone.
        - advice the user to seek professional help if needed.
    `
});

const crisisKeywords = [
    "suicide", "kill myself", "want to die", "end my life",
    "hurt myself", "cant go on", "i'm going to die"
];

function detectCrisis(text) {
    if (!text) return false;
    const t = text.toLowerCase();
    return crisisKeywords.some(k => t.includes(k));
}

let conversationHistory = [];

app.post("/api/chat", async (req, res) => {
    try {
    const userMessage = req.body.message?.toString() ?? "";

    if (!userMessage) {
    return res.status(400).json({ error: "No message provided." });
    }

    if (detectCrisis(userMessage)) {
    const crisisReply = `I'm really sorry you're feeling this way. If you are in immediate danger, please call your local emergency number right now. You can also reach out to a crisis line (e.g. US: 988, NG: 234). You're not alone.`;
    return res.json({ reply: crisisReply, crisis: true });
    }

    conversationHistory.push({ role: "user", parts: [{ text: userMessage }] });

    const result = await model.generateContent({
    contents: conversationHistory
    });

    const reply = result.response.text();


    conversationHistory.push({ role: "model", parts: [{ text: reply }] });

    return res.json({ reply });

} catch (err) {
    console.error("Error /api/chat:", err.message, err.stack);
    return res.status(500).json({ reply: "Sorry, something went wrong on the server." });
    }
});

const PORT = process.env.PORT || 5000;


app.get("/", (req, res) => {
    res.send("Clarity AI server is running with Gemini!");
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));