import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';

// Route imports
import authRoutes from './routes/auth.js';
import collegeRoutes from './routes/colleges.js';
import courseRoutes from './routes/courses.js';
import noteRoutes from './routes/notes.js';
import lectureRoutes from './routes/lectures.js';
import uploadRoutes from './routes/uploads.js';
import activityRoutes from './routes/activity.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

// CORS configuration
app.use(
  cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Anon-Id'],
  })
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static mock R2 CDN files for local dev fallback
const mockCdnPath = path.resolve(__dirname, '../public/mock-r2-cdn');
app.use('/mock-r2-cdn', express.static(mockCdnPath));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'EDUPI Multi-College Platform API',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/lectures', lectureRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/activity', activityRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// 404 Route handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.url}` });
});

// Startup
async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[EDUPI Server] Running on http://localhost:${PORT}`);
      console.log(`[EDUPI Server] Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('Fatal startup error:', err);
    process.exit(1);
  }
}

startServer();

export default app;
