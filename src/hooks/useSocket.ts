import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useStore } from '@/store/useStore';

const SOCKET_URL = window.location.origin;

export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const { setJobUpdate, updateAssignmentStatus } = useStore();

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('jobUpdate', (data) => {
      console.log('Job update received:', data);
      setJobUpdate(data);

      if (data.status === 'completed') {
        updateAssignmentStatus(data.assignmentId, 'completed');
      } else if (data.status === 'failed') {
        updateAssignmentStatus(data.assignmentId, 'failed');
      } else if (data.status === 'generating') {
        updateAssignmentStatus(data.assignmentId, 'generating');
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [setJobUpdate, updateAssignmentStatus]);

  const joinRoom = (assignmentId: string) => {
    if (socketRef.current) {
      socketRef.current.emit('join', assignmentId);
    }
  };

  return { socket: socketRef.current, joinRoom };
};
