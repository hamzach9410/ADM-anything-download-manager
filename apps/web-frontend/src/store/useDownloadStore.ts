import { create } from 'zustand';

export interface DownloadItem {
  id: string;
  title: string;
  url: string;
  totalSize: number;
  downloadedBytes: number;
  progress: number;
  speed: number; // bytes per second
  status: 'downloading' | 'paused' | 'completed' | 'queued' | 'error' | 'scheduled' | 'trash';
  activeThreads: number;
  dateAdded: string;
  dateFinished?: string;
  scheduledTime?: string;
}

interface DownloadSettings {
  maxConcurrentDownloads: number;
  maxThreadsPerDownload: number;
  globalSpeedLimit: number; // KB/s, 0 for unlimited
}

interface DownloadStore {
  downloads: DownloadItem[];
  settings: DownloadSettings;
  wsConnected: boolean;
  
  // Actions
  setDownloads: (downloads: DownloadItem[]) => void;
  updateDownloadProgress: (id: string, downloadedBytes: number, speed: number) => void;
  addDownload: (url: string, filename?: string) => Promise<void>;
  pauseDownload: (id: string) => void;
  resumeDownload: (id: string) => void;
  deleteDownloadToTrash: (id: string) => void;
  restoreFromTrash: (id: string) => void;
  purgeTrash: () => void;
  scheduleDownload: (id: string, time: string) => void;
  updateSettings: (settings: Partial<DownloadSettings>) => void;
  connectWebSocket: () => () => void;
}

// Initial mock data mirroring a real state system
const initialDownloads: DownloadItem[] = [
  {
    id: "item-ubuntu",
    title: "ubuntu-24.04-desktop-amd64.iso",
    url: "https://releases.ubuntu.com/24.04/ubuntu-24.04-desktop-amd64.iso",
    totalSize: 4509715660,
    downloadedBytes: 2930515179,
    progress: 65.0,
    speed: 47395614,
    status: "downloading",
    activeThreads: 32,
    dateAdded: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: "item-movie",
    title: "Project_Archipelago_4K_HDR.mkv",
    url: "http://distribution.bbb3d.renderfarming.net/video/mp4/bbb_sunflower_1080p_60fps_normal.mp4",
    totalSize: 19864223744,
    downloadedBytes: 2383706849,
    progress: 12.0,
    speed: 0,
    status: "queued",
    activeThreads: 16,
    dateAdded: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: "item-nodejs",
    title: "node-v20.11.0-x64.msi",
    url: "https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi",
    totalSize: 31457280,
    downloadedBytes: 31457280,
    progress: 100.0,
    speed: 0,
    status: "completed",
    activeThreads: 0,
    dateAdded: new Date(Date.now() - 86400000).toISOString(),
    dateFinished: new Date(Date.now() - 86395000).toISOString()
  },
  {
    id: "item-rust",
    title: "rustup-init.exe",
    url: "https://win.rustup.rs/x86_64",
    totalSize: 7242880,
    downloadedBytes: 0,
    progress: 0,
    speed: 0,
    status: "scheduled",
    activeThreads: 0,
    dateAdded: new Date().toISOString(),
    scheduledTime: "2026-05-26T02:00:00.000Z"
  }
];

