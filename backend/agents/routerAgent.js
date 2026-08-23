import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req, res) => {
  try {
    const { question } = req.body;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: question,
      config: {
        responseMimeType: "application/json",
        systemInstruction: `You are a triage routing assistant. 
        Analyze the user's input and determine which of our specialized tools they need. 
        Choose strictly from the following list:
        - "rights_navigator": For tenant, consumer, or workplace legal disputes.
        - "rti_agent": For drafting Right to Information requests about civic issues.
        - "scheme_eligibility": For finding government schemes, grants, or financial aid.
        - "document_reader": For scanning, summarizing, or explaining legal documents.
        
        You must return a raw JSON object strictly in this exact format:
        {"selected_tool": "tool_name", "reasoning": "A brief, 1-sentence explanation of why."}`
      }
    });

    // The response is a JSON string, so we parse it before sending it to the frontend
    const aiDecision = JSON.parse(response.text);
    res.json(aiDecision);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to route the user request.' });
  }
});

export default router;