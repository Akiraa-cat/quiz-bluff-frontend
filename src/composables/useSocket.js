import { io } from 'socket.io-client';
import { ref } from 'vue';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

let socket = null;

export function useSocket() {
  const connected = ref(false);

  const connect = () => {
    if (!socket) {
      socket = io(BACKEND_URL);
      
      socket.on('connect', () => {
        connected.value = true;
        console.log('Socket connected');
      });

      socket.on('disconnect', () => {
        connected.value = false;
        console.log('Socket disconnected');
      });
    }
    return socket;
  };

  const disconnect = () => {
    if (socket) {
      socket.disconnect();
      socket = null;
      connected.value = false;
    }
  };

  const emit = (event, data) => {
    if (socket) {
      socket.emit(event, data);
    }
  };

  const on = (event, callback) => {
    if (socket) {
      socket.on(event, callback);
    }
  };

  const off = (event, callback) => {
    if (socket) {
      socket.off(event, callback);
    }
  };

  return {
    connected,
    connect,
    disconnect,
    emit,
    on,
    off,
    socket: () => socket
  };
}