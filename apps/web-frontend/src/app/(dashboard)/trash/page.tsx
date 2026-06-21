'use client';

import React from 'react';
import { useDownloadStore } from '../../../store/useDownloadStore';
import DownloadGrid from '../../../components/DownloadGrid';
import { Trash2, Trash, RefreshCw } from 'lucide-react';

export default function TrashRecoveryPage() {
  const { downloads, purgeTrash } = useDownloadStore();
  const trashItems = downloads.filter((d) => d.status === 'trash');

  return (
    <div className="space-y-8 select-none">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[#1e293b] pb-6">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-rose-500" />
            Trash
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Recover deleted download tasks or clear them permanently to free up disk space.
          </p>
        </div>

        {trashItems.length > 0 && (
          <button
            onClick={purgeTrash}
            className="bg-rose-950/20 text-rose-500 hover:text-white border border-rose-900/30 hover:bg-rose-900/40 font-mono text-[10px] font-bold px-4 py-2 rounded-sm transition-all flex items-center gap-2"
          >
            <Trash className="w-3.5 h-3.5" />
            EMPTY TRASH
          </button>
        )}
      </div>

      {/* Main List */}
      <div className="space-y-4">
        {trashItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 border border-[#1e293b] border-dashed rounded-sm bg-[#0b0f19]/30 text-center font-mono">
            <RefreshCw className="w-8 h-8 text-slate-700 mb-3" />
            <span className="text-xs text-slate-400">TRASH IS EMPTY</span>
            <span className="text-[10px] text-slate-600 mt-1">Downloads you delete will appear here so you can restore them if needed.</span>
          </div>
        ) : (
          <DownloadGrid statusFilter="trash" />
        )}
      </div>
    </div>
  );
}
