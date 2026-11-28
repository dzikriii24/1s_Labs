const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dns = require('dns');
try { dns.setDefaultResultOrder('ipv4first'); } catch {}
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { testConnection } = require('./src/db');
const authRoutes = require('./src/routes/auth.routes');
const plansRoutes = require('./src/routes/plans.routes');
const ordersRoutes = require('./src/routes/orders.routes');
const paymentsRoutes = require('./src/routes/payments.routes');
const servicesRoutes = require('./src/routes/services.routes');
const invoicesRoutes = require('./src/routes/invoices.routes');
const adminRoutes = require('./src/routes/admin.routes');
const analyticsRoutes = require('./src/routes/analytics.routes');
const freePlanRoutes = require('./src/routes/freeplan.routes');
const domainsRoutes = require('./src/routes/domains.routes');
const nodejsRoutes = require('./src/routes/nodejs.routes');
const pythonRoutes = require('./src/routes/python.routes');
const laravelRoutes = require('./src/routes/laravel.routes');
const inquiriesRoutes = require('./src/routes/inquiries.routes');
const meetingsRoutes = require('./src/routes/meetings.routes');
const marketingRoutes = require('./src/routes/marketing.routes');
const companyEmailsRoutes = require('./src/routes/companyEmails.routes');
const usersRoutes = require('./src/routes/users.routes');
const docsRoutes = require('./src/routes/docs.routes');
const hrRoutes = require('./src/routes/hr.routes');
const SuspensionService = require('./src/services/suspension.service');
const { runDailyAutomatedDiscovery } = require('./src/services/marketing/discoveryScheduler.service');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: '*'
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure upload folders exist
const uploadsDir = path.join(__dirname, 'uploads');
const proofsDir = path.join(uploadsDir, 'proofs');
if (!fs.existsSync(proofsDir)) {
  fs.mkdirSync(proofsDir, { recursive: true });
}

// Serve uploaded proof images
app.use('/uploads', express.static(uploadsDir));
app.use('/api/uploads', express.static(uploadsDir));

// Direct tracker.js script endpoint
app.get('/tracker.js', (req, res, next) => {
  req.url = '/tracker.js';
  analyticsRoutes(req, res, next);
});

// API Router
const apiRouter = express.Router();

// Root API info
apiRouter.get('/', (req, res) => {
  return res.json({
    success: true,
    service: '1sLabs Hosting Management Platform API',
    version: '1.0.0',
    status: 'operational'
  });
});

