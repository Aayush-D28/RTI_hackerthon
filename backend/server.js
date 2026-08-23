import 'dotenv/config';
import express from 'express';
import cors from 'cors';

// Import all 5 AI Agents
import routerAgent from './agents/routerAgent.js';
import rightsAgent from './agents/rightsAgent.js';
import schemeAgent from './agents/schemeAgent.js';
import rtiAgent from './agents/rtiAgent.js';
import docReaderAgent from './agents/docReaderAgent.js';

const app = express();
app.use(cors());
app.use(express.json());

// Attach endpoints to your agents
app.use('/api/router', routerAgent);
app.use('/api/rights', rightsAgent);
app.use('/api/schemes', schemeAgent);
app.use('/api/rti', rtiAgent);
app.use('/api/docs', docReaderAgent);

app.listen(5000, () => console.log('All 5 AI Agents running on http://localhost:5000'));