
export interface ImageState {
  originalUrl: string | null;
  editedUrl: string | null;
  history: string[];
}

export interface MissionLog {
  id: string;
  type: 'system' | 'user' | 'error';
  message: string;
  timestamp: Date;
}
