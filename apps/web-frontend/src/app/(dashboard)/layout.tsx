import React from 'react';
import Sidebar from '../../components/Sidebar';
import WebSocketProvider from '../../components/WebSocketProvider';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WebSocketProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-[#0f131d]">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-y-auto min-w-0">
          <main className="flex-1 p-8 bg-[#0f131d]">
            {children}
          </main>
        </div>
      </div>
    </WebSocketProvider>
  );
}
