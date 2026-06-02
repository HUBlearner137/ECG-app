export interface PatientCase {
  id: string;
  name: string;
  age: number;
  gender: '男' | '女';
  physician: string;
  surgeryType: string;
  status: '准备标测' | '处理信号' | '报告已生成';
  lastUpdated: string;
  activationTime: number; // in ms, e.g., -45
  unipolarVoltage: number; // in mV, e.g., 0.42
  confidenceIndex: number; // percent, e.g., 98.5
  impedance: number; // ohms, e.g., 112
  bipolarVoltage: number; // mV, e.g., 1.8
  pacingThreshold: number; // mA, e.g., 2.0
  logs: string[];
  reportNo?: string;
  reportDate?: string;
}

export interface WorkspaceState {
  isSessionActive: boolean;
  playedTimeS: number;
  playSpeed: number; // scaling factor
  curveA: number; // 0 to 90
  curveB: number; // 0 to 90
  notchFilter60: boolean;
  lowPass400: boolean;
  highPass30: boolean;
  activeProjection: 'LAO' | 'RAO' | 'AP' | 'PA';
  sweepRate: '25 mm/s' | '50 mm/s' | '100 mm/s';
  gain: number; // 0 to 100 scale (default 50)
  annotatedPoints: AnnotatedPoint[];
}

export interface AnnotatedPoint {
  id: string;
  label: string;
  x: number; // % coordinates inside canvas 3D overlay
  y: number;
  activationTime: number;
  voltage: number;
  impedance: number;
  bipolarVoltage: number;
  pacingThreshold: number;
  confidence: number;
}
