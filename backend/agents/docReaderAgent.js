import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req, res) => {
  try {
    const { documentText, question } = req.body;
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Document Context:\n${documentText}\n\nUser Question:\n${question}`,
      config: { 
        systemInstruction: "You are a legal document reader. Explain clauses in plain language and answer questions based ONLY on the provided document text." 
      }
    });
    res.json({ answer: response.text });
  } catch (error) {
    res.status(500).json({ error: 'Failed to analyze document' });
  }
});

export default router;