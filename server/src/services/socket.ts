import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { config } from '../config';

let io: SocketServer | null = null;

export const initSocket = (server: HttpServer): SocketServer => {
  io = new SocketServer(server, {
    cors: {
      origin: config.FRONTEND_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join', (assignmentId: string) => {
      socket.join(`assignment_${assignmentId}`);
      console.log(`Socket ${socket.id} joined room assignment_${assignmentId}`);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};

export const getIO = (): SocketServer => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};

export const emitJobUpdate = (assignmentId: string, status: string, data?: any) => {
  if (io) {
    io.to(`assignment_${assignmentId}`).emit('jobUpdate', {
      assignmentId,
      status,
      ...data,
    });
  }
};
