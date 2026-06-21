'use client';

import React, { useState, useEffect, useRef } from 'react';
import { HelpCircle, Terminal, RefreshCw, Cpu, Database } from 'lucide-react';

interface LogMessage {
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
  module: string;
  message: string;
}

export default function SupportLogsPage() {
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Initialize logs on the client to avoid SSR hydration mismatches
  useEffect(() => {
    setLogs([
      { timestamp: new Date(Date.now() - 60000).toISOString(), level: 'INFO', module: 'GATEWAY', message: 'FastAPI core microservice initialized on http://127.0.0.1:8000' },
      { timestamp: new Date(Date.now() - 55000).toISOString(), level: 'SUCCESS', module: 'REDIS', message: 'Connection established with cache pool redis://redis:6379/0' },
      { timestamp: new Date(Date.now() - 50000).toISOString(), level: 'INFO', module: 'CELERY', message: 'Workers sub-processes listening on tasks queue "tasks.download_media"' },
      { timestamp: new Date(Date.now() - 45000).toISOString(), level: 'INFO', module: 'RANGE_DWN', message: 'Probing headers: content-length, accept-ranges bytes for ubuntu-24.04-desktop-amd64.iso' },
      { timestamp: new Date(Date.now() - 40000).toISOString(), level: 'INFO', module: 'THREAD_POOL', message: 'ThreadPoolExecutor spawned 32 TCP parallel lanes for range partition segments.' },
    ]);
  }, []);

  // Add random incoming logs
  useEffect(() => {
    const modules = ['GATEWAY', 'CELERY', 'RANGE_DWN', 'THREAD_POOL', 'REDIS'];
    const messages = [
      'Heartbeat check OK. Speed index within bounds.',
      'Active connection websocket pool update broadcast.',
      'TCP range chunk download completed and buffer written.',
      'Worker queue extracted download task ID: task-celery-1823',
      'Flushing chunk cache. Disk stitcher consolidation in progress...',
      'Probing content range header: Accept-Ranges verified.'
    ];
    const levels: LogMessage['level'][] = ['INFO', 'WARNING', 'SUCCESS'];

    const interval = setInterval(() => {
      const randomLog: LogMessage = {
        timestamp: new Date().toISOString(),
        level: levels[Math.floor(Math.random() * levels.length)],
        module: modules[Math.floor(Math.random() * modules.length)],
        message: messages[Math.floor(Math.random() * messages.length)]
      };
      setLogs((prev) => [...prev.slice(-49), randomLog]); // Keep last 50 logs
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll logs console
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const clearLogs = () => {
    setLogs([{
      timestamp: new Date().toISOString(),
      level: 'INFO',
      module: 'SYSTEM',
      message: 'Console diagnostic terminal flushed by user.'
    }]);
  };

  return (
    <div className="space-y-8 select-none">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[#1e293b] pb-6">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#10b981]" />
            Help & Logs
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Troubleshoot connections, read logs, and access support guides.
          </p>
        </div>
      </div>

      {/* Interactive Logs Terminal Console */}
      <div className="bg-[#070b13] border border-[#1e293b] rounded-sm flex flex-col h-[400px]">
        {/* Terminal Header */}
        <div className="bg-[#0b0f19] px-4 py-2 border-b border-[#1e293b] flex justify-between items-center text-[10px] font-mono">
          <div className="flex items-center gap-2 text-slate-400">
            <Terminal className="w-4 h-4 text-[#10b981]" />
            <span>SYSTEM_ACTIVITY_LOG</span>
          </div>
          <button
            onClick={clearLogs}
            className="text-[9px] hover:text-white text-slate-500 font-bold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            CLEAR LOGS
          </button>
        </div>

        {/* Terminal Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1.5 font-mono text-[10px] leading-relaxed scrollbar-thin">
          {logs.map((log, idx) => {
            let levelColor = 'text-slate-400';
            if (log.level === 'WARNING') levelColor = 'text-amber-500';
            if (log.level === 'ERROR') levelColor = 'text-rose-500';
            if (log.level === 'SUCCESS') levelColor = 'text-[#10b981]';

            return (
              <div key={idx} className="flex gap-2 items-start hover:bg-slate-900/40 py-0.5 px-1 rounded transition-colors">
                <span className="text-slate-600 shrink-0">[{log.timestamp.slice(11, 19)}]</span>
                <span className={`font-extrabold shrink-0 ${levelColor}`}>[{log.level}]</span>
                <span className="text-[#3b82f6] font-bold shrink-0">[{log.module}]</span>
                <span className="text-[#dfe2f1]">{log.message}</span>
              </div>
            );
          })}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* Support FAQ System */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
          Frequently Asked Questions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm space-y-2">
            <h3 className="text-xs font-bold text-white font-mono flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#10b981]" />
              How does multi-lane downloading make files download faster?
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
              Normally, files download through a single connection. Core Downloader splits files into smaller parts and downloads them all at once using multiple speed lanes, then combines them into the final file automatically.
            </p>
          </div>

          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm space-y-2">
            <h3 className="text-xs font-bold text-white font-mono flex items-center gap-2">
              <Database className="w-4 h-4 text-[#10b981]" />
              Can I run multiple download engines?
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
              Yes! In advanced environments, you can scale the download worker containers using Docker by running `docker-compose up --scale processing-engine-worker=3` to process massive downloads in parallel.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
