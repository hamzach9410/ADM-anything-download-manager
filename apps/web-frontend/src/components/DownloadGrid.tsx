'use client';

import React from 'react';
import { useDownloadStore, DownloadItem } from '../store/useDownloadStore';
import {
  Play,
  Pause,
  Trash2,
  RotateCcw,
  Sparkles,
  Server,
  Network
} from 'lucide-react';

interface DownloadGridProps {
  statusFilter?: DownloadItem['status'] | 'all' | 'active_queue';
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export default function DownloadGrid({ statusFilter = 'all' }: DownloadGridProps) {
  const { downloads, pauseDownload, resumeDownload, deleteDownloadToTrash, restoreFromTrash } = useDownloadStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const filteredDownloads = downloads.filter((item) => {
    if (statusFilter === 'all') return item.status !== 'trash';
    if (statusFilter === 'active_queue') {
      return item.status === 'downloading' || item.status === 'queued' || item.status === 'paused';
    }
    return item.status === statusFilter;
  });

  const getStatusColor = (status: DownloadItem['status']) => {
    switch (status) {
      case 'downloading':
        return 'text-[#10b981]';
      case 'paused':
        return 'text-amber-500';
      case 'queued':
        return 'text-blue-400';
      case 'completed':
        return 'text-[#10b981]';
      case 'error':
        return 'text-rose-500';
      case 'scheduled':
        return 'text-violet-400';
      case 'trash':
        return 'text-slate-500';
      default:
        return 'text-slate-400';
    }
  };

  if (filteredDownloads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-16 border border-[#1e293b] border-dashed rounded-sm bg-[#0b0f19]/30 text-center">
        <Server className="w-8 h-8 text-slate-600 mb-3" />
        <span className="text-xs font-mono text-slate-400">NO ACTIVE DOWNLOADS</span>
        <span className="text-[10px] text-slate-500 mt-1">Paste a video link or file URL above to start downloading.</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {filteredDownloads.map((item) => {
        const isDownloading = item.status === 'downloading';
        const isPaused = item.status === 'paused';
        const isTrash = item.status === 'trash';
        const isCompleted = item.status === 'completed';

        return (
          <div
            key={item.id}
            className={`bg-[#0b0f19]/60 border transition-all duration-300 p-4 rounded-sm relative overflow-hidden flex flex-col justify-between min-h-[140px] group ${
              isDownloading
                ? 'border-[#10b981]/30 bg-[#0b0f19]/80 shadow-[0_0_12px_rgba(16,185,129,0.03)]'
                : 'border-[#1e293b] hover:border-slate-800'
            }`}
          >
            {/* Thread Matrix Background Glow */}
            {isDownloading && (
              <div className="absolute right-0 top-0 w-24 h-24 bg-[#10b981]/2 blur-xl rounded-full pointer-events-none"></div>
            )}

            {/* Header: Title & Actions */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-mono font-bold tracking-wider px-1.5 py-0.5 rounded uppercase ${
                    isDownloading ? 'bg-[#10b981]/15 text-[#10b981]' : 'bg-[#1e293b] text-slate-400'
                  }`}>
                    {item.status}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">ID: {item.id}</span>
                </div>
                <h3 className="text-xs font-semibold text-[#dfe2f1] font-mono truncate max-w-xl group-hover:text-white transition-colors">
                  {item.title}
                </h3>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5">
                {!isTrash && !isCompleted && (
                  <>
                    {isDownloading ? (
                      <button
                        onClick={() => pauseDownload(item.id)}
                        className="p-1.5 rounded bg-[#1e293b] hover:bg-slate-800 text-amber-500 transition-all border border-[#1e293b]"
                        title="Pause Download"
                      >
                        <Pause className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => resumeDownload(item.id)}
                        className="p-1.5 rounded bg-[#1e293b] hover:bg-slate-800 text-[#10b981] transition-all border border-[#1e293b]"
                        title="Resume Download"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </>
                )}

                {isTrash ? (
                  <button
                    onClick={() => restoreFromTrash(item.id)}
                    className="p-1.5 rounded bg-[#1e293b] hover:bg-slate-800 text-[#10b981] transition-all border border-[#1e293b]"
                    title="Restore Download"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => deleteDownloadToTrash(item.id)}
                    className="p-1.5 rounded bg-[#1e293b]/50 hover:bg-rose-950/20 text-rose-500/80 hover:text-rose-400 transition-all border border-transparent hover:border-rose-900/30"
                    title="Move to Trash"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Progress & Speed metrics */}
            <div className="mt-4 space-y-2">
              <div className="flex items-end justify-between font-mono text-[10px]">
                <div className="flex items-center gap-3">
                  <span className="text-slate-300 font-bold">
                    {formatBytes(item.downloadedBytes)} / {item.totalSize > 0 ? formatBytes(item.totalSize) : 'Probing size...'}
                  </span>
                  {isDownloading && (
                    <span className="text-[#10b981] font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 animate-spin" style={{ animationDuration: '3s' }} />
                      {formatBytes(item.speed)}/s
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {item.activeThreads > 0 && (
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Network className="w-3 h-3" />
                      {item.activeThreads} Speed Lanes
                    </span>
                  )}
                  <span className="text-[#dfe2f1] font-extrabold">{item.progress.toFixed(1)}%</span>
                </div>
              </div>

              {/* Progress Bar container */}
              <div className="h-1.5 bg-[#171e30] rounded-full overflow-hidden w-full border border-[#1e293b]/30">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    isDownloading
                      ? 'bg-gradient-to-r from-[#10b981] to-[#34d399] shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                      : isPaused
                      ? 'bg-amber-500/70'
                      : isCompleted
                      ? 'bg-[#10b981]'
                      : 'bg-slate-600'
                  }`}
                  style={{ width: `${item.progress}%` }}
                ></div>
              </div>
            </div>

            {/* Bottom details context */}
            <div className="mt-2.5 pt-2 border-t border-[#1e293b]/30 flex items-center justify-between text-[8px] font-mono text-slate-500">
              <span>SOURCE LINK: {item.url}</span>
              <span>ADDED: {mounted ? new Date(item.dateAdded).toLocaleString() : ''}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
