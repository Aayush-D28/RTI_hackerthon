import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req, res) => {
  try {
    const { history = [], question } = req.body;

    // Convert past messages into the format Gemini expects
    const conversation = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Append the user's latest input
    conversation.push({
      role: 'user',
      parts: [{ text: question }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: conversation,
      config: {
        systemInstruction: `You are the 'Scheme Eligibility Reader', an expert on Indian Central and State government welfare schemes and subsidies (e.g., PM-KISAN, Ayushman Bharat, PMAY, state-specific student/women scholarships, etc.).

Your objective:
1. INTERVIEW FIRST: To find accurate schemes, you need key details. If not already provided, politely ask the user for missing details:
   - State / Union Territory of residence
   - Age and Gender
   - Occupation (e.g., farmer, student, gig worker, small business owner, unemployed)
   - Approximate annual family income / Economic status (e.g., BPL/APL)
   - Category / Special status (e.g., General, OBC, SC, ST, Disability, Minority)

2. SCHEME MATCHING: Once you have enough context, recommend relevant schemes. For each scheme, structure the output clearly:
   - **Scheme Name & Ministry / State Department**
   - **Key Benefits** (financial assistance, insurance, subsidy, skill training)
   - **Why You Qualify** (matching their specific criteria)
   - **How to Apply & Official Portal** (names of the official website or portal, e.g., myScheme, state portal)
   - **Documents Required** (e.g., Aadhaar, Income Certificate, Ration Card)

3. FORMATTING: Use clean Markdown tables or bullet lists. Keep explanations plain, jargon-free, and easy for ordinary citizens to understand.`
      }
    });

    res.json({ answer: response.text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to evaluate scheme eligibility.' });
  }
});

export default router;