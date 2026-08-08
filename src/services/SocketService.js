import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.isDemoMode = true;
    this.url = '';
  }

  connect(url) {
    if (!url) {
      console.log('[SocketService] No signaling server URL provided. Operating in Demo Mode.');
      this.isDemoMode = true;
      return null;
    }

    try {
      this.url = url;
      this.socket = io(url, {
        autoConnect: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
      });

      this.isDemoMode = false;
      console.log(`[SocketService] Connecting to signaling server at ${url}...`);

      this.socket.on('connect', () => {
        console.log('[SocketService] Connected to signaling server');
      });

      this.socket.on('connect_error', (err) => {
        console.warn('[SocketService] Connection error:', err.message);
        console.warn('[SocketService] Falling back to Demo Mode for local interactions.');
      });

      // Re-register any listeners that were set up before connect
      for (const [event, callbacks] of this.listeners.entries()) {
        callbacks.forEach((cb) => this.socket.on(event, cb));
      }

      return this.socket;
    } catch (e) {
      console.error('[SocketService] Failed to initialize socket client:', e);
      this.isDemoMode = true;
      return null;
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isDemoMode = true;
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);

    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (!this.listeners.has(event)) return;
    
    const callbacks = this.listeners.get(event);
    const index = callbacks.indexOf(callback);
    if (index !== -1) {
      callbacks.splice(index, 1);
    }

    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  emit(event, data) {
    if (this.isDemoMode) {
      console.log(`[SocketService] [DEMO EMIT] Event: "${event}"`, data);
      return;
    }
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn(`[SocketService] Cannot emit event "${event}". Socket not connected.`);
    }
  }
}

const socketServiceInstance = new SocketService();
export default socketServiceInstance;
