/**
 * ============================================================================
 * EXPRESS SERVER - Policy Safe Post Types API
 * ============================================================================
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRoutes from './api/routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, '../public')));

// API routes
app.use('/api', apiRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve frontend for all other routes
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   🛡️  Policy Safe Post Types - Compile-Time Verification       ║
║                                                                ║
║   Server running at: http://localhost:${PORT}                    ║
║                                                                ║
║   Endpoints:                                                   ║
║   • GET  /api/policies         - List all policies             ║
║   • POST /api/policies         - Create custom policy          ║
║   • POST /api/verify           - Verify post content           ║
║   • GET  /api/platforms        - List platform constraints     ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
  `);
});

export default app;
