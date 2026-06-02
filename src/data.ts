import { PatientCase } from './types';

export const INITIAL_PATIENTS: PatientCase[] = [
  {
    id: "8829-X",
    name: "约翰·多恩",
    age: 64,
    gender: "男",
    physician: "史密斯医生",
    surgeryType: "房颤消融 (PVI)",
    status: "准备标测",
    lastUpdated: "10:42 AM",
    activationTime: -45,
    unipolarVoltage: 0.42,
    confidenceIndex: 98.5,
    impedance: 112,
    bipolarVoltage: 1.8,
    pacingThreshold: 2.0,
    reportNo: "COL-8829X-01",
    reportDate: "2023年10月24日 - 14:32 PST",
    logs: [
      "10:00 AM - 工作区初始化完成，导管连接正常",
      "10:15 AM - 开始局部精细解剖标测",
      "10:25 AM - RSPV 标测密度达到 240 点",
      "10:42 AM - 右上肺静脉处记录到高频碎裂电位，置信度达98.5%"
    ]
  },
  {
    id: "9102-Y",
    name: "理查德·罗",
    age: 52,
    gender: "男",
    physician: "琼斯医生",
    surgeryType: "室速起源搜索",
    status: "处理信号",
    lastUpdated: "11:15 AM",
    activationTime: -15,
    unipolarVoltage: 0.85,
    confidenceIndex: 92.1,
    impedance: 135,
    bipolarVoltage: 2.4,
    pacingThreshold: 1.5,
    reportNo: "COL-9102Y-02",
    reportDate: "2023年10月29日 - 09:20 AM",
    logs: [
      "11:00 AM - 导管定位在左心室流出道 (LVOT)",
      "11:10 AM - 实时触发高频双极起搏",
      "11:15 AM - 提取并对比V1导联合成形态，分析起搏相关系数中"
    ]
  },
  {
    id: "7741-Z",
    name: "简·史密斯",
    age: 71,
    gender: "女",
    physician: "史密斯医生",
    surgeryType: "室上速标测",
    status: "报告已生成",
    lastUpdated: "08:30 AM",
    activationTime: -32,
    unipolarVoltage: 1.10,
    confidenceIndex: 89.4,
    impedance: 105,
    bipolarVoltage: 3.1,
    pacingThreshold: 2.5,
    reportNo: "COL-7741Z-05",
    reportDate: "2023年10月24日 - 08:30 AM",
    logs: [
      "08:00 AM - 会话启动，设定扫描速度 50mm/s",
      "08:15 AM - 快速房室结折返性心动过速 (AVNRT) 模型分析匹配",
      "08:30 AM - 定位数据自动推送 HIS，生成PDF报告"
    ]
  },
  {
    id: "8830-A",
    name: "布鲁斯·李",
    age: 45,
    gender: "男",
    physician: "米勒医生",
    surgeryType: "房扑标测",
    status: "准备标测",
    lastUpdated: "昨天",
    activationTime: -24,
    unipolarVoltage: 0.35,
    confidenceIndex: 94.0,
    impedance: 118,
    bipolarVoltage: 1.5,
    pacingThreshold: 1.8,
    reportNo: "COL-8830A-04",
    reportDate: "2023年10月23日 - 16:45 PM",
    logs: [
      "昨日 14:00 - 右心房解剖重建开始",
      "昨日 14:30 - 三尖瓣环峡部 (CTI) 线标测完成",
      "昨日 15:00 - 病例会话保存并暂停，等待进一步消融确认"
    ]
  }
];

