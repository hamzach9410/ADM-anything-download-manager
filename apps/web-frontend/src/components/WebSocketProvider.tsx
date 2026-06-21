'use client';

import { useEffect } from 'react';
import { useDownloadStore } from '../store/useDownloadStore';

export default function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const connectWebSocket = useDownloadStore((state) => state.connectWebSocket);

  useEffect(() => {
    // Start websocket connection
    const disconnect = connectWebSocket();
    return () => {
      disconnect();
    };
  }, [connectWebSocket]);

  return <>{children}</>;
}
