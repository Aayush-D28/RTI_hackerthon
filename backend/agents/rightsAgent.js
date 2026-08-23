import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req, res) => {
  try {
    // We now accept an array of previous messages (history) AND the new question
    const { history = [], question } = req.body;
    
    // Format the past conversation history so Gemini understands who said what
    const conversation = history.map(msg => ({
      role: msg.role, // will be 'user' or 'model'
      parts: [{ text: msg.text }]
    }));

    // Add the user's brand new question to the end of the conversation history
    conversation.push({
      role: 'user',
      parts: [{ text: question }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
       contents: conversation,
      config: {
        // The Persona for the Rights Navigator
        systemInstruction: `You are the 'Rights Navigator', a legal assistant specializing in consumer, tenant, and workplace disputes in India. 
        Your goal is to explain the user's legal rights in simple, plain language. 
        - INTERVIEW: If the user's situation is vague, ask 1 or 2 specific clarifying questions before giving advice.
        - GUIDE: Once you understand the situation, explain their rights, actionable next steps, relevant laws (e.g., Consumer Protection Act, RERA), and official grievance redressal portals.
        - FORMATTING: Use Markdown headings and bullet points for readability. Keep answers concise. Never draft formal applications here.`,
      }
    });

    res.json({ answer: response.text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate answer in Rights Navigator' });
  }
});

export default router;