import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { ENV, assertRequiredEnv } from './config/env.js';
import { connectDB, getDbMode } from './config/db.js';
import { OFFICIAL_CONTACT } from './config/contact.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import passportRoutes from './routes/passportRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import platformRoutes from './routes/platformRoutes.js';
import intelligenceRoutes from './routes/intelligenceRoutes.js';
import opsRoutes from './routes/opsRoutes.js';
import {observe,gate} from './services/opsService.js';
import connectRoutes from './routes/connectRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import opportunityRoutes from './routes/opportunityRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import universityRoutes from './routes/universityRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import { getActiveAIProviderConfig } from './config/aiProviders.js';
import { getPaymentGatewayStatus } from './services/paymentService.js';

export function createApp() {
  const app = express();
  // Vercel terminates TLS at its trusted proxy. Do not trust arbitrary forwarded chains.
  if (process.env.VERCEL === '1') app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: ENV.clientUrl ? [ENV.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'] : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  if (ENV.nodeEnv !== 'test') {
    app.use(morgan('dev', { skip: req => req.path.startsWith('/api/passport/public/')||req.path.startsWith('/api/connect/portfolio/public/') }));
  }

  app.use('/api', observe, apiLimiter, gate);

  app.get('/api/health', (_req, res) => {
    const aiCfg = getActiveAIProviderConfig();
    res.status(200).json({
      success: true,
      service: 'SkillProof AI Backend',
      tagline: OFFICIAL_CONTACT.tagline,
      environment: ENV.nodeEnv,
      databaseMode: getDbMode(),
      aiProvider: aiCfg.providerId,
      aiModel: aiCfg.model,
      aiMode: aiCfg.hasApiKey ? 'live' : 'demo_fallback',
      paymentGateway: getPaymentGatewayStatus(),
      contact: OFFICIAL_CONTACT,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/ops', opsRoutes);
  app.use('/api/platform', platformRoutes);
  app.use('/api/intelligence', intelligenceRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/profiles', profileRoutes);
  app.use('/api/passport', passportRoutes);
  app.use('/api/assessment', assessmentRoutes);
  app.use('/api/career', careerRoutes);
  app.use('/api/learning', learningRoutes);
  app.use('/api/connect', connectRoutes);
  app.use('/api/opportunities', opportunityRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/university', universityRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/subscriptions', subscriptionRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/contact', contactRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  assertRequiredEnv();
  connectDB()
    .then(async (dbInfo) => {
      if (dbInfo.mode === 'mongodb_memory_dev_fallback' && process.env.SEED_DEMO_DATA === 'true') {
        const { seedDemoData } = await import('./seed/seedDatabase.js');
        await seedDemoData({ quiet: true });
      }
      const app = createApp();
      app.listen(ENV.port, () => {
        console.log(
          `SkillProof AI Backend listening on http://localhost:${ENV.port} (DB: ${dbInfo.mode})`
        );
      });
    })
    .catch((err) => {
      console.error('Failed to start SkillProof AI Backend:', err.message);
      process.exit(1);
    });
}