export const useDownloadStore = create<DownloadStore>((set, get) => ({
  downloads: initialDownloads,
  settings: {
    maxConcurrentDownloads: 5,
    maxThreadsPerDownload: 16,
    globalSpeedLimit: 0, // unlimited
  },
  wsConnected: false,

  setDownloads: (downloads) => set({ downloads }),

  updateDownloadProgress: (id, downloadedBytes, speed) => {
    set((state) => ({
      downloads: state.downloads.map((item) => {
        if (item.id === id) {
          const progress = Math.min(100, (downloadedBytes / item.totalSize) * 100);
          return {
            ...item,
            downloadedBytes,
            speed,
            progress,
            status: progress === 100 ? 'completed' : item.status,
            dateFinished: progress === 100 ? new Date().toISOString() : item.dateFinished
          };
        }
        return item;
      })
    }));
  },

  addDownload: async (url, filename) => {
    const title = filename || url.substring(url.lastIndexOf('/') + 1) || 'download';
    const newDownload: DownloadItem = {
      id: `item-${Math.random().toString(36).substring(2, 9)}`,
      title,
      url,
      totalSize: 0, // Will be probed by server
      downloadedBytes: 0,
      progress: 0,
      speed: 0,
      status: 'queued',
      activeThreads: get().settings.maxThreadsPerDownload,
      dateAdded: new Date().toISOString()
    };

    set((state) => ({
      downloads: [newDownload, ...state.downloads]
    }));

    try {
      await fetch('http://localhost:8000/v1/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          filename: title,
          speed_limit: get().settings.globalSpeedLimit * 1024 // to bytes/sec
        })
      });
    } catch (e) {
      console.error('Failed to trigger download API:', e);
      // Fail gracefully: set to error status if gateway communication fails completely
      set((state) => ({
        downloads: state.downloads.map(item => 
          item.id === newDownload.id ? { ...item, status: 'error' } : item
        )
      }));
    }
  },

  pauseDownload: (id) => {
    set((state) => ({
      downloads: state.downloads.map((item) => 
        item.id === id ? { ...item, status: 'paused', speed: 0 } : item
      )
    }));
  },

  resumeDownload: (id) => {
    set((state) => ({
      downloads: state.downloads.map((item) => 
        item.id === id ? { ...item, status: 'downloading' } : item
      )
    }));
  },

  deleteDownloadToTrash: (id) => {
    set((state) => ({
      downloads: state.downloads.map((item) => 
        item.id === id ? { ...item, status: 'trash', speed: 0 } : item
      )
    }));
  },

  restoreFromTrash: (id) => {
    set((state) => ({
      downloads: state.downloads.map((item) => 
        item.id === id ? { ...item, status: 'queued' } : item
      )
    }));
  },

  purgeTrash: () => {
    set((state) => ({
      downloads: state.downloads.filter((item) => item.status !== 'trash')
    }));
  },

  scheduleDownload: (id, time) => {
    set((state) => ({
      downloads: state.downloads.map((item) => 
        item.id === id ? { ...item, status: 'scheduled', scheduledTime: time, speed: 0 } : item
      )
    }));
  },

  updateSettings: (newSettings) => {
    set((state) => {
      const updated = { ...state.settings, ...newSettings };
      
      // Attempt to sync with API gateway
      fetch('http://localhost:8000/v1/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          max_concurrent_downloads: updated.maxConcurrentDownloads,
          max_threads_per_download: updated.maxThreadsPerDownload,
          global_speed_limit: updated.globalSpeedLimit
        })
      }).catch(err => console.error('Failed to sync settings with server:', err));

      return { settings: updated };
    });
  },

  connectWebSocket: () => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const fetchInitial = async () => {
      try {
        const res = await fetch('http://localhost:8000/v1/downloads');
        if (res.ok) {
          const data = await res.json();
          const formatted = data.map((task: any) => ({
            id: task.id,
            title: task.title,
            url: `https://www.youtube.com/watch?v=${task.youtube_video_id}`,
            totalSize: task.total_size_bytes || 0,
            downloadedBytes: task.downloaded_bytes || 0,
            progress: task.total_size_bytes > 0 ? (task.downloaded_bytes / task.total_size_bytes) * 100 : (task.status === 'completed' ? 100 : 0),
            speed: 0,
            status: task.status,
            activeThreads: task.status === 'downloading' ? 16 : 0,
            dateAdded: task.updated_at
          }));
          // Only overwrite if we got data back from postgres db
          if (formatted && formatted.length > 0) {
            set({ downloads: formatted });
          }
        }
      } catch (err) {
        console.error('Failed to fetch downloads history from gateway:', err);
      }
    };

    const connect = () => {
      // Load postgres histories first
      fetchInitial();

      ws = new WebSocket('ws://localhost:8000/ws');

      ws.onopen = () => {
        set({ wsConnected: true });
        console.log('[Store] WebSocket Link Connected');
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          
          // 1. Handle individual task telemetry event update
          if (payload && payload.id && payload.status) {
            set((state) => {
              const exists = state.downloads.some(d => d.id === payload.id);
              if (exists) {
                return {
                  downloads: state.downloads.map((item) => {
                    if (item.id === payload.id) {
                      return {
                        ...item,
                        status: payload.status,
                        progress: payload.progress ?? item.progress,
                        downloadedBytes: payload.downloadedBytes ?? item.downloadedBytes,
                        totalSize: payload.totalSize ?? item.totalSize,
                        speed: payload.speed ?? item.speed,
                        activeThreads: payload.activeThreads ?? item.activeThreads,
                        title: payload.title ?? item.title
                      };
                    }
                    return item;
                  })
                };
              } else {
                // If it is a new child task extracted, append it
                return {
                  downloads: [{
                    id: payload.id,
                    title: payload.title || "YouTube Stream",
                    url: payload.url || `https://www.youtube.com/watch?v=${payload.id}`,
                    totalSize: payload.totalSize || 0,
                    downloadedBytes: payload.downloadedBytes || 0,
                    progress: payload.progress || 0,
                    speed: payload.speed || 0,
                    status: payload.status,
                    activeThreads: payload.activeThreads || 0,
                    dateAdded: new Date().toISOString()
                  }, ...state.downloads]
                };
              }
            });
          }
          // 2. Fallback: handle whole queue update blocks
          else if (payload && payload.type === 'QUEUE_UPDATE') {
            const serverQueue = payload.data;
            set((state) => {
              const updatedDownloads = state.downloads.map((localItem) => {
                const matchedServerItem = serverQueue.find((s: any) => s.id === localItem.id);
                if (matchedServerItem) {
                  return {
                    ...localItem,
                    downloadedBytes: matchedServerItem.downloadedBytes,
                    progress: matchedServerItem.progress,
                    speed: matchedServerItem.speed,
                    status: matchedServerItem.status,
                    activeThreads: matchedServerItem.activeThreads,
                    totalSize: matchedServerItem.totalSize || localItem.totalSize
                  };
                }
                return localItem;
              });

              serverQueue.forEach((serverItem: any) => {
                const exists = state.downloads.some(d => d.id === serverItem.id);
                if (!exists) {
                  updatedDownloads.push({
                    id: serverItem.id,
                    title: serverItem.title,
                    url: serverItem.url || '',
                    totalSize: serverItem.totalSize,
                    downloadedBytes: serverItem.downloadedBytes,
                    progress: serverItem.progress,
                    speed: serverItem.speed,
                    status: serverItem.status,
                    activeThreads: serverItem.activeThreads,
                    dateAdded: new Date().toISOString()
                  });
                }
              });

              return { downloads: updatedDownloads };
            });
          }
        } catch (err) {
          console.error('[Store] Error parsing WebSocket message:', err);
        }
      };

      ws.onclose = () => {
        set({ wsConnected: false });
        console.log('[Store] WebSocket Link Closed. Retrying in 5s...');
        reconnectTimeout = setTimeout(connect, 5000);
      };

      ws.onerror = (err) => {
        console.error('[Store] WebSocket error:', err);
        ws?.close();
      };
    };

    connect();

    return () => {
      if (ws) {
        ws.close();
      }
      clearTimeout(reconnectTimeout);
    };
  }
}));
