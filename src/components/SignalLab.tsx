import React, { useState } from 'react';
import { PatientCase } from '../types';

interface SignalLabProps {
  patient: PatientCase | undefined;
  onExit: () => void;
}

export default function SignalLab({ patient, onExit }: SignalLabProps) {
  if (!patient) {
    return (
      <div className="flex-1 flex items-center justify-center text-on-surface-variant p-6 select-none font-sans">
        <p className="text-sm italic">未选择有效的患者病例。请先从病例列表中进入标测。</p>
      </div>
    );
  }

  // State controls
  const [activeTab, setActiveTab] = useState<'logs' | 'tools' | 'history' | 'settings'>('logs');
  const [sweepRate, setSweepRate] = useState<'25 mm/s' | '50 mm/s' | '100 mm/s'>('50 mm/s');
  const [gain, setGain] = useState<number>(50);
  const [activeFilter, setActiveFilter] = useState<boolean>(true);
  const [isMeasuring, setIsMeasuring] = useState<boolean>(true); // double-calipers overlay
  const [caliperT1, setCaliperT1] = useState<number>(285); // pixel X offset for Caliper T1 on CS Trace
  const [caliperT2, setCaliperT2] = useState<number>(485); // pixel X offset for Caliper T2 on CS Trace

  const deltaMs = Math.round((caliperT2 - caliperT1) * 1); // standard mathematical conversion simulating 200ms delta

  // Draggable calipers mechanism representation
  const [isDragging, setIsDragging] = useState<'none' | 't1' | 't2'>('none');

  const handleCaliperMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging === 'none') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000); // 1000 range viewbox

    if (isDragging === 't1') {
      setCaliperT1(Math.max(10, Math.min(x, caliperT2 - 10)));
    } else {
      setCaliperT2(Math.max(caliperT1 + 10, Math.min(x, 990)));
    }
  };

  const handleCaliperMouseUp = () => {
    setIsDragging('none');
  };

  const currentGainMultiplier = gain / 50;

  return (
    <div className="flex flex-1 h-[calc(100vh-4rem)] overflow-hidden select-none font-sans">
      
      {/* Sidebar identical to the ones in case workspace */}
      <aside className="bg-surface-container border-r border-outline-variant flex flex-col h-full py-6 space-y-4 w-64 shrink-0 overflow-y-auto text-left select-none">
        
        {/* Sidebar Header Patient profile details */}
        <div className="px-4 mb-4 select-none">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary-container border border-outline flex items-center justify-center overflow-hidden shrink-0">
              <span className="material-symbols-outlined text-primary text-[24px]">person</span>
            </div>
            <div>
              <h2 className="text-xs font-bold text-on-surface uppercase font-mono">患者 ID: {patient.id}</h2>
              <p className="text-[11px] text-on-surface-variant/80 mt-0.5 font-light">{patient.age}岁 {patient.gender} | {patient.physician}</p>
            </div>
          </div>
          
          <button 
            onClick={onExit}
            className="w-full bg-secondary-container text-on-secondary-container rounded py-2 px-4 text-xs font-bold hover:bg-secondary-container/90 transition-all flex justify-center items-center gap-1.5 border border-outline-variant"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span> 返回病例
          </button>
        </div>

        {/* Workspace navigation buttons */}
        <nav className="flex-grow px-2 space-y-1">
          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors rounded text-xs tracking-wider uppercase font-semibold ${
              activeTab === 'history' ? 'bg-secondary-container/20 text-secondary' : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">history</span> 历史记录
          </button>
          
          <button 
            onClick={() => setActiveTab('logs')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors rounded text-xs tracking-wider uppercase font-semibold ${
              activeTab === 'logs' ? 'bg-[#02459d]/55 text-white font-bold scale-[0.98]' : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">description</span> 运行日志
          </button>
          
          <button 
            onClick={() => setActiveTab('tools')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors rounded text-xs tracking-wider uppercase font-semibold ${
              activeTab === 'tools' ? 'bg-[#02459d]/55 text-white' : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">handyman</span> 信号工具
          </button>
          
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors rounded text-xs tracking-wider uppercase font-semibold ${
              activeTab === 'settings' ? 'bg-[#02459d]/55 text-white' : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">settings</span> 系统设置
          </button>
        </nav>

        {/* Sidebar footer actions lists */}
        <div className="px-2 mt-auto pt-4 border-t border-outline-variant space-y-1">
          <button className="w-full flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface rounded text-xs font-semibold uppercase">
            <span className="material-symbols-outlined text-[18px]">help</span> 支持与指南
          </button>
          <button 
            onClick={onExit}
            className="w-full flex items-center gap-3 px-3 py-2 text-error hover:bg-error-container/20 hover:text-white rounded text-xs font-bold uppercase transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">power_settings_new</span> 断开连接
          </button>
        </div>
      </aside>

      {/* Main Signal Viewports Container */}
      <main className="flex-1 bg-surface-dim overflow-y-auto p-4 flex flex-col gap-4 text-left">
        
        {/* Top View toolbar matches screenshots perfectly */}
        <div className="bg-surface-container border border-outline-variant rounded-lg p-2.5 flex flex-col sm:flex-row justify-between items-center shrink-0 shadow-md gap-3 select-none">
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button 
              onClick={() => setActiveFilter(!activeFilter)}
              className={`px-3 py-1.5 rounded border text-xs font-semibold hover:bg-surface-container-highest transition-colors flex items-center gap-1.5 ${
                activeFilter 
                  ? 'bg-secondary-container text-[#99b7ff] border-secondary' 
                  : 'bg-primary-container text-on-primary-container border-outline-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">tune</span>
              滤波器 (Filters)
            </button>
            
            <div className="h-5 w-px bg-outline-variant/80 mx-1"></div>
            
            <button 
              onClick={() => setIsMeasuring(!isMeasuring)}
              className={`p-1.5 rounded hover:bg-surface-container-highest transition-all ${isMeasuring ? 'bg-secondary-container text-white' : 'text-on-surface-variant'}`}
              title="双极电子测规测量"
            >
              <span className="material-symbols-outlined text-[18px]">straighten</span>
            </button>

            <button 
              onClick={() => alert(`已在当前信号高频拐点标记峰位 (Peak spike saved)`)}
              className="text-on-surface-variant hover:text-on-surface p-1.5 rounded hover:bg-surface-container-highest transition-colors" 
              title="标记高频波峰"
            >
              <span className="material-symbols-outlined text-[18px]">push_pin</span>
            </button>
          </div>

          {/* Sweeping speed option & range gain sliders */}
          <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-on-surface-variant">扫描速度 (Sweep):</span>
              <select 
                value={sweepRate}
                onChange={(e) => setSweepRate(e.target.value as any)}
                className="bg-surface border border-outline-variant rounded text-xs font-semibold text-on-surface py-1 px-2 focus:border-secondary focus:ring-0 outline-none"
              >
                <option value="25 mm/s">25 mm/s</option>
                <option value="50 mm/s">50 mm/s</option>
                <option value="100 mm/s">100 mm/s</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2 font-mono">
              <span className="text-xs font-bold text-on-surface-variant">信号增益:</span>
              <input 
                type="range" 
                min="10" 
                max="100" 
                value={gain}
                onChange={(e) => setGain(Number(e.target.value))}
                className="w-24 h-1 bg-outline-variant accent-secondary rounded-full cursor-ew-resize outline-none"
              />
            </div>
          </div>
        </div>

        {/* Waveform Viewports Grid Section */}
        <div className="flex-1 grid grid-rows-3 gap-4 min-h-[580px] shadow-lg">
          {/* Track 1: Lead II (Surface ECG) */}
          <div className="bg-surface-container border border-outline-variant/60 rounded-lg flex flex-col overflow-hidden relative shadow-sm">
            <div className="px-3 py-1.5 border-b border-outline-variant bg-surface-container-high flex justify-between items-center select-none shrink-0 font-sans">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_6px_#b9c7e4]"></div>
                <span className="text-xs font-bold text-on-surface">II 导联 (体表 ECG)</span>
              </div>
              <span className="text-[10px] font-bold text-on-surface-variant font-mono">0.5 - 40 Hz</span>
            </div>
            
            <div className="flex-1 waveform-grid relative w-full h-full bg-black">
              <svg className="w-full h-full absolute inset-0" preserveAspectRatio="none" viewBox="0 0 1000 100">
                {/* Fixed visual trace matches screen faithfully */}
                <path 
                  d="M0,50 L20,50 L30,45 L40,55 L50,50 L80,50 L85,15 L95,85 L105,40 L110,50 L140,50 L160,40 L180,50 L200,50 M200,50 L220,50 L230,45 L240,55 L250,50 L280,50 L285,15 L295,85 L305,40 L310,50 L340,50 L360,40 L380,50 L400,50 M400,50 L420,50 L430,45 L440,55 L450,50 L480,50 L485,15 L495,85 L505,40 L510,50 L540,50 L560,40 L580,50 L600,50 M600,50 L620,50 L630,45 L640,55 L650,50 L680,50 L685,15 L695,85 L705,40 L710,50 L740,50 L760,40 L780,50 L800,50 M800,50 L820,50 L830,45 L840,55 L850,50 L880,50 L885,15 L895,85 L905,40 L910,50 L940,50 L960,40 L980,50 L1000,50" 
                  fill="none" 
                  stroke="#b9c7e4" 
                  strokeWidth="1.5" 
                  style={{
                    transform: `scale(1, ${currentGainMultiplier})`, 
                    transformOrigin: 'center',
                    filter: 'drop-shadow(0 0 1px rgba(185,199,228,0.4))'
                  }}
                />
              </svg>
            </div>
          </div>

          {/* Track 2: CS 1-2 (Distal EGM) with Calipers */}
          <div className="bg-surface-container border border-outline-variant/60 rounded-lg flex flex-col overflow-hidden relative shadow-sm">
            <div className="px-3 py-1.5 border-b border-outline-variant bg-surface-container-high flex justify-between items-center select-none shrink-0 font-sans">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_6px_#afc6ff]"></div>
                <span className="text-xs font-bold text-on-surface">CS 1-2 (远端腔内)</span>
              </div>
              <span className="text-[10px] font-bold text-on-surface-variant font-mono">30 - 500 Hz</span>
            </div>
            
            {/* Draggable calipers mouse interaction boundaries */}
            <div 
              onMouseMove={handleCaliperMouseMove}
              onMouseUp={handleCaliperMouseUp}
              onMouseLeave={handleCaliperMouseUp}
              className="flex-grow waveform-grid relative w-full h-full bg-black overflow-hidden"
            >
              {/* Caliper HUD overlays when measuring state is loaded */}
              {isMeasuring && (
                <>
                  {/* Caliper T1 Line */}
                  <div 
                    onMouseDown={() => setIsDragging('t1')}
                    style={{ left: `${(caliperT1 / 1000) * 100}%` }}
                    className="absolute inset-y-0 w-1.5 group cursor-ew-resize z-20 flex justify-center items-start"
                  >
                    <div className="w-[1.5px] h-full bg-tertiary border-l border-dashed border-tertiary shadow-[0_0_4px_#ffb4ac]"></div>
                    <div className="absolute top-2 bg-surface-container-highest border border-outline-variant rounded px-1.5 py-0.5 text-[9px] font-bold text-tertiary shadow-md select-none">
                      T1
                    </div>
                  </div>

                  {/* Caliper T2 Line */}
                  <div 
                    onMouseDown={() => setIsDragging('t2')}
                    style={{ left: `${(caliperT2 / 1000) * 100}%` }}
                    className="absolute inset-y-0 w-1.5 group cursor-ew-resize z-20 flex justify-center items-start"
                  >
                    <div className="w-[1.5px] h-full bg-tertiary border-l border-dashed border-tertiary shadow-[0_0_4px_#ffb4ac]"></div>
                    <div className="absolute top-2 bg-surface-container-highest border border-outline-variant rounded px-1.5 py-0.5 text-[9px] font-bold text-tertiary shadow-md select-none">
                      T2
                    </div>
                  </div>

                  {/* Delta Ms Floating card centered in interval */}
                  <div 
                    style={{ left: `${((caliperT1 + caliperT2) / 2000) * 100}%` }}
                    className="absolute top-6 bg-surface border border-outline-variant rounded px-2.5 py-1 text-[10px] font-bold text-on-surface shadow-lg z-30 transform -translate-x-1/2 select-none"
                  >
                    Δ {deltaMs}ms
                  </div>
                </>
              )}

              {/* Distal EGM wave tracings */}
              <svg className="w-full h-full absolute inset-0" preserveAspectRatio="none" viewBox="0 0 1000 100">
                <path 
                  d="M0,50 L75,50 L80,30 L85,75 L90,15 L95,85 L100,50 L275,50 L280,30 L285,75 L290,15 L295,85 L300,50 L475,50 L480,30 L485,75 L490,15 L495,85 L500,50 L675,50 L680,30 L685,75 L690,15 L695,85 L700,50 L875,50 L880,30 L885,75 L890,15 L895,85 L900,50 L1000,50" 
                  className="signal-trace"
                  fill="none" 
                  stroke="#afc6ff" 
                  strokeWidth="1.8" 
                  style={{
                    transform: `scale(1, ${currentGainMultiplier})`, 
                    transformOrigin: 'center',
                    filter: 'drop-shadow(0 0 2px rgba(175,198,255,0.455))'
                  }}
                />

                {/* Highlight node marker matching RSPV peak position */}
                <circle 
                  cx="285" 
                  cy="75" 
                  r="3.5" 
                  fill="#ffb4ac" 
                  stroke="#ffffff"
                  strokeWidth="0.8"
                  style={{ filter: 'drop-shadow(0 0 4px #ffb4ac)' }}
                />
              </svg>
            </div>
          </div>

          {/* Track 3: MAP 1-2 (Intracardiac EGM with fractionated spikes) */}
          <div className="bg-surface-container border border-outline-variant/60 rounded-lg flex flex-col overflow-hidden relative shadow-sm">
            <div className="px-3 py-1.5 border-b border-outline-variant bg-surface-container-high flex justify-between items-center select-none shrink-0 font-sans">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_6px_#afc6ff]"></div>
                <span className="text-xs font-bold text-on-surface">MAP 1-2 (消融/标测双极)</span>
                <span className="bg-[#93000a]/35 text-[#ffdad6] border border-[#ffb4ac]/25 text-[9px] font-bold font-mono px-2 py-0.5 rounded ml-2.5 select-none leading-none tracking-wide">
                  碎裂电位 (FRACTIONATED ELECTROGRAMS)
                </span>
              </div>
              <span className="text-[10px] font-bold text-on-surface-variant font-mono">30 - 500 Hz</span>
            </div>
            
            <div className="flex-1 waveform-grid relative w-full h-full bg-black">
              <svg className="w-full h-full absolute inset-0" preserveAspectRatio="none" viewBox="0 0 1000 100">
                <path 
                  d="M0,50 L70,50 L72,35 L75,65 L78,25 L82,75 L85,40 L88,60 L90,50 L270,50 L272,35 L275,65 L278,25 L282,75 L285,40 L288,60 L290,50 L470,50 L472,35 L475,65 L478,25 L482,75 L485,40 L488,60 L490,50 L670,50 L672,35 L675,65 L678,25 L682,75 L685,40 L688,60 L690,50 L870,50 L872,35 L875,65 L878,25 L882,75 L885,40 L888,60 L890,50 L1000,50" 
                  className="signal-trace"
                  fill="none" 
                  stroke="#afc6ff" 
                  strokeWidth="1.5" 
                  style={{
                    transform: `scale(1, ${currentGainMultiplier})`, 
                    transformOrigin: 'center',
                    strokeOpacity: 0.9,
                    filter: 'drop-shadow(0 0 1px rgba(175,198,255,0.3))'
                  }}
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom Analysis Modules Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0 h-48 select-none font-sans">
          
          {/* Autocorrelation Chart matches screen layout perfectly */}
          <div className="bg-surface-container border border-outline-variant rounded-lg p-3 flex flex-col shadow-sm">
            <h3 className="text-xs font-bold text-on-surface mb-2 flex items-center justify-between border-b border-outline-variant/60 pb-1.5 uppercase font-sans">
              自相关分析 (Auto-Correlation Analysis)
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant font-normal">analytics</span>
            </h3>
            
            <div className="flex-grow flex items-end pt-2 select-none relative h-full">
              {/* Fine histogram bars representing cardiac period cycle fitting */}
              <div className="w-full h-[80%] border-t border-dashed border-outline-variant/40 relative flex items-end justify-between px-4 pb-2">
                {[20, 28, 35, 42, 58, 62, 85, 100, 75, 45, 30, 22, 12, 6].map((barHeight, idx) => {
                  const isPeak = idx === 7; // representing the 200ms periodic sequence peak matching screenshot
                  return (
                    <div 
                      key={idx} 
                      className="w-[5%] rounded-t-sm transition-all duration-300 relative group"
                      style={{ 
                        height: `${barHeight}%`, 
                        backgroundColor: isPeak ? '#afc6ff' : '#0a192f',
                        border: `1px solid ${isPeak ? '#afc6ff' : '#44474d'}`
                      }}
                    >
                      {/* Tooltip on bar hover */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-surface text-[8px] font-mono border border-outline-variant p-0.5 px-1 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity z-30 pointer-events-none whitespace-nowrap mb-1">
                        Val: {barHeight}
                      </div>
                    </div>
                  );
                })}
                
                {/* Specific periodic marker overlays */}
                <div className="absolute bottom-2.5 left-[54%] text-[10px] font-mono text-secondary font-bold">
                  典型期 (Cycle): 200ms
                </div>
              </div>
            </div>
          </div>

          {/* PSD Frequency Area graph matches screenshots perfectly */}
          <div className="bg-surface-container border border-outline-variant rounded-lg p-3 flex flex-col shadow-sm">
            <h3 className="text-xs font-bold text-on-surface mb-2 flex items-center justify-between border-b border-outline-variant/60 pb-1.5 uppercase font-sans">
              功率谱密度 (Power Spectral Density)
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant font-normal">bar_chart</span>
            </h3>

            <div className="flex-1 relative mt-2 bg-gradient-to-b from-black to-surface-container-high border border-outline-variant rounded overflow-hidden">
              <svg className="w-full h-full absolute inset-0" preserveAspectRatio="none" viewBox="0 0 100 100">
                {/* Grid lines */}
                <line x1="0" y1="25" x2="100" y2="25" stroke="#1E293B" strokeWidth="0.5" strokeDasharray="2,2" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="#1E293B" strokeWidth="0.5" strokeDasharray="2,2" />
                <line x1="0" y1="75" x2="100" y2="75" stroke="#1E293B" strokeWidth="0.5" strokeDasharray="2,2" />
                
                {/* Spectral area plot matching the PSD waveform */}
                <path 
                  d="M0,100 L0,90 C10,90 15,80 20,40 C22,20 25,10 32,32 C38,52 42,85 52,90 C70,95 82,98 100,99 L100,100 Z" 
                  fill="rgba(185, 199, 228, 0.15)" 
                  stroke="#b9c7e4" 
                  strokeWidth="1.2" 
                />

                {/* Main peak target mark indicator */}
                <circle cx="25" cy="18" r="2.5" fill="#ffb4ac" style={{ filter: 'drop-shadow(0 0 4px #ffb4ac)' }} />
              </svg>
              
              <div className="absolute bottom-1.5 left-2 text-[10px] font-bold font-mono text-secondary-fixed-dim bg-background/80 border border-outline-variant/40 px-1.5 rounded leading-none py-0.5">
                主频率 (Dominant): 5.0 Hz
              </div>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
