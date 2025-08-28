import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  joinChat: (chatId: string) => void;
  leaveChat: (chatId: string) => void;
  sendTyping: (chatId: string) => void;
  sendStopTyping: (chatId: string) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

interface SocketProviderProps {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const { user, token } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || 'http://localhost:5000';

  const connect = () => {
    if (!token || !user) {
      console.log('No token or user, skipping socket connection');
      return;
    }

    try {
      // Disconnect existing socket if any
      if (socketRef.current) {
        socketRef.current.disconnect();
      }

      // Create new socket connection
      const socket = io(SOCKET_URL, {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling'],
        timeout: 10000,
        reconnection: false // We'll handle reconnection manually
      });

      socketRef.current = socket;

      // Connection events
      socket.on('connect', () => {
        console.log('🔌 WebSocket connected');
        setIsConnected(true);
        reconnectAttempts.current = 0;
      });

      socket.on('disconnect', (reason: string) => {
        console.log('🔌 WebSocket disconnected:', reason);
        setIsConnected(false);
        
        // Handle reconnection for unexpected disconnections
        if (reason === 'io server disconnect' || reason === 'io client disconnect') {
          handleReconnect();
        }
      });

      socket.on('connect_error', (error: Error) => {
        console.error('🔌 WebSocket connection error:', error.message);
        setIsConnected(false);
        handleReconnect();
      });

      socket.on('error', (error: any) => {
        console.error('🔌 WebSocket error:', error);
        Alert.alert('Connection Error', 'Chat connection lost. Trying to reconnect...');
      });

      // Success events
      socket.on('connected', (data: { message: string }) => {
        console.log('✅ Socket authenticated:', data.message);
      });

      socket.on('joined_chat', (data: { chatId: string; message: string }) => {
        console.log('✅ Joined chat:', data.chatId);
      });

      socket.on('left_chat', (data: { chatId: string; message: string }) => {
        console.log('✅ Left chat:', data.chatId);
      });

      // Chat events
      socket.on('new_message', (data: { chatId: string; message: any }) => {
        console.log('📨 New message received:', data.message.content);
        // This will be handled by individual chat components
      });

      socket.on('user_typing', (data: { chatId: string; userId: string; userName: string }) => {
        console.log('⌨️ User typing:', data.userName);
        // This will be handled by individual chat components
      });

      socket.on('user_stop_typing', (data: { chatId: string; userId: string; userName: string }) => {
        console.log('⌨️ User stopped typing:', data.userName);
        // This will be handled by individual chat components
      });

    } catch (error) {
      console.error('Failed to create socket connection:', error);
      setIsConnected(false);
    }
  };

  const handleReconnect = () => {
    if (reconnectAttempts.current >= maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      return;
    }

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
    reconnectAttempts.current++;

    console.log(`🔄 Attempting to reconnect in ${delay}ms (attempt ${reconnectAttempts.current})`);

    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  };

  const disconnect = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setIsConnected(false);
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    reconnectAttempts.current = 0;
  };

  const joinChat = (chatId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('join_chat', chatId);
    }
  };

  const leaveChat = (chatId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('leave_chat', chatId);
    }
  };

  const sendTyping = (chatId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('typing', { chatId });
    }
  };

  const sendStopTyping = (chatId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('stop_typing', { chatId });
    }
  };

  // Connect when user logs in
  useEffect(() => {
    if (token && user) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [token, user]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  const value: SocketContextType = {
    socket: socketRef.current,
    isConnected,
    connect,
    disconnect,
    joinChat,
    leaveChat,
    sendTyping,
    sendStopTyping
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}; 