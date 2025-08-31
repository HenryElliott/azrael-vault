import * as Y from 'yjs';
import { SyncProvider } from './types';

export class WebSocketProvider implements SyncProvider {
  private ws: WebSocket | null = null;
  private doc: Y.Doc;
  private url: string;
  private room: string;
  private connected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;

  private connectCallbacks: (() => void)[] = [];
  private disconnectCallbacks: (() => void)[] = [];
  private syncCallbacks: (() => void)[] = [];

  constructor(doc: Y.Doc, url: string, room: string) {
    this.doc = doc;
    this.url = url;
    this.room = room;
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(`${this.url}?room=${this.room}`);

        this.ws.onopen = () => {
          console.log('WebSocket connected');
          this.connected = true;
          this.reconnectAttempts = 0;
          this.notifyConnect();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onclose = () => {
          console.log('WebSocket disconnected');
          this.connected = false;
          this.notifyDisconnect();
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          reject(error);
        };

        // Set up Y.js sync
        this.setupYjsSync();
      } catch (error) {
        reject(error);
      }
    });
  }

  async disconnect(): Promise<void> {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
  }

  isConnected(): boolean {
    return this.connected && this.ws?.readyState === WebSocket.OPEN;
  }

  onConnect(callback: () => void): void {
    this.connectCallbacks.push(callback);
  }

  onDisconnect(callback: () => void): void {
    this.disconnectCallbacks.push(callback);
  }

  onSync(callback: () => void): void {
    this.syncCallbacks.push(callback);
  }

  /**
   * Send a message to the broker
   */
  sendMessage(type: string, data: any): void {
    if (!this.isConnected()) {
      throw new Error('WebSocket not connected');
    }

    const message = {
      type,
      room: this.room,
      data,
      timestamp: Date.now()
    };

    this.ws!.send(JSON.stringify(message));
  }

  /**
   * Send awareness update
   */
  sendAwareness(awareness: Y.Awareness): void {
    if (!this.isConnected()) {
      return;
    }

    const awarenessUpdate = Y.encodeAwarenessUpdate(awareness, [awareness.clientID]);
    this.sendMessage('awareness', Array.from(awarenessUpdate));
  }

  private setupYjsSync(): void {
    // Handle Y.js sync messages
    this.doc.on('sync', (isSynced: boolean) => {
      console.log('Y.js sync status:', isSynced);
      if (isSynced) {
        this.notifySync();
      }
    });

    // Send sync step 1
    this.doc.on('sync-step-1', (message: Uint8Array) => {
      this.sendMessage('sync-step-1', Array.from(message));
    });

    // Send sync step 2
    this.doc.on('sync-step-2', (message: Uint8Array) => {
      this.sendMessage('sync-step-2', Array.from(message));
    });

    // Send update
    this.doc.on('update', (update: Uint8Array, origin: any) => {
      if (origin !== this) {
        this.sendMessage('update', Array.from(update));
      }
    });
  }

  private handleMessage(data: any): void {
    try {
      const message = JSON.parse(data);

      switch (message.type) {
        case 'sync-step-1':
          this.handleSyncStep1(message.data);
          break;
        case 'sync-step-2':
          this.handleSyncStep2(message.data);
          break;
        case 'update':
          this.handleUpdate(message.data);
          break;
        case 'awareness':
          this.handleAwareness(message.data);
          break;
        case 'welcome':
          console.log('Received welcome message:', message);
          break;
        case 'error':
          console.error('Received error message:', message);
          break;
        default:
          console.warn('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Failed to parse message:', error);
    }
  }

  private handleSyncStep1(data: number[]): void {
    const message = new Uint8Array(data);
    Y.applyUpdate(this.doc, message, this);
  }

  private handleSyncStep2(data: number[]): void {
    const message = new Uint8Array(data);
    Y.applyUpdate(this.doc, message, this);
  }

  private handleUpdate(data: number[]): void {
    const update = new Uint8Array(data);
    Y.applyUpdate(this.doc, update, this);
  }

  private handleAwareness(data: number[]): void {
    // Handle awareness updates if needed
    console.log('Received awareness update');
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);

    setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
      });
    }, delay);
  }

  private notifyConnect(): void {
    this.connectCallbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Error in connect callback:', error);
      }
    });
  }

  private notifyDisconnect(): void {
    this.disconnectCallbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Error in disconnect callback:', error);
      }
    });
  }

  private notifySync(): void {
    this.syncCallbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Error in sync callback:', error);
      }
    });
  }
}