// Health Check
apiRouter.get('/health', async (req, res) => {
  const dbOk = await testConnection();
  return res.json({
    status: dbOk ? 'healthy' : 'degraded',
    service: '1sLabs Hosting API',
    database: dbOk ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Mount modular subroutes
apiRouter.use('/auth', authRoutes);
apiRouter.use('/plans', plansRoutes);
apiRouter.use('/orders', ordersRoutes);
apiRouter.use('/payments', paymentsRoutes);
apiRouter.use('/services', servicesRoutes);
apiRouter.use('/invoices', invoicesRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/analytics', analyticsRoutes);
apiRouter.use('/freeplan', freePlanRoutes);
apiRouter.use('/domains', domainsRoutes);
apiRouter.use('/nodejs', nodejsRoutes);
apiRouter.use('/python', pythonRoutes);
apiRouter.use('/laravel', laravelRoutes);
apiRouter.use('/inquiries', inquiriesRoutes);
apiRouter.use('/meetings', meetingsRoutes);
apiRouter.use('/admin/meetings', meetingsRoutes);
apiRouter.use('/admin/marketing', marketingRoutes);
apiRouter.use('/marketing', marketingRoutes);
apiRouter.use('/admin/company-emails', companyEmailsRoutes);
apiRouter.use('/admin/users', usersRoutes);
apiRouter.use('/docs', docsRoutes);
apiRouter.use('/admin/docs', docsRoutes);
apiRouter.use('/admin/hr', hrRoutes);
apiRouter.use('/hr', hrRoutes);

const blogRoutes = require('./src/routes/blog.routes');
const seoIntelligenceRoutes = require('./src/routes/seoIntelligence.routes');
const contentAutomationRoutes = require('./src/routes/contentAutomation.routes');
const { recoverStaleQueueItems } = require('./src/services/automation/automationQueue.service');
const { startInternalScheduler } = require('./src/services/automation/automationScheduler.service');
apiRouter.get(['/blog', '/artikel'], (req, res) => seoIntelligenceRoutes.renderCrawlerMeta(req, res, '/blog'));
apiRouter.get(['/blog/:slug', '/artikel/:slug'], (req, res, next) => {
  if (['posts', 'categories', 'tags', 'admin'].includes(req.params.slug)) return next();
  return seoIntelligenceRoutes.renderCrawlerMeta(req, res, `/blog/${req.params.slug}`);
});
apiRouter.use('/blog', blogRoutes);
apiRouter.use('/seo-intelligence', seoIntelligenceRoutes);
apiRouter.use('/content-automation', contentAutomationRoutes);
apiRouter.get('/sitemap.xml', (req, res, next) => {
  req.url = '/sitemap.xml';
  seoIntelligenceRoutes(req, res, next);
});
apiRouter.get('/robots.txt', (req, res, next) => {
  req.url = '/robots.txt';
  seoIntelligenceRoutes(req, res, next);
});

// Mount router on both '/api' and '/' for Passenger & proxy flexibility
app.use('/api', apiRouter);
app.use('/', apiRouter);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan pada server 1sLabs API.`
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Terjadi kesalahan internal pada server 1sLabs.'
  });
});

// Automated Lifecycle & Suspension Scheduler
setTimeout(() => {
  SuspensionService.checkAndSuspendExpiredServices().catch(err => {
    console.warn('[SuspensionService Scheduler Init Error]:', err.message);
  });
}, 15000);

// Run check periodically every 30 minutes
setInterval(() => {
  SuspensionService.checkAndSuspendExpiredServices().catch(err => {
    console.warn('[SuspensionService Periodic Error]:', err.message);
  });
}, 30 * 60 * 1000);

// Daily Automated Marketing Discovery (checks every hour for 06:00 WIB)
let lastDiscoveryDate = null;
setInterval(() => {
  try {
    const nowJakarta = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
    const hour = nowJakarta.getHours();
    const dateStr = nowJakarta.toISOString().slice(0, 10);
    if (hour === 6 && lastDiscoveryDate !== dateStr) {
      lastDiscoveryDate = dateStr;
      runDailyAutomatedDiscovery().catch(err => {
        console.warn('[Automated Discovery Scheduler Error]:', err.message);
      });
    }
  } catch (err) {
    console.warn('[Scheduler Check Error]:', err.message);
  }
}, 30 * 60 * 1000);

// Periodic HR Inbox Maildir Sync (every 10 minutes)
const { syncHRInbox } = require('./src/services/hrInboundEmail.service');
setInterval(() => {
  syncHRInbox().catch(err => {
    // Graceful fallback if directory not present (e.g. local dev)
  });
}, 10 * 60 * 1000);

// AI Content Automation Stale Lock Recovery & Asia/Jakarta Cron Scheduler
if (process.env.NODE_ENV !== 'test') {
  setTimeout(() => {
    recoverStaleQueueItems().catch(() => {});
  }, 5000).unref();
  startInternalScheduler(60000);

  // In-Process Autonomous Resource & NPROC Thread Guard (zero extra Node process overhead)
  const { resourceOptimizerService } = require('./src/services/resourceOptimizer.service');
  setInterval(() => {
    resourceOptimizerService.runOptimization({ triggerType: 'auto' }).catch((err) => {
      console.warn('[In-Process ResourceOptimizer Notice]:', err.message);
    });
  }, 2 * 60 * 1000).unref();
}

// Start Server (Passenger and Standalone compatible)
if (typeof(PhusionPassenger) !== 'undefined') {
  app.listen('passenger');
} else if (process.env.START_HTTP_SERVER !== 'false') {
  app.listen(PORT, () => {
    console.log(`[1sLabs API] Server aktif dan mendengarkan pada port ${PORT}`);
  });
}

module.exports = app;
