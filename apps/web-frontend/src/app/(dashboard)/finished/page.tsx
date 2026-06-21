'use client';

import React, { useState } from 'react';
import { useDownloadStore } from '../../../store/useDownloadStore';
import { formatBytes } from '../../../components/DownloadGrid';
import { ArchiveRestore, HardDrive, FileCheck, ExternalLink, Search } from 'lucide-react';

export default function FinishedArchivePage() {
  const { downloads } = useDownloadStore();
  const [searchQuery, setSearchQuery] = useState('');

  const completedDownloads = downloads.filter(
    (d) => d.status === 'completed' && d.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalSize = downloads
    .filter((d) => d.status === 'completed')
    .reduce((acc, curr) => acc + curr.totalSize, 0);

  return (
    <div className="space-y-8 select-none">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[#1e293b] pb-6">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ArchiveRestore className="w-5 h-5 text-[#10b981]" />
            Finished Downloads
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            A library of all your completed downloads.
          </p>
        </div>
      </div>

      {/* Bento Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm flex items-center gap-4">
          <div className="p-3 bg-[#10b981]/15 rounded text-[#10b981]">
            <HardDrive className="w-6 h-6" />
          </div>
          <div className="font-mono">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Storage Space Used</span>
            <span className="text-xl font-bold text-white block mt-0.5">{formatBytes(totalSize)}</span>
          </div>
        </div>

        <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm flex items-center gap-4">
          <div className="p-3 bg-blue-500/15 rounded text-blue-400">
            <FileCheck className="w-6 h-6" />
          </div>
          <div className="font-mono">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Completed Files</span>
            <span className="text-xl font-bold text-white block mt-0.5">{completedDownloads.length} Files</span>
          </div>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search finished downloads by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#0b0f19]/60 border border-[#1e293b] hover:border-slate-800 focus:border-[#10b981] text-xs font-mono py-3.5 pl-11 pr-4 rounded-sm text-[#dfe2f1] outline-none transition-all placeholder-slate-600 focus:ring-1 focus:ring-[#10b981]/30"
        />
        <Search className="w-4 h-4 text-slate-600 absolute left-4 top-4" />
      </div>

      {/* Archives list */}
      <div className="space-y-3">
        {completedDownloads.length === 0 ? (
          <div className="p-16 border border-[#1e293b] border-dashed rounded-sm bg-[#0b0f19]/30 text-center font-mono text-xs text-slate-500">
            NO COMPLETED DOWNLOADS MATCH YOUR SEARCH
          </div>
        ) : (
          completedDownloads.map((item) => (
            <div
              key={item.id}
              className="bg-[#0b0f19]/40 border border-[#1e293b] hover:border-slate-800 p-4 rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all"
            >
              <div className="space-y-1 max-w-xl">
                <span className="text-[8px] font-mono font-bold text-[#10b981] bg-[#10b981]/15 px-1.5 py-0.5 rounded">
                  COMPLETED
                </span>
                <h3 className="text-xs font-semibold text-[#dfe2f1] font-mono truncate">
                  {item.title}
                </h3>
                <p className="text-[9px] font-mono text-slate-500 truncate">
                  Target: {item.url}
                </p>
              </div>

              <div className="flex items-center gap-6 font-mono text-xs">
                <div className="text-right">
                  <span className="text-slate-400 block font-bold">{formatBytes(item.totalSize)}</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">
                    Completed: {item.dateFinished ? new Date(item.dateFinished).toLocaleDateString() : 'N/A'}
                  </span>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded bg-[#1e293b] hover:bg-slate-800 text-[#10b981] transition-all border border-[#1e293b]"
                  title="Source Link"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
