import http from 'http';
import jwt from 'jsonwebtoken';
import { WebSocketServer, WebSocket } from 'ws';
import { PrismaClient } from '@prisma/client';
import { AuthPayload } from '../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'jobscrafter-jwt-secret-key-2026';

// Active sockets keyed by userId
const clients = new Map<string, Set<WebSocket>>();

export function pushToUser(userId: string, type: string, payload: unknown) {
  const sockets = clients.get(userId);
  if (!sockets || sockets.size === 0) return;
  const frame = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });
  for (const ws of sockets) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(frame);
    }
  }
}

export function attachWebSocketServer(server: http.Server, prisma: PrismaClient) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '/ws', 'http://localhost');
    const token = url.searchParams.get('token');
    let userId: string | null = null;

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
        userId = decoded.userId;
      } catch {
        ws.send(JSON.stringify({ type: 'error', payload: { message: 'Invalid token' } }));
        ws.close(1008, 'Unauthorized');
        return;
      }
    } else {
      const guestId = url.searchParams.get('userId');
      if (guestId) userId = guestId;
    }

    if (!userId) {
      ws.close(1008, 'Authentication required');
      return;
    }

    if (!clients.has(userId)) clients.set(userId, new Set());
    clients.get(userId)!.add(ws);

    ws.send(
      JSON.stringify({
        type: 'ws:connected',
        payload: { userId, onlineUsers: clients.size },
      }),
    );

    ws.on('message', async (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          payload?: Record<string, unknown>;
        };

        if (msg.type === 'chat:typing' && msg.payload?.receiverId) {
          pushToUser(String(msg.payload.receiverId), 'chat:typing', {
            senderId: userId,
            isTyping: Boolean(msg.payload.isTyping),
          });
          return;
        }

        if (msg.type === 'chat:send' && msg.payload?.receiverId && msg.payload?.content) {
          const receiverId = String(msg.payload.receiverId);
          const content = String(msg.payload.content).trim();
          if (!content) return;

          let saved: Record<string, unknown> = {
            id: `ws_${Date.now()}`,
            senderId: userId,
            receiverId,
            content,
            createdAt: new Date().toISOString(),
          };

          try {
            const dbMsg = await prisma.message.create({
              data: { senderId: userId!, receiverId, content },
              include: {
                sender: { select: { id: true, name: true, companyName: true, role: true } },
              },
            });
            saved = dbMsg as unknown as Record<string, unknown>;
          } catch {
            // If DB is offline, still relay realtime frame
          }

          pushToUser(receiverId, 'chat:new', saved);
          pushToUser(userId!, 'chat:new', saved);
        }
      } catch {
        // ignore malformed frames
      }
    });

    ws.on('close', () => {
      const set = clients.get(userId!);
      if (set) {
        set.delete(ws);
        if (set.size === 0) clients.delete(userId!);
      }
    });
  });

  return wss;
}
