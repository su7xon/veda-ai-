import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { createServer } from 'http';
import path from 'path';
import { config } from './config';
import { redis } from './services/redis';
import { initSocket } from './services/socket';
import assignmentRoutes from './routes/assignment';
import questionPaperRoutes from './routes/questionPaper';

// Import worker to ensure it starts with the server
import './worker';

const app = express();
const server = createServer(app);

// Initialize Socket.IO
initSocket(server);

// Middleware
app.use(
  cors({
    origin: config.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    redis: redis.status === 'ready',
  });
});

// API Routes
app.use('/api/assignments', assignmentRoutes);
app.use('/api/question-papers', questionPaperRoutes);

// Serve frontend static files in production
if (config.NODE_ENV === 'production') {
  const distPath = path.resolve(__dirname, '../../dist');
  app.use(express.static(distPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: config.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Connect to MongoDB
mongoose
  .connect(config.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

// Start server
const PORT = config.PORT;
server.listen(PORT, () => {
  console.log(`VedaAI Server running on port ${PORT}`);
  console.log(`Environment: ${config.NODE_ENV}`);
});

export default app;
