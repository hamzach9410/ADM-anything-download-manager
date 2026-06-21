'use client';

import React, { useState } from 'react';
import { useDownloadStore } from '../../../store/useDownloadStore';
import DownloadGrid from '../../../components/DownloadGrid';
import { Calendar, Plus, Clock } from 'lucide-react';

export default function ScheduledTasksPage() {
  const { downloads, scheduleDownload } = useDownloadStore();
  const [targetId, setTargetId] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');

  const schedulableItems = downloads.filter((d) => d.status !== 'scheduled' && d.status !== 'trash');
  const scheduledItems = downloads.filter((d) => d.status === 'scheduled');

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || !scheduleTime) return;

    scheduleDownload(targetId, new Date(scheduleTime).toISOString());
    setTargetId('');
    setScheduleTime('');
  };

  return (
    <div className="space-y-8 select-none">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[#1e293b] pb-6">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#10b981]" />
            Scheduled Downloads
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Schedule your downloads to start automatically at a later time.
          </p>
        </div>
      </div>

      {/* Scheduler controller console */}
      <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm">
        <h2 className="text-xs font-bold text-white font-mono uppercase tracking-wider mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#10b981]" />
          Schedule a New Download
        </h2>

        <form onSubmit={handleSchedule} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full bg-[#070b13] border border-[#1e293b] hover:border-slate-800 focus:border-[#10b981] text-xs font-mono py-3.5 px-4 rounded-sm text-[#dfe2f1] outline-none transition-all focus:ring-1 focus:ring-[#10b981]/30"
              required
            >
              <option value="" disabled>Select target download...</option>
              {schedulableItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} ({item.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              type="datetime-local"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
              className="w-full bg-[#070b13] border border-[#1e293b] hover:border-slate-800 focus:border-[#10b981] text-xs font-mono py-3 px-4 rounded-sm text-[#dfe2f1] outline-none transition-all focus:ring-1 focus:ring-[#10b981]/30"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#10b981] text-slate-950 font-bold hover:bg-[#34d399] py-3.5 rounded-sm text-xs transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Add to Schedule
          </button>
        </form>
      </div>

      {/* Scheduled downloads list */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
          Upcoming Scheduled Downloads ({scheduledItems.length})
        </h2>

        <DownloadGrid statusFilter="scheduled" />
      </div>
    </div>
  );
}
