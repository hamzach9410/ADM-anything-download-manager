'use client';

import React, { useState, useEffect } from 'react';
import { useDownloadStore } from '../../store/useDownloadStore';
import DownloadGrid, { formatBytes } from '../../components/DownloadGrid';
import {
  Plus,
  Link2,
  FileDown,
  Activity,
  Cpu,
  Zap,
  CheckCircle2
} from 'lucide-react';

export default function Dashboard() {
  const { downloads, addDownload, settings } = useDownloadStore();
  const [url, setUrl] = useState('');
  const [filename, setFilename] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Derive stats
  const activeDownloads = downloads.filter((d) => d.status === 'downloading');
  const totalSpeed = activeDownloads.reduce((acc, d) => acc + d.speed, 0);
  const completedCount = downloads.filter((d) => d.status === 'completed').length;
  const activeThreads = activeDownloads.reduce((acc, d) => acc + d.activeThreads, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsSubmitting(true);
    try {
      await addDownload(url, filename);
      setUrl('');
      setFilename('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 select-none">
      {/* Top Banner / Hero Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#1e293b] pb-6">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Track and manage your downloads in real-time.
          </p>
        </div>

        {/* Live Bandwidth Speed Badge */}
        <div className="bg-[#0b0f19] border border-[#10b981]/20 px-4 py-2 rounded-sm flex items-center gap-3">
          <Zap className="w-4 h-4 text-[#10b981] animate-pulse" />
          <div className="flex flex-col font-mono">
            <span className="text-[8px] text-slate-500">TOTAL DOWNLOAD SPEED</span>
            <span className="text-sm font-bold text-white leading-tight">
              {formatBytes(totalSpeed)}/s
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Live Graph & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Telemetry Graph Card */}
        <div className="lg:col-span-2 bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm flex flex-col justify-between h-[220px]">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[#10b981] uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                Live Download Speed
              </span>
              <p className="text-[10px] text-slate-500">Real-time network download speed visualization.</p>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-[#1e293b] px-2 py-0.5 rounded">
              SPEED: {formatBytes(totalSpeed)}/s
            </span>
          </div>

          {/* SVG Waveform Simulation */}
          <div className="h-28 w-full mt-4 relative overflow-hidden flex items-end">
            <svg viewBox="0 0 100 20" className="w-full h-full text-[#10b981]" preserveAspectRatio="none">
              <path
                d={`M 0 20 
                    Q 10 ${mounted && totalSpeed > 0 ? 8 : 18} 20 16 
                    T 40 ${mounted && totalSpeed > 0 ? 4 : 18} 
                    T 60 ${mounted && totalSpeed > 0 ? 10 : 18} 
                    T 80 ${mounted && totalSpeed > 0 ? 3 : 18} 
                    T 100 20`}
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
                className="transition-all duration-1000"
              />
              <path
                d={`M 0 20 
                    Q 10 ${mounted && totalSpeed > 0 ? 8 : 18} 20 16 
                    T 40 ${mounted && totalSpeed > 0 ? 4 : 18} 
                    T 60 ${mounted && totalSpeed > 0 ? 10 : 18} 
                    T 80 ${mounted && totalSpeed > 0 ? 3 : 18} 
                    T 100 20 L 100 20 L 0 20 Z`}
                fill="url(#emerald-gradient)"
                className="opacity-15 transition-all duration-1000"
              />
              <defs>
                <linearGradient id="emerald-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Stats Bento Box */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-4 rounded-sm flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">
              Speed Lanes Used
            </span>
            <div className="mt-4 space-y-1">
              <span className="text-xl font-bold text-white font-mono flex items-baseline gap-1">
                {activeThreads}
                <span className="text-[10px] text-slate-500 font-normal">/ 128</span>
              </span>
              <p className="text-[9px] text-slate-500 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-[#10b981]" /> Active download channels
              </p>
            </div>
          </div>

          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-4 rounded-sm flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">
              Active Downloads
            </span>
            <div className="mt-4 space-y-1">
              <span className="text-xl font-bold text-white font-mono">
                {activeDownloads.length}
              </span>
              <p className="text-[9px] text-slate-500">Currently executing</p>
            </div>
          </div>

          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-4 rounded-sm flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">
              Completed Jobs
            </span>
            <div className="mt-4 space-y-1">
              <span className="text-xl font-bold text-[#10b981] font-mono">
                {completedCount}
              </span>
              <p className="text-[9px] text-slate-500 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#10b981]" /> Archive database
              </p>
            </div>
          </div>

          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-4 rounded-sm flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">
              Lanes Limit
            </span>
            <div className="mt-4 space-y-1">
              <span className="text-xl font-bold text-blue-400 font-mono">
                {settings.maxThreadsPerDownload}
              </span>
              <p className="text-[9px] text-slate-500">Max lanes per download</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add New Download Input Area */}
      <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm">
        <h2 className="text-xs font-bold text-white font-mono uppercase tracking-wider mb-4 flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[#10b981]" />
          Add New Download
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-2">
            <input
              type="url"
              placeholder="Paste video link or file download URL here (e.g. YouTube, HTTP, HLS)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-[#070b13] border border-[#1e293b] hover:border-slate-800 focus:border-[#10b981] text-xs font-mono py-3 pl-10 pr-4 rounded-sm text-[#dfe2f1] outline-none transition-all placeholder-slate-600 focus:ring-1 focus:ring-[#10b981]/30"
              required
            />
            <Link2 className="w-4 h-4 text-slate-600 absolute left-3.5 top-3.5" />
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Custom filename (optional)"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              className="w-full bg-[#070b13] border border-[#1e293b] hover:border-slate-800 focus:border-[#10b981] text-xs font-mono py-3 pl-10 pr-4 rounded-sm text-[#dfe2f1] outline-none transition-all placeholder-slate-600 focus:ring-1 focus:ring-[#10b981]/30"
            />
            <FileDown className="w-4 h-4 text-slate-600 absolute left-3.5 top-3.5" />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="md:col-span-3 w-full bg-[#10b981] text-slate-950 font-bold hover:bg-[#34d399] py-3 rounded-sm text-xs transition-all flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(16,185,129,0.15)] disabled:opacity-50"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Start Download
          </button>
        </form>
      </div>

      {/* Active downloads list */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#10b981]" />
          Active Queue
        </h2>

        <DownloadGrid statusFilter="active_queue" />
      </div>
    </div>
  );
}
