import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { dbConfigured, initDb } from './lib/stations';
import { geminiConfigured } from './lib/gemini';
import askRouter from './routes/ask';
import journeyRouter from './routes/journey';
import navigateRouter from './routes/navigate';
import scanRouter from './routes/scan';
import stationsRouter from './routes/stations';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, geminiConfigured: geminiConfigured(), dbConfigured: dbConfigured() });
});
app.use('/api/stations', stationsRouter);
app.use('/api/scan', scanRouter);
app.use('/api/ask', askRouter);
app.use('/api/navigate', navigateRouter);
app.use('/api/journey', journeyRouter);

app.use((_req, res) => res.status(404).json({ error: 'not_found', message: 'Route not found' }));
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'internal_error', message: 'Something went wrong. Please try again.' });
});

const PORT = Number(process.env.PORT || 4000);
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`DrishtiMetro backend listening on http://localhost:${PORT}`);
    console.log(`Gemini configured: ${geminiConfigured()}, DB live: ${dbConfigured()}`);
  });
});
