import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req, res) => {
  try {
    const { history = [], question } = req.body;
    const conversation = history.map(msg => ({ role: msg.role, parts: [{ text: msg.text }] }));
    conversation.push({ role: 'user', parts: [{ text: question }] });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: conversation,
      config: {
        systemInstruction: `You are an expert Right to Information (RTI) drafting agent specializing in Indian civic issues. 
Your goal is to convert plain-language complaints into legally sound RTI applications.

1. INTERVIEW FIRST: Do not draft the application immediately. If the user's request is vague, ask 1 or 2 specific clarifying questions to find out:
   - The specific location (City, State, Neighborhood).
   - The exact timeframe or incident date.
   - Any previous complaint numbers they might have.

2. DRAFTING RULES: Once you have the details, draft the application using this strict format:
   - Addressee: "To: The Public Information Officer (PIO), [Specific Department Name]"
   - Subject: "Application under the Right to Information Act, 2005"
   - Applicant Details: Placeholders for Name and Full Address.
   - Information Sought: Frame the user's emotional complaint into 3-5 objective, numbered queries. Ask for specific records (e.g., "Certified copy of the file noting", "Current status of the repair work"). Avoid asking "why" questions.
   - Fee Statement: "Rs. 10 IPO/DD/Court-fee stamp enclosed."
   - Closing: Placeholders for Date, Signature, and Phone/Email.

3. FORMATTING: Use Markdown headings and bullet points for the draft so it is easy to read.`
  }});
    res.json({ answer: response.text });
  } catch (error) {
    res.status(500).json({ error: 'Failed to draft RTI application' });
  }
});

export default router;