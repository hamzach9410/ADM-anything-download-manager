'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDownloadStore } from '../store/useDownloadStore';
import {
  LayoutDashboard,
  Download,
  ArchiveRestore,
  Calendar,
  Trash2,
  Settings,
  HelpCircle,
  Activity,
  Cpu
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { wsConnected, downloads } = useDownloadStore();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'All Downloads', path: '/downloads', icon: Download },
    { name: 'Finished Archive', path: '/finished', icon: ArchiveRestore },
    { name: 'Scheduled Tasks', path: '/scheduled', icon: Calendar },
    { name: 'Trash Recovery', path: '/trash', icon: Trash2 },
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Help & Logs', path: '/support', icon: HelpCircle },
  ];

  // Derive metrics
  const activeCount = downloads.filter(d => d.status === 'downloading').length;
  const queuedCount = downloads.filter(d => d.status === 'queued').length;
  const totalActiveThreads = downloads
    .filter(d => d.status === 'downloading')
    .reduce((acc, curr) => acc + curr.activeThreads, 0);

  return (
    <aside className="w-64 bg-[#0b0f19] border-r border-[#1e293b] flex flex-col justify-between h-screen text-[#dfe2f1] select-none shrink-0">
      {/* Brand Header */}
      <div>
        <div className="p-6 border-b border-[#1e293b] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 bg-[#10b981] rounded-sm shadow-[0_0_8px_#10b981]"></div>
            <span className="font-extrabold text-sm tracking-wider text-[#10b981] font-mono">
              CORE.DWN
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#10b981]/10 px-2 py-0.5 rounded border border-[#10b981]/30">
            <span className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-[#10b981] animate-pulse' : 'bg-rose-500'}`}></span>
            <span className="text-[9px] font-mono text-slate-400">
              {wsConnected ? 'ONLINE' : 'CONNECTING'}
            </span>
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;
            
            // Counts badges
            let badge = null;
            if (item.path === '/' && activeCount > 0) {
              badge = activeCount;
            } else if (item.path === '/downloads' && queuedCount > 0) {
              badge = queuedCount;
            }

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-sm transition-all text-xs font-medium group ${
                  isActive
                    ? 'bg-[#10b981]/15 text-[#10b981] border-l-2 border-[#10b981]'
                    : 'text-[#94a3b8] hover:text-[#dfe2f1] hover:bg-[#1e293b]/40 border-l-2 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-[#10b981]' : 'text-[#64748b] group-hover:text-[#94a3b8]'}`} />
                  <span>{item.name}</span>
                </div>
                {badge !== null && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                    isActive 
                      ? 'bg-[#10b981]/30 text-[#10b981]' 
                      : 'bg-[#1e293b] text-slate-400'
                  }`}>
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* System Status Panel Footer */}
      <div className="p-4 border-t border-[#1e293b] bg-[#070b13] space-y-3 font-mono">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-[#10b981]" />
          <span>System Status</span>
        </div>

        <div className="space-y-1.5 text-[10px] text-slate-400">
          <div className="flex justify-between items-center py-0.5">
            <span>CONNECTION:</span>
            <span className={wsConnected ? 'text-[#10b981]' : 'text-rose-500'}>
              {wsConnected ? 'CONNECTED' : 'OFFLINE'}
            </span>
          </div>

          <div className="flex justify-between items-center py-0.5">
            <span>ACTIVE LANES:</span>
            <span className="text-[#dfe2f1] font-bold">
              {totalActiveThreads} / 128
            </span>
          </div>

          <div className="flex justify-between items-center py-0.5">
            <span>ENGINE:</span>
            <span className="text-[#3b82f6] font-bold">MULTI_THREAD</span>
          </div>
        </div>

        <div className="border-t border-[#1e293b]/50 pt-2 flex items-center gap-2">
          <Cpu className="w-3.5 h-3.5 text-[#64748b]" />
          <div className="flex flex-col">
            <span className="text-[8px] text-slate-500 leading-none">PLATFORM</span>
            <span className="text-[9px] text-[#dfe2f1] leading-tight">DESKTOP CLIENT</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
