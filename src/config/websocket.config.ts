// src/config/websocket.config.ts - WebSocket কনফিগারেশন
import { ConfigService } from '@nestjs/config';
import { ServerOptions } from 'socket.io';

export const getWebSocketConfig = (configService: ConfigService): Partial<ServerOptions> => ({
  cors: {
    origin: configService.get('CORS_ORIGIN') || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000,
});