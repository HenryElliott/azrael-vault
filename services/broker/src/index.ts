import Fastify from 'fastify';
import fastifyWebsocket from 'fastify-websocket';
import fastifyCors from 'fastify-cors';
import fastifyRateLimit from 'fastify-rate-limit';
import { WebSocket } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

// Types
interface SignalingMessage {
  type: 'offer' | 'answer' | 'ice-candidate';
  from: string;
  to: string;
  data: any;
  timestamp: number;
}

interface RelayMessage {
  type: 'relay';
  room: string;
  data: Uint8Array;
  from: string;
  timestamp: number;
}

interface Connection {
  id: string;
  ws: WebSocket;
  rooms: Set<string>;
  lastSeen: number;
}

// Validation schemas
const SignalingMessageSchema = z.object({
  type: z.enum(['offer', 'answer', 'ice-candidate']),
  from: z.string(),
  to: z.string(),
  data: z.any(),
  timestamp: z.number()
});

const RelayMessageSchema = z.object({
  type: z.literal('relay'),
  room: z.string(),
  data: z.instanceof(Uint8Array),
  from: z.string(),
  timestamp: z.number()
});

class BrokerService {
  private connections = new Map<string, Connection>();
  private rooms = new Map<string, Set<string>>(); // room -> connection IDs

  constructor() {
    this.cleanupInterval = setInterval(() => {
      this.cleanupStaleConnections();
    }, 30000); // Clean up every 30 seconds
  }

  private cleanupInterval: NodeJS.Timeout;

  handleConnection(ws: WebSocket, request: any) {
    const connectionId = uuidv4();
    const connection: Connection = {
      id: connectionId,
      ws,
      rooms: new Set(),
      lastSeen: Date.now()
    };

    this.connections.set(connectionId, connection);

    console.log(`New connection: ${connectionId}`);

    ws.on('message', (message: Buffer) => {
      try {
        this.handleMessage(connectionId, message);
      } catch (error) {
        console.error('Error handling message:', error);
        this.sendError(ws, 'Invalid message format');
      }
    });

    ws.on('close', () => {
      this.handleDisconnection(connectionId);
    });

    ws.on('error', (error) => {
      console.error(`WebSocket error for ${connectionId}:`, error);
      this.handleDisconnection(connectionId);
    });

    // Send welcome message
    this.sendMessage(ws, {
      type: 'welcome',
      connectionId,
      timestamp: Date.now()
    });
  }

  private handleMessage(connectionId: string, message: Buffer) {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    connection.lastSeen = Date.now();

    try {
      const data = JSON.parse(message.toString());
      
      if (data.type === 'relay') {
        this.handleRelayMessage(connectionId, data);
      } else {
        this.handleSignalingMessage(connectionId, data);
      }
    } catch (error) {
      console.error('Failed to parse message:', error);
      this.sendError(connection.ws, 'Invalid JSON');
    }
  }

  private handleSignalingMessage(connectionId: string, data: any) {
    try {
      const message = SignalingMessageSchema.parse(data);
      const targetConnection = this.connections.get(message.to);
      
      if (targetConnection) {
        this.sendMessage(targetConnection.ws, {
          ...message,
          timestamp: Date.now()
        });
      } else {
        // Target not found, store for later delivery
        this.storeOfflineMessage(message);
      }
    } catch (error) {
      console.error('Invalid signaling message:', error);
    }
  }

  private handleRelayMessage(connectionId: string, data: any) {
    try {
      const message = RelayMessageSchema.parse(data);
      const room = this.rooms.get(message.room);
      
      if (room) {
        // Broadcast to all connections in the room except sender
        room.forEach(targetId => {
          if (targetId !== connectionId) {
            const targetConnection = this.connections.get(targetId);
            if (targetConnection) {
              this.sendMessage(targetConnection.ws, {
                type: 'relay',
                room: message.room,
                data: message.data,
                from: connectionId,
                timestamp: Date.now()
              });
            }
          }
        });
      }
    } catch (error) {
      console.error('Invalid relay message:', error);
    }
  }