// Generate ECG waveforms parametrically based on a x-coordinate, phase, rate
// Return a y point centered around midY (height/2)
export function getLeadWaveformY(
  x: number,
  height: number,
  type: 'I' | 'II' | 'V1' | 'MAP' | 'CS',
  isAnimated: boolean,
  timeOffset: number = 0,
  hasFractionated: boolean = false
): number {
  const midY = height / 2;
  const cycleWidth = 220; // width of one heartbeat sequence (in pixels)
  const adjustedX = isAnimated ? (x - timeOffset * 2.5) : x;
  const cycleIndex = adjustedX % cycleWidth;
  
  let waveValue = 0; // standard flatline amplitude delta
  
  if (type === 'I') {
    // Normal sinus on Lead I
    if (cycleIndex >= 10 && cycleIndex < 25) {
      // P wave (small bump)
      waveValue = Math.sin((cycleIndex - 10) / 15 * Math.PI) * -3;
    } else if (cycleIndex >= 40 && cycleIndex < 48) {
      // Q wave (small downward peak)
      waveValue = ((cycleIndex - 40) / 8) * 4;
    } else if (cycleIndex >= 48 && cycleIndex < 55) {
      // R wave (tall upward peak)
      waveValue = -18 * Math.sin((cycleIndex - 48) / 7 * (Math.PI / 2));
    } else if (cycleIndex >= 55 && cycleIndex < 62) {
      // S wave (downward descent)
      waveValue = 8 * Math.sin((cycleIndex - 55) / 7 * (Math.PI / 2)) - 10;
    } else if (cycleIndex >= 62 && cycleIndex < 68) {
      // return to baseline
      waveValue = ((68 - cycleIndex) / 6) * -3;
    } else if (cycleIndex >= 100 && cycleIndex < 140) {
      // T wave (medium broad peak)
      waveValue = Math.sin((cycleIndex - 100) / 40 * Math.PI) * -5;
    }
  } else if (type === 'II') {
    // Lead II taller QRS Complex
    if (cycleIndex >= 10 && cycleIndex < 25) {
      // P wave
      waveValue = Math.sin((cycleIndex - 10) / 15 * Math.PI) * -4;
    } else if (cycleIndex >= 38 && cycleIndex < 45) {
      // Q wave
      waveValue = ((cycleIndex - 38) / 7) * 6;
    } else if (cycleIndex >= 45 && cycleIndex < 52) {
      // Tall R wave
      waveValue = -32 * Math.sin((cycleIndex - 45) / 7 * (Math.PI / 2));
    } else if (cycleIndex >= 52 && cycleIndex < 60) {
      // Deep S wave
      waveValue = 12 * Math.sin((cycleIndex - 52) / 8 * (Math.PI / 2)) - 20;
    } else if (cycleIndex >= 60 && cycleIndex < 66) {
      waveValue = ((66 - cycleIndex) / 6) * -8;
    } else if (cycleIndex >= 100 && cycleIndex < 140) {
      // T wave
      waveValue = Math.sin((cycleIndex - 100) / 40 * Math.PI) * -7;
    }
  } else if (type === 'V1') {
    // V1 with deep S segment and inverted or biphasic P
    if (cycleIndex >= 10 && cycleIndex < 25) {
      waveValue = Math.sin((cycleIndex - 10) / 15 * Math.PI) * 2; // inverted-ish
    } else if (cycleIndex >= 40 && cycleIndex < 45) {
      waveValue = -5 * ((cycleIndex - 40) / 5); // small upward R
    } else if (cycleIndex >= 45 && cycleIndex < 58) {
      waveValue = 28 * Math.sin((cycleIndex - 45) / 13 * (Math.PI / 2)) - 5; // Deep S
    } else if (cycleIndex >= 58 && cycleIndex < 66) {
      waveValue = ((66 - cycleIndex) / 8) * 23;
    } else if (cycleIndex >= 100 && cycleIndex < 140) {
      waveValue = Math.sin((cycleIndex - 100) / 40 * Math.PI) * 3;
    }
  } else if (type === 'MAP') {
    // High frequency mapping electrode close to ablation origin
    // Sometimes features mapping spike (fractionated electrogram) or regular high frequency potential
    if (cycleIndex >= 42 && cycleIndex < 75) {
      const idx = cycleIndex - 42;
      if (hasFractionated) {
        // Multi-peak highly split electrogram (碎裂电位)
        waveValue = Math.sin(idx * 0.9) * 16 * Math.sin(idx / 33 * Math.PI);
        // add tiny erratic high-frequency ripples
        waveValue += Math.sin(idx * 2.8) * 4;
      } else {
        // High frequency spike
        waveValue = Math.sin(idx * 0.6) * 12 * Math.sin(idx / 33 * Math.PI);
      }
    } else {
      // minor physiological noise
      waveValue = Math.sin(adjustedX * 0.1) * 0.4;
    }
  } else if (type === 'CS') {
    // Coronary Sinus waveform: delayed broad physiological spike
    if (cycleIndex >= 48 && cycleIndex < 88) {
      const idx = cycleIndex - 48;
      waveValue = Math.sin(idx * 0.4) * 18 * Math.sin(idx / 40 * Math.PI);
    } else {
      waveValue = Math.cos(adjustedX * 0.08) * 0.3;
    }
  }

  return midY + waveValue;
}
