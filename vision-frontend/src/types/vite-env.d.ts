/// <reference types="vite/client" />

interface Window {
  electronAPI?: {
    camera: {
      list: () => Promise<any[]>;
      getSaved: () => Promise<string | null>;
      save: (cameraId: string) => Promise<void>;
    };
    ai: {
      health: () => Promise<{ ok: boolean; device?: string }>;
      detect: (frameData: string) => Promise<any>;
    };
    app: {
      getVersion: () => Promise<string>;
      getSettings: () => Promise<any>;
      saveSettings: (settings: any) => Promise<void>;
    };
  };
}
