'use client';

import React, { useState } from 'react';
import { useDownloadStore } from '../../../store/useDownloadStore';
import { Settings, Save, ShieldAlert, Cpu, Network, Zap } from 'lucide-react';

export default function SettingsPage() {
  const { settings, updateSettings } = useDownloadStore();

  const [concurrent, setConcurrent] = useState(settings.maxConcurrentDownloads);
  const [threads, setThreads] = useState(settings.maxThreadsPerDownload);
  const [speed, setSpeed] = useState(settings.globalSpeedLimit);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      maxConcurrentDownloads: Number(concurrent),
      maxThreadsPerDownload: Number(threads),
      globalSpeedLimit: Number(speed),
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-8 select-none">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[#1e293b] pb-6">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#10b981]" />
            Settings
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Configure your download limits, speed caps, and connection settings.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Settings Form */}
        <form onSubmit={handleSave} className="lg:col-span-2 space-y-6 bg-[#0b0f19]/40 border border-[#1e293b] p-6 rounded-sm">
          {/* Concurrency Settings */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Network className="w-4 h-4 text-blue-400" />
              Simultaneous Downloads
            </label>
            <p className="text-[10px] text-slate-500">
              Set how many files can download at the same time.
            </p>
            <div className="flex items-center gap-4 pt-1">
              <input
                type="range"
                min="1"
                max="20"
                value={concurrent}
                onChange={(e) => setConcurrent(Number(e.target.value))}
                className="flex-1 accent-[#10b981] bg-[#070b13] border border-[#1e293b] h-1.5 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-sm font-bold text-white font-mono bg-[#070b13] border border-[#1e293b] px-3 py-1 rounded min-w-[45px] text-center">
                {concurrent}
              </span>
            </div>
          </div>

          {/* Threads Settings */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#10b981]" />
              Speed Lanes per File
            </label>
            <p className="text-[10px] text-slate-500">
              Set the number of connection lanes per file. More lanes can increase download speeds.
            </p>
            <div className="flex items-center gap-4 pt-1">
              <input
                type="range"
                min="1"
                max="64"
                value={threads}
                onChange={(e) => setThreads(Number(e.target.value))}
                className="flex-1 accent-[#10b981] bg-[#070b13] border border-[#1e293b] h-1.5 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-sm font-bold text-white font-mono bg-[#070b13] border border-[#1e293b] px-3 py-1 rounded min-w-[45px] text-center">
                {threads}
              </span>
            </div>
          </div>

          {/* Speed Limit Throttling */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Download Speed Cap
            </label>
            <p className="text-[10px] text-slate-500">
              Limit your total download speed to save internet bandwidth. Set to 0 for unlimited.
            </p>
            <div className="relative pt-1 max-w-[200px]">
              <input
                type="number"
                min="0"
                step="128"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full bg-[#070b13] border border-[#1e293b] hover:border-slate-800 focus:border-[#10b981] text-xs font-mono py-2.5 pl-4 pr-12 rounded-sm text-[#dfe2f1] outline-none transition-all focus:ring-1 focus:ring-[#10b981]/30"
              />
              <span className="text-[9px] font-mono text-slate-500 absolute right-3 top-4">
                KB/s
              </span>
            </div>
          </div>

          {/* Save Action */}
          <div className="pt-4 border-t border-[#1e293b] flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-500">
              {isSaved ? (
                <span className="text-[#10b981] font-bold">✓ Settings saved and applied!</span>
              ) : (
                'Changes are saved and applied automatically.'
              )}
            </span>

            <button
              type="submit"
              className="bg-[#10b981] text-slate-950 font-bold hover:bg-[#34d399] py-2.5 px-6 rounded-sm text-xs transition-all flex items-center gap-2 shadow-[0_4px_12px_rgba(16,185,129,0.15)]"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        </form>

        {/* Warning Panel Info Card */}
        <div className="bg-[#111119] border border-[#1e293b] p-6 rounded-sm space-y-4 font-mono">
          <h3 className="text-xs font-bold text-rose-400 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            SPEED LIMIT GUIDE
          </h3>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Setting simultaneous downloads above 10 or speed lanes above 32 might cause websites to temporarily block your connection.
          </p>
          <div className="border-t border-[#1e293b] pt-4 space-y-2">
            <span className="text-[9px] font-bold text-slate-500 block uppercase">Connection Health</span>
            <div className="text-[9px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>PROXY STATUS:</span>
                <span className="text-[#10b981]">PASSTHROUGH</span>
              </div>
              <div className="flex justify-between">
                <span>OPTIMIZATION:</span>
                <span className="text-blue-400">OPTIMIZED</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
