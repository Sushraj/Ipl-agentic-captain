import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { runMatchStrategyWorkflow } from './workflow.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.post('/api/strategize', async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "GEMINI_API_KEY is not set in the environment variables." });
        }

        const matchContext = req.body;
        console.log("Received Match Context:", matchContext);

        const strategy = await runMatchStrategyWorkflow(matchContext);
        
        res.json(strategy);
    } catch (error) {
        console.error("Error in workflow:", error);
        res.status(500).json({ error: "Failed to generate strategy." });
    }
});

app.listen(PORT, () => {
    console.log(`Captain Cool Server is running on http://localhost:${PORT}`);
});
