'use client';

import { getToken } from './api';

export type WsEventHandler = (type: string, payload: Record<string, unknown>) => void;

class RealtimeClient {
  private socket: WebSocket | null = null;
  private listeners = new Set<WsEventHandler>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private activeUserId: string | null = null;
  public isConnected = false;

  private get wsUrl(): string {
    const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const base = api.replace(/\/api\/?$/, '').replace(/^http/, 'ws');
    const token = getToken();
    if (token) return `${base}/ws?token=${encodeURIComponent(token)}`;
    return `${base}/ws?userId=${encodeURIComponent(this.activeUserId || 'guest')}`;
  }

  connect(userId: string) {
    if (typeof window === 'undefined') return;
    this.activeUserId = userId;
    if (this.socket && this.socket.readyState === WebSocket.OPEN) return;

    try {
      this.socket = new WebSocket(this.wsUrl);
      this.socket.onopen = () => {
        this.isConnected = true;
        this.emit('ws:status', { connected: true });
      };
      this.socket.onmessage = (ev) => {
        try {
          const data = JSON.parse(String(ev.data)) as {
            type: string;
            payload?: Record<string, unknown>;
          };
          this.emit(data.type, data.payload || {});
        } catch {
          // ignore invalid frame
        }
      };
      this.socket.onclose = () => {
        this.isConnected = false;
        this.emit('ws:status', { connected: false });
        if (this.activeUserId) {
          this.reconnectTimer = setTimeout(() => this.connect(this.activeUserId!), 4000);
        }
      };
      this.socket.onerror = () => {
        this.socket?.close();
      };
    } catch {
      this.isConnected = false;
    }
  }

  disconnect() {
    this.activeUserId = null;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.socket?.close();
    this.socket = null;
    this.isConnected = false;
  }

  sendChat(receiverId: string, content: string): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return false;
    this.socket.send(
      JSON.stringify({ type: 'chat:send', payload: { receiverId, content } }),
    );
    return true;
  }

  sendTyping(receiverId: string, isTyping: boolean) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return;
    this.socket.send(
      JSON.stringify({ type: 'chat:typing', payload: { receiverId, isTyping } }),
    );
  }

  subscribe(fn: WsEventHandler) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(type: string, payload: Record<string, unknown>) {
    for (const fn of this.listeners) fn(type, payload);
  }
}

export const realtimeWs = new RealtimeClient();