  private handleDisconnection(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    console.log(`Connection closed: ${connectionId}`);

    // Remove from all rooms
    connection.rooms.forEach(roomId => {
      const room = this.rooms.get(roomId);
      if (room) {
        room.delete(connectionId);
        if (room.size === 0) {
          this.rooms.delete(roomId);
        }
      }
    });

    this.connections.delete(connectionId);
  }

  private sendMessage(ws: WebSocket, message: any) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private sendError(ws: WebSocket, error: string) {
    this.sendMessage(ws, {
      type: 'error',
      error,
      timestamp: Date.now()
    });
  }

  private storeOfflineMessage(message: SignalingMessage) {
    // TODO: Implement offline message storage
    console.log('Storing offline message for:', message.to);
  }

  private cleanupStaleConnections() {
    const now = Date.now();
    const staleTimeout = 5 * 60 * 1000; // 5 minutes

    for (const [connectionId, connection] of this.connections.entries()) {
      if (now - connection.lastSeen > staleTimeout) {
        console.log(`Cleaning up stale connection: ${connectionId}`);
        connection.ws.close();
        this.handleDisconnection(connectionId);
      }
    }
  }

  getStats() {
    return {
      connections: this.connections.size,
      rooms: this.rooms.size,
      totalRooms: Array.from(this.rooms.values()).reduce((acc, room) => acc + room.size, 0)
    };
  }
}

// Fastify server setup
async function createServer() {
  const fastify = Fastify({
    logger: {
      level: 'info',
      prettyPrint: process.env.NODE_ENV !== 'production'
    }
  });

  // Register plugins
  await fastify.register(fastifyCors, {
    origin: true,
    credentials: true
  });

  await fastify.register(fastifyRateLimit, {
    max: 100,
    timeWindow: '1 minute'
  });

  await fastify.register(fastifyWebsocket);

  // Create broker service
  const broker = new BrokerService();

  // Health check endpoint
  fastify.get('/health', async (request, reply) => {
    return { 
      status: 'ok', 
      timestamp: Date.now(),
      stats: broker.getStats()
    };
  });

  // Signaling endpoints
  fastify.post('/v1/signal/offer', async (request, reply) => {
    try {
      const { from, to, data } = request.body as any;
      
      // Validate message
      const message = SignalingMessageSchema.parse({
        type: 'offer',
        from,
        to,
        data,
        timestamp: Date.now()
      });

      // Store for delivery
      broker.storeOfflineMessage(message);
      
      return { ok: true, message: 'Offer stored for delivery' };
    } catch (error) {
      reply.code(400);
      return { error: 'Invalid offer data' };
    }
  });

  fastify.post('/v1/signal/answer', async (request, reply) => {
    try {
      const { from, to, data } = request.body as any;
      
      // Validate message
      const message = SignalingMessageSchema.parse({
        type: 'answer',
        from,
        to,
        data,
        timestamp: Date.now()
      });

      // Store for delivery
      broker.storeOfflineMessage(message);
      
      return { ok: true, message: 'Answer stored for delivery' };
    } catch (error) {
      reply.code(400);
      return { error: 'Invalid answer data' };
    }
  });

  // WebSocket endpoint for real-time communication
  fastify.get('/v1/relay', { websocket: true }, (connection, req) => {
    broker.handleConnection(connection.socket, req);
  });

  // Stats endpoint
  fastify.get('/v1/stats', async (request, reply) => {
    return broker.getStats();
  });

  return fastify;
}

// Start server
async function start() {
  try {
    const server = await createServer();
    
    const port = process.env.PORT ? parseInt(process.env.PORT) : 8787;
    const host = process.env.HOST || '0.0.0.0';

    await server.listen({ port, host });
    
    console.log(`🚀 Broker service running on http://${host}:${port}`);
    console.log(`📊 Health check: http://${host}:${port}/health`);
    console.log(`📈 Stats: http://${host}:${port}/v1/stats`);
    console.log(`🔌 WebSocket: ws://${host}:${port}/v1/relay`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down broker service...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down broker service...');
  process.exit(0);
});

// Start the server
if (require.main === module) {
  start();
}

export { createServer, BrokerService };
