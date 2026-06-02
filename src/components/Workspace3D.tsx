import React, { useState, useEffect, useRef } from 'react';
import { PatientCase, AnnotatedPoint, WorkspaceState } from '../types';
import { getLeadWaveformY } from '../data';

interface Workspace3DProps {
  patient: PatientCase | undefined;
  onExit: () => void;
  onGoToReport: () => void;
}

export default function Workspace3D({ patient, onExit, onGoToReport }: Workspace3DProps) {
  if (!patient) {
    return (
      <div className="flex-1 flex items-center justify-center text-on-surface-variant p-6 select-none">
        <p className="text-sm italic">未选择有效的患者病例。请先从病例列表中进入某个工作区。</p>
      </div>
    );
  }

  // Active sub-navigation tabs inside sidebar
  const [activeTab, setActiveTab] = useState<'tools' | 'history' | 'logs' | 'settings'>('tools');

  // Unified workspace state
  const [state, setState] = useState<WorkspaceState>({
    isSessionActive: true,
    playedTimeS: 862.45, // equivalent to 14:22.450
    playSpeed: 1,
    curveA: 45,
    curveB: 0,
    notchFilter60: true,
    lowPass400: true,
    highPass30: false,
    activeProjection: 'RAO',
    sweepRate: '100 mm/s',
    gain: 50,
    annotatedPoints: [
      {
        id: "pt-1",
        label: "RSPV-1",
        x: 55,
        y: 40,
        activationTime: -45,
        voltage: 0.42,
        impedance: 112,
        bipolarVoltage: 1.8,
        pacingThreshold: 2.0,
        confidence: 98.5
      },
      {
        id: "pt-2",
        label: "LSPV-2",
        x: 42,
        y: 55,
        activationTime: -18,
        voltage: 0.88,
        impedance: 105,
        bipolarVoltage: 2.1,
        pacingThreshold: 1.5,
        confidence: 94.2
      }
    ]
  });

  // Selected or active clicked point
  const [selectedPointIndex, setSelectedPointIndex] = useState<number>(0);
  const activePoint = state.annotatedPoints[selectedPointIndex] || state.annotatedPoints[0];

  // Ref and state for animation loop representation
  const [tick, setTick] = useState(0);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    const updateAnimation = () => {
      if (state.isSessionActive) {
        setTick((prev) => prev + 1.2 * state.playSpeed);
        setState((prev) => ({
          ...prev,
          playedTimeS: prev.playedTimeS + 0.01
        }));
      }
      requestRef.current = requestAnimationFrame(updateAnimation);
    };

    requestRef.current = requestAnimationFrame(updateAnimation);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [state.isSessionActive, state.playSpeed]);

  // Format current playback time
  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    const ms = Math.floor((totalSeconds % 1) * 1000);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  };

  const handleProjectionChange = (proj: 'LAO' | 'RAO' | 'AP' | 'PA') => {
    setState((prev) => ({ ...prev, activeProjection: proj }));
  };

  const handleFilterToggle = (filterType: 'notch' | 'lowpass' | 'highpass') => {
    setState((prev) => {
      if (filterType === 'notch') return { ...prev, notchFilter60: !prev.notchFilter60 };
      if (filterType === 'lowpass') return { ...prev, lowPass400: !prev.lowPass400 };
      return { ...prev, highPass30: !prev.highPass30 };
    });
  };

  const handleResetSettings = () => {
    setState((prev) => ({
      ...prev,
      curveA: 45,
      curveB: 0,
      notchFilter60: true,
      lowPass400: true,
      highPass30: false,
      sweepRate: '100 mm/s',
      gain: 50
    }));
  };

  // Click on the heart canvas plot to add or reposition the target mapping catheter point of contact
  const handleHeartCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const clickY = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    // generate semi-random values simulating heart potentials on targeted point of contact
    // RSPV near 55, 40 has better voltage and activation values conforming the clinical case
    const distToTarget = Math.sqrt(Math.pow(clickX - 55, 2) + Math.pow(clickY - 40, 2));
    const isClose = distToTarget < 20;

    const activationTime = isClose 
      ? Math.round(-45 + distToTarget * 1.5)
      : Math.round(-10 - Math.random() * 20);
    const voltage = isClose
      ? Number((0.42 + (distToTarget * 0.05)).toFixed(2))
      : Number((0.15 + Math.random() * 1.5).toFixed(2));
    const confidence = isClose
      ? Number((98.5 - distToTarget * 0.4).toFixed(1))
      : Number((75.0 + Math.random() * 18).toFixed(1));
    const impedance = Math.round(98 + Math.random() * 30);
    const bipolarVoltage = Number((1.2 + Math.random() * 2).toFixed(1));
    const pacingThreshold = Number((1.5 + Math.random() * 1.5).toFixed(1));

    const newLabel = `POI-${state.annotatedPoints.length + 1}`;
    const newPoint: AnnotatedPoint = {
      id: `pt-${Date.now()}`,
      label: newLabel,
      x: clickX,
      y: clickY,
      activationTime,
      voltage,
      confidence,
      impedance,
      bipolarVoltage,
      pacingThreshold
    };

    setState(prev => ({
      ...prev,
      annotatedPoints: [...prev.annotatedPoints, newPoint]
    }));
    setSelectedPointIndex(state.annotatedPoints.length);
  };

  const handleAnnotatePoint = () => {
    // Add custom marker or trigger dialogue alert
    alert(`成功注释记录当前点 [${activePoint.label}]:\n置信度: ${activePoint.confidence}%\n激动时间: ${activePoint.activationTime}ms\n单极电压: ${activePoint.voltage}mV`);
  };

  // Generate dynamic path visualizer for Lead ECG based on current ticking frame
  const generateSvgWaveformPath = (type: 'I' | 'II' | 'V1' | 'MAP' | 'CS') => {
    let points: string[] = [];
    // scale factor of waveform heights depending on sliders
    const gainFactor = state.gain / 50;
    const height = 48; // standard panel trace height
    
    // Simulate signal filters altering waveforms
    // lowPass400 reduces ripple; highPass30 stabilizes baseline; notchFilter60 cuts interference grid
    const hasFilterFractionated = type === 'MAP' && state.lowPass400;

    for (let x = 0; x <= 800; x += 4) {
      const y = getLeadWaveformY(
        x, 
        height, 
        type, 
        state.isSessionActive, 
        tick,
        hasFilterFractionated
      );
      
      // Amplification adjustment
      const offsetFromMid = y - (height / 2);
      const adjustedY = (height / 2) + (offsetFromMid * gainFactor);

      points.push(`${x},${adjustedY.toFixed(1)}`);
    }
    return `M ${points.join(' L ')}`;
  };

  return (
    <div className="flex-1 flex overflow-hidden w-full h-full text-on-surface bg-surface-dim select-none">
      {/* SideNavBar (Global Nav matching JSON layout) */}
      <aside className="bg-surface-container text-secondary border-r border-[#1E293B] w-64 flex flex-col h-full py-6 shrink-0 z-40 select-none">
        
        {/* Header Block with Active Patient Mini Card */}
        <div className="px-6 pb-6 border-b border-outline-variant/50 mb-3 text-left">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary-container border border-outline flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary text-[24px]">person</span>
            </div>
            <div>
              <div className="text-[12px] font-bold tracking-wider text-on-surface uppercase font-mono">
                患者 ID: {patient.id}
              </div>
              <div className="text-xs text-on-surface-variant font-light mt-0.5">
                {patient.age}岁 {patient.gender} | {patient.physician}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic sub navigation within active workspace */}
        <nav className="flex-1 px-4 space-y-1.5 text-left">
          <button
            onClick={() => setActiveTab('tools')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all scale-[0.98] ${
              activeTab === 'tools'
                ? 'bg-secondary-container text-on-secondary-container font-extrabold shadow-md'
                : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined mr-3 text-[18px]">handyman</span>
            工作区工具
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === 'history'
                ? 'bg-secondary-container text-on-secondary-container font-extrabold'
                : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined mr-3 text-[18px]">history</span>
            历史记录
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === 'logs'
                ? 'bg-secondary-container text-on-secondary-container font-extrabold'
                : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined mr-3 text-[18px]">description</span>
            运行日志
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === 'settings'
                ? 'bg-secondary-container text-on-secondary-container font-extrabold'
                : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined mr-3 text-[18px]">tune</span>
            标测设置
          </button>
        </nav>

        {/* Bottom session actions and cta block */}
        <div className="px-4 mt-auto border-t border-outline-variant/60 pt-4 space-y-2 text-left">
          <button
            onClick={() => setState(prev => ({ ...prev, isSessionActive: !prev.isSessionActive }))}
            className={`w-full text-xs font-bold uppercase tracking-wider py-3 rounded flex justify-center items-center cursor-pointer transition-colors ${
              state.isSessionActive
                ? 'bg-[#E53935]/85 hover:bg-[#E53935] text-white'
                : 'bg-secondary-container hover:bg-secondary-container/90 text-on-secondary-container shadow-md'
            }`}
          >
            <span className="material-symbols-outlined mr-2 text-[18px]">
              {state.isSessionActive ? 'pause' : 'play_arrow'}
            </span>
            {state.isSessionActive ? '暂停会话' : '开始会话'}
          </button>

          <button
            onClick={onExit}
            className="w-full flex items-center px-4 py-2 bg-error-container/10 border border-error/20 rounded text-error hover:bg-error-container/35 cursor-pointer text-[11px] font-bold uppercase tracking-wider transition-colors justify-center"
          >
            <span className="material-symbols-outlined mr-2 text-[16px]">power_settings_new</span>
            断开连接 / 退出
          </button>
        </div>
      </aside>

      {/* Main interactive area grids */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top View: splitting into Left tools controller, Atrium Map center, Telemetry Right */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Inner Left Panel: Tools controller */}
          <div className="w-72 bg-background flex flex-col border-r border-[#1E293B] shrink-0 overflow-y-auto text-left">
            
            {/* Header */}
            <div className="p-4 border-b border-[#1E293B] flex items-center justify-between sticky top-0 bg-background z-10">
              <h2 className="text-xs font-bold tracking-widest text-primary uppercase">
                {activeTab === 'tools' ? '工作区工具' : activeTab === 'history' ? '历史波形' : activeTab === 'logs' ? '当前会话日志' : '极板标测参数'}
              </h2>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">tune</span>
            </div>

            <div className="p-4">
              {activeTab === 'tools' && (
                <div className="space-y-6">
                  {/* Catheter joystick inputs deflection */}
                  <section>
                    <h3 className="text-xs font-bold text-on-surface-variant/80 uppercase tracking-wide mb-4 flex items-center">
                      <span className="material-symbols-outlined text-[14px] mr-1.5 text-secondary">route</span>
                      导管偏转
                    </h3>

                    <div className="space-y-4">
                      {/* Controller Curve A */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-on-surface-variant font-mono">
                          <span>曲线 A (Catheter A)</span>
                          <span className="text-secondary">{state.curveA}°</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="90"
                          value={state.curveA}
                          onChange={(e) => setState(prev => ({ ...prev, curveA: Number(e.target.value) }))}
                          className="w-full accent-secondary h-1.5 bg-surface-container rounded-full"
                        />
                      </div>

                      {/* Controller Curve B */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-on-surface-variant font-mono">
                          <span>曲线 B (Catheter B)</span>
                          <span className="text-secondary">{state.curveB}°</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="90"
                          value={state.curveB}
                          onChange={(e) => setState(prev => ({ ...prev, curveB: Number(e.target.value) }))}
                          className="w-full accent-secondary h-1.5 bg-surface-container rounded-full"
                        />
                      </div>
                    </div>
                  </section>

                  <hr className="border-[#1E293B] my-2" />

                  {/* Signal Filtering switches */}
                  <section>
                    <h3 className="text-xs font-bold text-on-surface-variant/80 uppercase tracking-wide mb-4 flex items-center">
                      <span className="material-symbols-outlined text-[14px] mr-1.5 text-secondary">graphic_eq</span>
                      信号过滤 (Filters)
                    </h3>

                    <div className="space-y-2">
                      <div 
                        onClick={() => handleFilterToggle('notch')}
                        className="flex items-center justify-between p-2.5 rounded bg-surface-container border border-[#1E293B] hover:border-outline-variant cursor-pointer transition-all"
                      >
                        <span className="text-xs font-medium text-on-surface">陷波滤波 (60Hz Notch)</span>
                        <div className={`w-8 h-4 rounded-full relative transition-colors ${state.notchFilter60 ? 'bg-secondary' : 'bg-surface-container-highest'}`}>
                          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${state.notchFilter60 ? 'right-0.5' : 'left-0.5'}`}></div>
                        </div>
                      </div>

                      <div 
                        onClick={() => handleFilterToggle('lowpass')}
                        className="flex items-center justify-between p-2.5 rounded bg-surface-container border border-[#1E293B] hover:border-outline-variant cursor-pointer transition-all"
                      >
                        <span className="text-xs font-medium text-on-surface">低通 (400Hz LPF)</span>
                        <div className={`w-8 h-4 rounded-full relative transition-colors ${state.lowPass400 ? 'bg-secondary' : 'bg-surface-container-highest'}`}>
                          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${state.lowPass400 ? 'right-0.5' : 'left-0.5'}`}></div>
                        </div>
                      </div>

                      <div 
                        onClick={() => handleFilterToggle('highpass')}
                        className="flex items-center justify-between p-2.5 rounded bg-surface-container border border-[#1E293B] hover:border-outline-variant cursor-pointer transition-all"
                      >
                        <span className="text-xs font-medium text-on-surface">高通 (30Hz HPF)</span>
                        <div className={`w-8 h-4 rounded-full relative transition-colors ${state.highPass30 ? 'bg-secondary' : 'bg-surface-container-highest'}`}>
                          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${state.highPass30 ? 'right-0.5' : 'left-0.5'}`}></div>
                        </div>
                      </div>
                    </div>
                  </section>

                  <button
                    onClick={handleResetSettings}
                    className="w-full py-2.5 border border-outline-variant/60 rounded text-xs font-bold text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors uppercase tracking-wider mt-4"
                  >
                    恢复默认设置
                  </button>
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-3">
                  <div className="p-3 bg-surface-container border border-outline-variant/30 rounded">
                    <p className="text-xs font-bold text-secondary">RSPV 电位极板记录</p>
                    <p className="text-[10px] text-on-surface-variant/80 mt-1">更新时间：10:42 AM</p>
                  </div>
                  <div className="p-3 bg-surface-container border border-outline-variant/30 rounded">
                    <p className="text-xs font-bold text-on-surface-variant">LSPV 特征对标点</p>
                    <p className="text-[10px] text-on-surface-variant/80 mt-1">更新时间：10:25 AM</p>
                  </div>
                  <div className="p-3 bg-surface-container border border-outline-variant/30 rounded">
                    <p className="text-xs font-bold text-on-surface-variant">左房后壁特征起搏</p>
                    <p className="text-[10px] text-on-surface-variant/80 mt-1">更新时间：10:05 AM</p>
                  </div>
                </div>
              )}

              {activeTab === 'logs' && (
                <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                  {patient.logs.map((log, index) => (
                    <div key={index} className="border-l-2 border-secondary/60 pl-3 py-1 text-xs">
                      <p className="text-on-surface font-light leading-relaxed">{log}</p>
                    </div>
                  ))}
                  <div className="border-l-2 border-outline/40 pl-3 py-1 text-xs font-light text-on-surface-variant/90 italic">
                    无更多历史记录
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-4 text-xs text-on-surface-variant">
                  <div className="space-y-1">
                    <label className="font-bold uppercase tracking-wider block">标测密度限制</label>
                    <p className="text-[11px] font-light">当前自适应极板密度极限为 1240 个点，达到此限后将自动归类自相关拟合系数。</p>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold uppercase tracking-wider block">自适消融靶点阈值</label>
                    <p className="text-[11px] font-light">预测置信度触发高亮标测边界的最低比例设置为 <b>90%</b>。</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center viewport: Beautiful interactive heart model */}
          <div className="flex-1 relative bg-black border-r border-[#1E293B] flex flex-col overflow-hidden">
            {/* Viewport projection select tabs */}
            <div className="absolute top-4 left-4 z-10 flex space-x-1.5 select-none font-mono">
              {['LAO', 'RAO', 'AP', 'PA'].map((viewName) => (
                <button
                  key={viewName}
                  onClick={() => handleProjectionChange(viewName as any)}
                  className={`border font-bold text-[10px] tracking-wider px-3.5 py-1.5 rounded transition-colors uppercase ${
                    state.activeProjection === viewName
                      ? 'bg-secondary-container text-white border-secondary/50 shadow-md scale-[1.03]'
                      : 'bg-surface-container-highest/80 backdrop-blur-sm border-outline-variant/60 text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {viewName}
                </button>
              ))}
            </div>

            {/* Viewport status notifier */}
            <div className="absolute top-4 right-4 z-10 flex items-center space-x-2 bg-surface-container-highest/80 backdrop-blur-sm border border-outline-variant/60 px-3 py-1.5 rounded select-none font-mono">
              <span className={`w-2 h-2 rounded-full shadow-[0_0_8px_#ffb4ac] animate-pulse ${state.isSessionActive ? 'bg-tertiary shadow-[0_0_8px_#ffb4ac]' : 'bg-outline'}`}></span>
              <span className="text-[11px] text-on-surface font-medium uppercase font-mono">
                {state.isSessionActive ? '标测活动中' : '会话已暂停'}
              </span>
            </div>

            {/* 3D Medical Heart Area with interactive nodes */}
            <div className="flex-1 w-full h-full relative flex items-center justify-center overflow-hidden">
              {/* Radial heat gradients simulating Atrium */}
              <div 
                onClick={handleHeartCanvasClick}
                className="relative w-[400px] h-[400px] hover:opacity-95 transition-opacity mix-blend-screen cursor-crosshair"
                style={{
                  background: 'radial-gradient(circle at 40% 40%, rgba(23, 78, 166, 0.45) 0%, transparent 60%), radial-gradient(circle at 60% 60%, rgba(2, 69, 157, 0.35) 0%, transparent 50%)',
                  borderRadius: '45% 55% 65% 35% / 40% 55% 60% 50%'
                }}
              >
                {/* Simulated anatomical glowing zones of the RSPV and features */}
                <div className="absolute top-[28%] left-[45%] w-28 h-28 bg-tertiary/15 rounded-full blur-2xl animate-pulse"></div>
                <div className="absolute top-[35%] left-[50%] w-16 h-16 bg-error/30 rounded-full blur-xl"></div>

                {/* Draw placing points */}
                {state.annotatedPoints.map((pt, index) => {
                  const isActive = index === selectedPointIndex;
                  return (
                    <div
                      key={pt.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPointIndex(index);
                      }}
                      className="absolute group flex items-center justify-center cursor-pointer transition-all"
                      style={{ left: `${pt.x}%`, top: `${pt.y}%`, transform: 'translate(-50%, -50%)' }}
                    >
                      {/* Crosshair indicator */}
                      <div className={`w-5 h-5 rounded-full border-2 border-dashed flex items-center justify-center transition-all ${
                        isActive
                          ? 'border-white bg-[#E53935]/25 shadow-[0_0_12px_rgba(255,255,255,0.85)] scale-[1.2]'
                          : 'border-white/50 bg-[#002d6d]/30 hover:border-white'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-[#ffdad6]' : 'bg-primary'}`}></div>
                        
                        {/* Lines cross */}
                        {isActive && (
                          <>
                            <div className="absolute w-8 h-[1px] bg-white/50"></div>
                            <div className="absolute h-8 w-[1px] bg-white/50"></div>
                          </>
                        )}
                      </div>

                      {/* Flag text tooltip label */}
                      <div className={`absolute top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-surface-container border border-outline-variant px-1.5 py-0.5 rounded text-[10px] font-mono shadow-md pointer-events-none transition-all ${
                        isActive ? 'text-secondary font-bold opacity-100' : 'text-on-surface-variant opacity-70 group-hover:opacity-100'
                      }`}>
                        {pt.label}
                      </div>
                    </div>
                  );
                })}

                {/* Catheter Tip spline trajectory simulation inside SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
                  {activePoint && (
                    <g>
                      <path
                        d={`M 80 60 Q 150 140, ${(activePoint.x / 100) * 400} ${(activePoint.y / 100) * 400}`}
                        fill="none"
                        stroke="#afc6ff"
                        strokeDasharray="4,4"
                        strokeWidth="1.5"
                      />
                      <circle cx={`${(activePoint.x / 100) * 400}`} cy={`${(activePoint.y / 100) * 400}`} r="3" fill="#ffffff" />
                    </g>
                  )}
                </svg>
              </div>

              {/* Quick instructions HUD overlays */}
              <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-sm border border-[#1E293B] p-2 py-1.5 rounded text-[10px] text-on-surface-variant text-left tracking-wide leading-relaxed font-mono select-none pointer-events-none">
                <span className="text-secondary font-bold">小提示:</span> 点击心房图任意位置，即可<br />移动极点导管并采集该电学特征。
              </div>
            </div>

            {/* Navigation to final report button if generated */}
            {patient.status === '报告已生成' && (
              <div className="absolute bottom-4 right-4 z-10">
                <button
                  onClick={onGoToReport}
                  className="bg-[#174EA6] hover:bg-[#0f3b82] text-white px-5 py-2.5 rounded text-xs font-bold shadow-lg flex items-center gap-1.5 transition-all animate-bounce"
                >
                  <span className="material-symbols-outlined text-[16px]">description</span>
                  查看已生成的最终定位报告
                </button>
              </div>
            )}
          </div>

          {/* Right Panel: Primary telemetry metrics */}
          <div className="w-80 bg-background flex flex-col shrink-0 overflow-y-auto text-left">
            <div className="p-4 border-b border-[#1E293B] sticky top-0 bg-background z-10 flex items-center justify-between">
              <h2 className="text-xs font-bold tracking-widest text-primary uppercase">电生理感兴趣点</h2>
              <div className="px-2 py-0.5 bg-secondary-container/20 border border-secondary/50 rounded text-secondary text-[10px] font-bold tracking-wider font-mono uppercase">
                {activePoint.label} 已获取
              </div>
            </div>

            <div className="p-4 space-y-5">
              {/* Primary metric boxes details */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-surface-container p-3.5 rounded border border-outline-variant/40 flex flex-col justify-between h-24">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">激动时间</span>
                  <div className="flex items-baseline gap-1 mt-1 font-mono">
                    <span className="text-2xl font-extrabold text-error">{activePoint.activationTime}</span>
                    <span className="text-xs text-on-surface-variant font-mono">ms</span>
                  </div>
                </div>

                <div className="bg-surface-container p-3.5 rounded border border-outline-variant/40 flex flex-col justify-between h-24">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">单极电压</span>
                  <div className="flex items-baseline gap-1 mt-1 font-mono">
                    <span className="text-2xl font-extrabold text-secondary">{activePoint.voltage}</span>
                    <span className="text-xs text-on-surface-variant font-mono">mV</span>
                  </div>
                </div>

                {/* Wide confidence meter */}
                <div className="bg-surface-container p-3.5 rounded border border-outline-variant/40 col-span-2 flex items-center justify-between shadow-sm">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">置信指数</span>
                    <span className="text-sm font-bold text-primary font-mono">{activePoint.confidence}%</span>
                  </div>
                  
                  {/* Confidence progress slider bar */}
                  <div className="w-32 h-2 bg-surface-container-highest rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-secondary rounded-full shadow-[0_0_8px_rgba(175,198,255,0.6)] transition-all duration-300"
                      style={{ width: `${activePoint.confidence}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <hr className="border-[#1E293B] my-2" />

              {/* Local telemetry details list */}
              <div className="space-y-3">
                <h3 className="text-[10px] font-bold text-on-surface-variant/80 uppercase tracking-widest">局部电生理标测遥测</h3>
                
                <div className="flex justify-between items-center py-2 border-b border-[#1E293B]/60 text-xs font-mono">
                  <span className="text-on-surface-variant">极板阻抗 (Impedance)</span>
                  <span className="text-on-surface font-semibold">{activePoint.impedance} <span className="text-[10px] text-on-surface-variant font-sans">Ω</span></span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-[#1E293B]/60 text-xs font-mono">
                  <span className="text-on-surface-variant">双极电压 (Bipolar Volt)</span>
                  <span className="text-on-surface font-semibold">{activePoint.bipolarVoltage} <span className="text-[10px] text-on-surface-variant font-sans">mV</span></span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-[#1E293B]/60 text-xs font-mono">
                  <span className="text-on-surface-variant">自适应起搏阈值</span>
                  <span className="text-on-surface font-semibold">{activePoint.pacingThreshold} <span className="text-[10px] text-on-surface-variant font-sans">mA</span></span>
                </div>
              </div>

              <button
                onClick={handleAnnotatePoint}
                className="w-full py-3 bg-surface-container hover:bg-secondary-container hover:text-white border border-outline/70 text-xs font-bold text-primary hover:border-transparent transition-all uppercase tracking-wider rounded flex items-center justify-center mt-3 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] mr-2">add_location_alt</span>
                注释当前定位点 (Annotate)
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Section: ECG/EGM Waveform Viewer */}
        <div className="h-64 bg-black border-t border-[#1E293B] flex flex-col shrink-0">
          
          {/* Time & sweeplaying controls bar */}
          <div className="h-9 bg-background border-b border-[#1E293B] flex items-center px-4 justify-between shrink-0 select-none">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1.5">
                <button 
                  onClick={() => setState(prev => ({ ...prev, playedTimeS: Math.max(0, prev.playedTimeS - 10) }))}
                  className="text-on-surface-variant hover:text-white p-1 rounded hover:bg-surface-container"
                  title="退后 10 秒"
                >
                  <span className="material-symbols-outlined text-[16px]">skip_previous</span>
                </button>
                <button 
                  onClick={() => setState(prev => ({ ...prev, isSessionActive: !prev.isSessionActive }))}
                  className="text-primary hover:text-white p-1 rounded hover:bg-surface-container"
                  title={state.isSessionActive ? '暂停' : '播放'}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {state.isSessionActive ? 'pause_circle' : 'play_circle'}
                  </span>
                </button>
                <button 
                  onClick={() => setState(prev => ({ ...prev, playedTimeS: prev.playedTimeS + 10 }))}
                  className="text-on-surface-variant hover:text-white p-1 rounded hover:bg-surface-container"
                  title="前进 10 秒"
                >
                  <span className="material-symbols-outlined text-[16px]">skip_next</span>
                </button>
              </div>

              <div className="h-4 w-[1px] bg-outline-variant/60"></div>
              
              <span className="text-[10px] font-bold text-on-surface-variant font-mono uppercase tracking-wide">扫描: 100 mm/s</span>
              <span className="text-[10px] font-bold text-on-surface-variant font-mono uppercase tracking-wide">
                当前电极增益: {(state.gain / 50).toFixed(1)}x
              </span>
            </div>

            {/* Slider track line matches html accurately */}
            <div className="flex-1 max-w-xl mx-4 relative flex items-center select-none">
              <input
                type="range"
                min="0"
                max="2400" // 40 minutes slider
                value={Math.round(state.playedTimeS)}
                onChange={(e) => setState(prev => ({ ...prev, playedTimeS: Number(e.target.value) }))}
                className="w-full accent-secondary h-1 bg-surface-container-highest rounded-full cursor-ew-resize focus:outline-none"
              />
            </div>

            <span className="text-[11px] font-bold text-secondary font-mono tracking-wide">
              时间 (Playhead): {formatTime(state.playedTimeS)}
            </span>
          </div>

          {/* Waveform scrolling canvas grids */}
          <div className="flex-1 flex overflow-hidden relative select-none">
            
            {/* Leads labels sidebar panel */}
            <div className="w-16 bg-background/50 border-r border-[#1E293B]/70 flex flex-col justify-around py-1.5 shrink-0 select-none font-mono text-[10px] text-center font-bold">
              <div className="text-primary">I (体表)</div>
              <div className="text-primary">II</div>
              <div className="text-primary">V1</div>
              <div className="text-secondary uppercase">MAP 1,2</div>
              <div className="text-tertiary uppercase">CS 1,2</div>
            </div>

            {/* scrolling SVG canvas */}
            <div className="flex-1 ecg-grid relative overflow-hidden">
              {/* Playhead vertical red bar matches timeline perfectly */}
              <div className="absolute top-0 bottom-0 left-[75%] w-[1.5px] bg-[#E53935] shadow-[0_0_6px_#ffb4ac] z-20 pointer-events-none"></div>

              {/* Parametrical medical ECG tracers */}
              <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                {/* Surface Lead I in lead I position */}
                <g transform="translate(0, 0)">
                  <path d={generateSvgWaveformPath('I')} fill="none" stroke="#b9c7e4" strokeWidth="1.2" />
                </g>
                
                {/* Surface Lead II in position 2 */}
                <g transform="translate(0, 48)">
                  <path d={generateSvgWaveformPath('II')} fill="none" stroke="#b9c7e4" strokeWidth="1.2" />
                </g>

                {/* Surface Lead V1 in position 3 */}
                <g transform="translate(0, 96)">
                  <path d={generateSvgWaveformPath('V1')} fill="none" stroke="#b9c7e4" strokeWidth="1.2" />
                </g>

                {/* Intracardiac mapping catheter vector MAP 1,2 */}
                <g transform="translate(0, 144)">
                  <path d={generateSvgWaveformPath('MAP')} fill="none" stroke="#afc6ff" strokeWidth="1.5" />
                </g>

                {/* Intracardiac Coronary Sinus bipolar CS 1,2 */}
                <g transform="translate(0, 192)">
                  <path d={generateSvgWaveformPath('CS')} fill="none" stroke="#ffb4ac" strokeWidth="1.5" />
                </g>
              </svg>

              {/* Annotation labels floating overlays */}
              <div className="absolute bottom-2 left-[25%] bg-background/90 border border-outline-variant px-1 rounded text-[9px] text-on-surface-variant font-mono">
                刺激 (Pacing Spike)
              </div>
              <div className="absolute bottom-2 left-[36%] bg-secondary-container border border-secondary px-1 rounded text-[9px] text-white font-mono">
                局部激动 (Activation peak)
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
