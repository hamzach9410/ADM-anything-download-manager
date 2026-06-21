'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Download,
  Laptop,
  ArrowRight,
  Terminal,
  Cpu,
  Database,
  Zap,
  Activity,
  CheckCircle2,
  Network,
  Info,
  Shield,
  FileText
} from 'lucide-react';

const Chrome = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" />
    <line x1="21.17" y1="8" x2="12" y2="8" />
    <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
    <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
  </svg>
);

interface ArchNode {
  id: string;
  name: string;
  category: 'client' | 'backend' | 'storage';
  description: string;
  tech: string;
  details: string;
}

export default function DownloadCenterPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedNode, setSelectedNode] = useState<string>('gateway');

  useEffect(() => {
    setMounted(true);
  }, []);

  const architectureNodes: ArchNode[] = [
    {
      id: 'extension',
      name: 'Browser Extension',
      category: 'client',
      tech: 'Manifest V3 Interceptor',
      description: 'Intercepts web browser downloads dynamically.',
      details: 'Catches download requests, pauses default browser handlers, and tunnels URLs to the desktop client via Native Messaging.'
    },
    {
      id: 'desktop',
      name: 'Desktop Client',
      category: 'client',
      tech: 'Electron + Native Host Bridge',
      description: 'Native host wrapper executing on Windows background.',
      details: 'Registers the Native Messaging Host registry keys, listens to incoming extension payloads, and relays tasks to the API gateway.'
    },
    {
      id: 'gateway',
      name: 'API Gateway',
      category: 'backend',
      tech: 'FastAPI Microservice',
      description: 'The routing brain, validating targets and managing jobs.',
      details: 'Exposes HTTP endpoints for task dispatch, registers downloads in PostgreSQL, and pushes execution commands to Celery/Redis.'
    },
    {
      id: 'redis',
      name: 'Redis Registry',
      category: 'storage',
      tech: 'Celery Broker & Live Telemetry',
      description: 'In-memory queue broker and instant progress tracker.',
      details: 'Brokers messaging queues between the Gateway and Workers. Acts as the real-time cache for speed logs and active socket channels.'
    },
    {
      id: 'worker',
      name: 'Celery Worker Pool',
      category: 'backend',
      tech: 'Python / yt-dlp Parallel Engine',
      description: 'Heavy-lifting downloader doing parallel range requests.',
      details: 'Probes content ranges, spawns ThreadPools to run parallel range GET requests, handles media streams via yt-dlp, and streams bytes.'
    },
    {
      id: 'postgres',
      name: 'PostgreSQL DB',
      category: 'storage',
      tech: 'Relational Database',
      description: 'Persistent archival storage for all configurations.',
      details: 'Stores files archive data, scheduled calendar queue configurations, active/inactive download logs, and system settings.'
    }
  ];

  const activeNodeDetails = architectureNodes.find(node => node.id === selectedNode) || architectureNodes[2];

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#0f131d] text-white flex items-center justify-center font-mono text-xs">
        LOADING CORE DOWNLOADER PORTAL...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f131d] text-[#dfe2f1] font-sans antialiased overflow-x-hidden">
      {/* Glow effects */}
      <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="border-b border-[#1e293b]/70 bg-[#0b0f19]/80 backdrop-blur-md sticky top-0 z-50 transition-all">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#10b981]/15 p-2 rounded-sm border border-[#10b981]/30">
              <Zap className="w-5 h-5 text-[#10b981]" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-white tracking-wider font-mono">CORE DOWNLOADER</span>
              <span className="text-[9px] bg-blue-500/20 text-blue-400 font-mono font-bold px-1.5 py-0.5 rounded ml-2">V1.0.0</span>
            </div>
          </div>

          <Link
            href="/"
            className="text-xs font-mono font-bold text-[#10b981] hover:text-[#34d399] transition-colors flex items-center gap-1.5 border border-[#10b981]/30 hover:border-[#34d399] px-3.5 py-1.5 rounded-sm bg-[#10b981]/5"
          >
            Dashboard UI
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-12 text-center relative">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-slate-900 border border-[#1e293b] text-xs font-mono text-slate-400 mb-6">
          <Activity className="w-3.5 h-3.5 text-[#10b981] animate-pulse" />
          <span>PRODUCTION-READY ENTERPRISE BUNDLES</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight max-w-3xl mx-auto">
          The Event-Driven <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10b981] to-[#3b82f6]">Stream Factory</span>
        </h1>
        <p className="text-slate-400 text-xs md:text-sm max-w-xl mx-auto mt-4 font-mono leading-relaxed">
          Split files into 128 concurrent speed lanes. Capture browser requests automatically, extract streams via yt-dlp, and monitor live bandwidth using low-latency WebSockets.
        </p>

        {/* Primary Download Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto mt-12">
          {/* Desktop Setup Card */}
          <div className="bg-[#0b0f19] border border-[#1e293b] hover:border-[#10b981]/50 p-6 rounded-sm text-left flex flex-col justify-between transition-all group hover:shadow-[0_0_20px_rgba(16,185,129,0.05)]">
            <div>
              <div className="flex justify-between items-start">
                <div className="bg-[#10b981]/15 p-3 rounded text-[#10b981] group-hover:bg-[#10b981]/25 transition-colors">
                  <Laptop className="w-6 h-6" />
                </div>
                <span className="text-[9px] font-mono text-slate-500 bg-[#1e293b] px-2 py-0.5 rounded">WINDOWS CLIENT</span>
              </div>
              <h3 className="text-sm font-bold text-white mt-4 font-mono">Desktop Client Installer</h3>
              <p className="text-[10px] text-slate-400 mt-2 font-mono leading-relaxed">
                Native bridge client. Configures Windows registry keys and executes tasks locally.
              </p>
            </div>
            <div className="mt-6">
              <a
                href="/downloads/CoreDownloader-Setup-1.0.0.exe"
                className="w-full bg-[#10b981] text-slate-950 font-bold hover:bg-[#34d399] py-3 rounded-sm text-xs transition-all flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(16,185,129,0.15)]"
              >
                <Download className="w-4 h-4 stroke-[3]" />
                Download Windows Setup (.exe)
              </a>
              <span className="text-[9px] text-slate-500 font-mono block text-center mt-2">
                File size: ~73.4 MB • Version 1.0.0
              </span>
            </div>
          </div>

          {/* Extension Zip Card */}
          <div className="bg-[#0b0f19] border border-[#1e293b] hover:border-blue-500/50 p-6 rounded-sm text-left flex flex-col justify-between transition-all group hover:shadow-[0_0_20px_rgba(59,130,246,0.05)]">
            <div>
              <div className="flex justify-between items-start">
                <div className="bg-blue-500/15 p-3 rounded text-blue-400 group-hover:bg-blue-500/25 transition-colors">
                  <Chrome className="w-6 h-6" />
                </div>
                <span className="text-[9px] font-mono text-slate-500 bg-[#1e293b] px-2 py-0.5 rounded">CHROME / EDGE</span>
              </div>
              <h3 className="text-sm font-bold text-white mt-4 font-mono">Browser Extension</h3>
              <p className="text-[10px] text-slate-400 mt-2 font-mono leading-relaxed">
                Manifest V3 interceptor. Dynamically hooks into browser downloads and tunnels them to the client.
              </p>
            </div>
            <div className="mt-6">
              <a
                href="/downloads/core-downloader-extension.zip"
                className="w-full bg-blue-600 text-white font-bold hover:bg-blue-500 py-3 rounded-sm text-xs transition-all flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(59,130,246,0.15)] border border-blue-500/20"
              >
                <Download className="w-4 h-4 stroke-[3]" />
                Download Browser Extension (.zip)
              </a>
              <span className="text-[9px] text-slate-500 font-mono block text-center mt-2">
                File size: ~12.5 KB • Unpacked Manifest V3
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Guide Section */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-[#1e293b]/70">
        <h2 className="text-xs font-bold text-white font-mono uppercase tracking-wider mb-8 text-center flex items-center justify-center gap-2">
          <Terminal className="w-4 h-4 text-[#10b981]" />
          Setup & Deployment Guide
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Automated Key Configuration */}
          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-6 rounded-sm space-y-4">
            <h3 className="text-xs font-bold text-white font-mono flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#10b981]/15 text-[#10b981] flex items-center justify-center text-[10px] font-bold">1</span>
              Native Messaging Registry Setup
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
              The desktop installer automatically registers the Native Host so Chrome/Edge can securely establish communication channels with it.
            </p>
            <div className="bg-[#070b13] p-3 rounded-sm border border-[#1e293b] font-mono text-[9px] text-emerald-400 overflow-x-auto whitespace-pre">
{`# Registry Key set by Installer:
HKCU\\Software\\Google\\Chrome\\NativeMessagingHosts\\
  ↳ com.core.downloader.interceptor
    ↳ (Default) = "C:\\path\\to\\manifest.json"`}
            </div>
          </div>

          {/* Extension Loading */}
          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-6 rounded-sm space-y-4">
            <h3 className="text-xs font-bold text-white font-mono flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center text-[10px] font-bold">2</span>
              Extension Developer Installation
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
              Since the extension is distributed as a custom package for native intercept speed:
            </p>
            <ul className="text-[9.5px] text-slate-400 font-mono space-y-2 list-disc pl-4 leading-relaxed">
              <li>Extract the downloaded <code className="text-blue-400">core-downloader-extension.zip</code>.</li>
              <li>Go to <code className="text-slate-300">chrome://extensions/</code> in your browser.</li>
              <li>Enable <strong>Developer Mode</strong> at the top right toggle.</li>
              <li>Click <strong>Load unpacked</strong> and choose the extracted folder.</li>
            </ul>
          </div>

          {/* Verification */}
          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-6 rounded-sm space-y-4">
            <h3 className="text-xs font-bold text-white font-mono flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center text-[10px] font-bold">3</span>
              Verify Connection Bridge
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
              Launch the desktop app, and trigger any file download in the browser.
            </p>
            <div className="bg-[#070b13] p-3 rounded-sm border border-[#1e293b] flex flex-col gap-2.5 font-mono text-[9px]">
              <div className="flex justify-between border-b border-[#1e293b] pb-1.5">
                <span className="text-slate-500">EXTENSION CHANNEL:</span>
                <span className="text-[#10b981] font-bold">CONNECTED</span>
              </div>
              <div className="flex justify-between border-b border-[#1e293b] pb-1.5">
                <span className="text-slate-500">DESKTOP API TUNNEL:</span>
                <span className="text-[#10b981] font-bold">ACTIVE (Port 8000)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">TELEMETRY SOCKET:</span>
                <span className="text-[#10b981] font-bold">LISTENING</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive System Architecture Deck */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-[#1e293b]/70">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-xs font-bold text-white font-mono uppercase tracking-wider flex items-center justify-center gap-2 mb-3">
            <Database className="w-4 h-4 text-[#10b981]" />
            Core Architecture Deck
          </h2>
          <p className="text-[10px] text-slate-500 font-mono leading-relaxed">
            Click on any module below to inspect its core tech stack, communication protocol, and operational telemetry role.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Interactive Topology Graph */}
          <div className="lg:col-span-2 bg-[#070b13] border border-[#1e293b] p-6 rounded-sm flex flex-col justify-center min-h-[350px] relative">
            
            {/* Visual Nodes Grid */}
            <div className="grid grid-cols-3 gap-y-12 gap-x-6 relative z-10 text-center font-mono">
              {/* Clients Layer */}
              <div className="col-span-3 text-[9px] text-slate-500 font-bold border-b border-[#1e293b]/50 pb-1.5 mb-2 text-left uppercase tracking-wider">
                Client Layer (Native Interception)
              </div>
              
              <button
                onClick={() => setSelectedNode('extension')}
                className={`p-4 border rounded-sm transition-all flex flex-col items-center gap-2 group outline-none ${
                  selectedNode === 'extension'
                    ? 'bg-[#10b981]/10 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.15)] text-white'
                    : 'bg-[#0b0f19]/60 border-[#1e293b] hover:border-slate-700 text-slate-400'
                }`}
              >
                <Chrome className="w-5 h-5 text-blue-400" />
                <span className="text-[10px] font-bold">Extension</span>
                <span className="text-[8px] opacity-60">MV3 Interceptor</span>
              </button>

              <div className="flex items-center justify-center text-slate-600 text-xs">
                <ArrowRight className="w-4 h-4 animate-pulse text-[#10b981]" />
              </div>

              <button
                onClick={() => setSelectedNode('desktop')}
                className={`p-4 border rounded-sm transition-all flex flex-col items-center gap-2 group outline-none ${
                  selectedNode === 'desktop'
                    ? 'bg-[#10b981]/10 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.15)] text-white'
                    : 'bg-[#0b0f19]/60 border-[#1e293b] hover:border-slate-700 text-slate-400'
                }`}
              >
                <Laptop className="w-5 h-5 text-[#10b981]" />
                <span className="text-[10px] font-bold">Desktop App</span>
                <span className="text-[8px] opacity-60">Electron Host</span>
              </button>

              {/* Backend Layer */}
              <div className="col-span-3 text-[9px] text-slate-500 font-bold border-b border-[#1e293b]/50 pb-1.5 mt-4 mb-2 text-left uppercase tracking-wider">
                Services Layer (Event Routing & Streaming)
              </div>

              <button
                onClick={() => setSelectedNode('gateway')}
                className={`p-4 border rounded-sm transition-all flex flex-col items-center gap-2 group outline-none ${
                  selectedNode === 'gateway'
                    ? 'bg-[#10b981]/10 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.15)] text-white'
                    : 'bg-[#0b0f19]/60 border-[#1e293b] hover:border-slate-700 text-slate-400'
                }`}
              >
                <Network className="w-5 h-5 text-[#10b981]" />
                <span className="text-[10px] font-bold">API Gateway</span>
                <span className="text-[8px] opacity-60">FastAPI</span>
              </button>

              <div className="flex flex-col items-center justify-center text-slate-600 text-xs">
                <span className="text-[8px] mb-1 font-bold text-blue-400">Broker</span>
                <ArrowRight className="w-4 h-4 text-blue-400" />
              </div>

              <button
                onClick={() => setSelectedNode('worker')}
                className={`p-4 border rounded-sm transition-all flex flex-col items-center gap-2 group outline-none ${
                  selectedNode === 'worker'
                    ? 'bg-[#10b981]/10 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.15)] text-white'
                    : 'bg-[#0b0f19]/60 border-[#1e293b] hover:border-slate-700 text-slate-400'
                }`}
              >
                <Cpu className="w-5 h-5 text-amber-500" />
                <span className="text-[10px] font-bold">Celery Worker</span>
                <span className="text-[8px] opacity-60">ThreadPool Range</span>
              </button>

              {/* Storage Layer */}
              <div className="col-span-3 text-[9px] text-slate-500 font-bold border-b border-[#1e293b]/50 pb-1.5 mt-4 mb-2 text-left uppercase tracking-wider">
                Caching & Persistence Layer
              </div>

              <button
                onClick={() => setSelectedNode('postgres')}
                className={`p-4 border rounded-sm transition-all flex flex-col items-center gap-2 group outline-none ${
                  selectedNode === 'postgres'
                    ? 'bg-[#10b981]/10 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.15)] text-white'
                    : 'bg-[#0b0f19]/60 border-[#1e293b] hover:border-slate-700 text-slate-400'
                }`}
              >
                <Database className="w-5 h-5 text-[#3b82f6]" />
                <span className="text-[10px] font-bold">PostgreSQL</span>
                <span className="text-[8px] opacity-60">Job Metadata</span>
              </button>

              <div className="flex items-center justify-center text-slate-600 text-xs">
                <span className="text-slate-700 text-[10px] font-bold">⚡</span>
              </div>

              <button
                onClick={() => setSelectedNode('redis')}
                className={`p-4 border rounded-sm transition-all flex flex-col items-center gap-2 group outline-none ${
                  selectedNode === 'redis'
                    ? 'bg-[#10b981]/10 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.15)] text-white'
                    : 'bg-[#0b0f19]/60 border-[#1e293b] hover:border-slate-700 text-slate-400'
                }`}
              >
                <Zap className="w-5 h-5 text-amber-400 animate-pulse" />
                <span className="text-[10px] font-bold">Redis Cache</span>
                <span className="text-[8px] opacity-60">Telemetry State</span>
              </button>
            </div>
          </div>

          {/* Node Inspector Side Details */}
          <div className="bg-[#0b0f19] border border-[#1e293b] p-6 rounded-sm flex flex-col justify-between font-mono">
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-[#1e293b] pb-3">
                <span className="text-[9px] text-[#10b981] font-bold uppercase tracking-wider">MODULE INSPECTOR</span>
                <span className="text-[9px] text-slate-500 font-bold bg-[#1e293b] px-2 py-0.5 rounded">
                  {activeNodeDetails.category.toUpperCase()}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">{activeNodeDetails.name}</h3>
                <p className="text-[9px] text-blue-400 font-bold">{activeNodeDetails.tech}</p>
              </div>

              <div className="space-y-2 pt-2">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Functional Role</span>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  {activeNodeDetails.description}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Data Routing Details</span>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  {activeNodeDetails.details}
                </p>
              </div>
            </div>

            <div className="border-t border-[#1e293b] pt-4 mt-6 flex justify-between items-center text-[10px]">
              <span className="text-slate-500">NODE STATUS:</span>
              <span className="text-[#10b981] font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-ping" />
                ONLINE (HEALTH_OK)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Bento Grid Features */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-[#1e293b]/70">
        <h2 className="text-xs font-bold text-white font-mono uppercase tracking-wider mb-8 text-center flex items-center justify-center gap-2">
          <Info className="w-4 h-4 text-[#10b981]" />
          Key Features & Specs
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm flex flex-col justify-between h-[180px] hover:border-slate-800 transition-colors">
            <Zap className="w-5 h-5 text-[#10b981]" />
            <div className="mt-4 space-y-1">
              <h4 className="text-xs font-bold text-white font-mono">128 Speed Lanes</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                Splits binary files dynamically. Spawns threads to consume range headers concurrently, bypassing target speed capping limits.
              </p>
            </div>
          </div>

          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm flex flex-col justify-between h-[180px] hover:border-slate-800 transition-colors">
            <Cpu className="w-5 h-5 text-blue-400" />
            <div className="mt-4 space-y-1">
              <h4 className="text-xs font-bold text-white font-mono">Universal Downloader</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                Seamlessly handles raw binary endpoints, adaptive HLS/M3U8 streams, and features built-in yt-dlp media query extraction pipelines.
              </p>
            </div>
          </div>

          <div className="bg-[#0b0f19]/40 border border-[#1e293b] p-5 rounded-sm flex flex-col justify-between h-[180px] hover:border-slate-800 transition-colors">
            <Shield className="w-5 h-5 text-amber-500" />
            <div className="mt-4 space-y-1">
              <h4 className="text-xs font-bold text-white font-mono">Registry Secure Handshake</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                Maintains a sandboxed connection pathway between web browser tabs and your native system environment with local verification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1e293b]/70 bg-[#070b13] py-12 text-center text-slate-500 font-mono text-[10px]">
        <div className="max-w-6xl mx-auto px-6 space-y-4">
          <div className="flex items-center justify-center gap-2">
            <Zap className="w-3.5 h-3.5 text-[#10b981]" />
            <span className="font-extrabold text-white">CORE DOWNLOADER DEPLOYMENT CENTER</span>
          </div>
          <p className="max-w-md mx-auto leading-relaxed">
            Enterprise-grade concurrent range request downloader. Distributed under Apache-2.0. Clean code verified.
          </p>
          <div className="pt-2 flex justify-center gap-4 text-slate-600">
            <span>© 2026 Core Downloader Inc.</span>
            <span>•</span>
            <Link href="/" className="hover:text-white transition-colors">Control Center Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
