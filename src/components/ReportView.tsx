import React, { useState } from 'react';
import { PatientCase } from '../types';

interface ReportViewProps {
  patient: PatientCase | undefined;
  onExit: () => void;
}

export default function ReportView({ patient, onExit }: ReportViewProps) {
  if (!patient) {
    return (
      <div className="flex-1 flex items-center justify-center text-on-surface-variant p-6 select-none font-sans">
        <p className="text-sm italic">未选择有效的患者。请先在病例列表中生成某项报告。</p>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState<'logs' | 'tools' | 'history' | 'settings'>('logs');
  const [exportingStatus, setExportingStatus] = useState<'idle' | 'printing' | 'exporting_his' | 'success'>('idle');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const [printOptions, setPrintOptions] = useState({
    includePatientInfo: true,
    includePredictedOrigin: true,
    include3DMap: true,
    includeWaveforms: true,
    includeTargetTable: true,
    includeDoctorSignature: true,
    includeLogSummary: false,
    grayscale: false,
    showWatermark: true,
    customCommentary: '此案例属于典型的右上肺静脉（RSPV）频发起源。起搏形态对比绝对匹配系数超过95%，提示该部位为极佳射频消融隔离（PVI）靶点。建议行温控双极电极放电点对点隔离。',
  });

  const handlePrintPDF = () => {
    setIsPrintModalOpen(true);
  };

  const executeSystemPrint = () => {
    setExportingStatus('printing');
    setTimeout(() => {
      window.print();
      setExportingStatus('success');
      setTimeout(() => setExportingStatus('idle'), 1500);
    }, 150);
  };

  const handleToggleAll = (enable: boolean) => {
    setPrintOptions(prev => ({
      ...prev,
      includePatientInfo: enable,
      includePredictedOrigin: enable,
      include3DMap: enable,
      includeWaveforms: enable,
      includeTargetTable: enable,
      includeDoctorSignature: enable,
      includeLogSummary: enable,
    }));
  };

  const handleExportHIS = () => {
    setExportingStatus('exporting_his');
    setTimeout(() => {
      setExportingStatus('success');
      setTimeout(() => setExportingStatus('idle'), 2500);
      alert(`报告 [ID: ${patient.reportNo || 'COL-8829X-01'}] 已成功通过HL7协议下发推送至医院信息系统 (HIS)。\n定制内容包括: \n- ${printOptions.includePatientInfo ? '【含】' : '【不含】'}患者基本信息\n- ${printOptions.includePredictedOrigin ? '【含】' : '【不含】'}预测起源点\n- ${printOptions.include3DMap ? '【含】' : '【不含】'}3D心脏标测模型\n- ${printOptions.includeWaveforms ? '【含】' : '【不含】'}形态波形记录`);
    }, 1200);
  };

  return (
    <>
      <div className="flex flex-1 h-[calc(100vh-4rem)] overflow-hidden select-none font-sans print:hidden">
      
      {/* Sidebar identical to Case / Workspace as shown in third screenshot */}
      <aside className="hidden md:flex flex-col h-full py-6 bg-surface-container border-r border-outline-variant w-64 flex-shrink-0 text-left select-none">
        <div className="px-6 pb-4 border-b border-outline-variant/60 mb-2">
          <div className="text-xs font-bold font-mono text-on-surface uppercase mb-1">患者 ID: {patient.id}</div>
          <div className="text-[11px] text-on-surface-variant font-light">{patient.age}岁 {patient.gender === '男' ? '男性' : '女性'} | 稳定</div>
          
          <button 
            onClick={onExit}
            className="mt-4 w-full bg-[#174EA6] hover:bg-[#0f3b82] text-white py-2 rounded text-xs font-bold font-mono transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
          >
            <span className="material-symbols-outlined text-sm">play_arrow</span>
            开始会话
          </button>
        </div>

        {/* Sidebar inner links */}
        <nav className="flex-1 px-4 space-y-1">
          <button
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded tracking-wider uppercase transition-colors ${
              activeTab === 'history' ? 'bg-[#02459d]/40 text-secondary' : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-lg">history</span>
            历史记录
          </button>
          
          <button
            onClick={() => setActiveTab('logs')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded tracking-wider uppercase scale-[0.98] transition-all ${
              activeTab === 'logs' ? 'bg-secondary-container text-on-secondary-container font-extrabold shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-lg">description</span>
            运行日志
          </button>
          
          <button
            onClick={() => setActiveTab('tools')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded tracking-wider uppercase transition-colors ${
              activeTab === 'tools' ? 'bg-[#02459d]/40 text-secondary' : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-lg">handyman</span>
            系统工具
          </button>
          
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded tracking-wider uppercase transition-colors ${
              activeTab === 'settings' ? 'bg-[#02459d]/40 text-secondary' : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-lg">settings</span>
            系统设置
          </button>
        </nav>

        {/* Footer info links */}
        <div className="px-4 mt-auto border-t border-outline-variant/60 pt-4 space-y-1">
          <button className="w-full flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface rounded text-xs font-semibold uppercase">
            <span className="material-symbols-outlined text-lg">help</span>
            支持指南
          </button>
          <button 
            onClick={onExit}
            className="w-full flex items-center gap-3 px-3 py-2 text-error hover:bg-surface-container-high rounded text-xs font-bold uppercase"
          >
            <span className="material-symbols-outlined text-lg">power_settings_new</span>
            断开连接
          </button>
        </div>
      </aside>

      {/* Primary diagnostic report visualizer */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-surface-dim select-none text-left">
        <div className="max-w-[1000px] mx-auto space-y-6">
          
          {/* Report General Header & Printing Actions matches screenshots perfectly */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 select-none">
            <div>
              <h1 className="text-display-lg font-display-lg text-on-surface">最终定位报告</h1>
              <p className="text-on-surface-variant font-semibold text-xs tracking-wide mt-1 uppercase font-mono">
                生成时间: {patient.reportDate || '2023年10月24日 - 14:32 PST'} | 编号: {patient.reportNo || 'COL-8829X-01'}
              </p>
            </div>
            
            <div className="flex gap-2.5">
              <button 
                onClick={handlePrintPDF}
                disabled={exportingStatus !== 'idle'}
                className="bg-surface-container border border-outline-variant hover:bg-surface-container-high text-on-surface px-4 py-2 hover:border-outline cursor-pointer rounded text-xs font-bold transition-all flex items-center gap-2 font-sans select-none"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {exportingStatus === 'printing' ? 'autofit_screen' : 'print'}
                </span>
                {exportingStatus === 'printing' ? '正在渲染PDF...' : '打印 PDF'}
              </button>
              
              <button 
                onClick={handleExportHIS}
                disabled={exportingStatus !== 'idle'}
                className="bg-[#174EA6] hover:bg-[#0f3b82] text-white px-4 py-2 cursor-pointer rounded text-xs font-bold transition-all flex items-center gap-2 font-sans select-none"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {exportingStatus === 'exporting_his' ? 'hourglass_bottom' : 'send_to_mobile'}
                </span>
                {exportingStatus === 'exporting_his' ? '传送至HIS服务器...' : '导出至 HIS'}
              </button>
            </div>
          </div>

          {/* Predicted Origin Summary Main Card matches visual design system */}
          <div className="bg-primary-container border-l-4 border-[#174EA6] rounded-md p-6 shadow-md shadow-black/10 select-none">
            <div className="flex items-start gap-4">
              <div className="bg-[#174EA6]/95 p-3 rounded-full shrink-0 shadow-lg select-none">
                <span className="material-symbols-outlined text-white text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
              </div>
              <div>
                <h2 className="text-xs font-bold text-on-primary-container mb-1 uppercase tracking-wider opacity-90">
                  首选预测起源点 (PREDICTED ORIGIN ATRIUM SITE)
                </h2>
                <div className="text-2xl font-extrabold text-on-surface mb-2 tracking-wide font-sans">
                  右上肺静脉 (RSPV - Right Superior Pulmonary Vein)
                </div>
                <p className="text-sm leading-relaxed text-on-surface-variant font-light max-w-3xl">
                  利用 12 导联心电图形态与标准健康数据库深度对比模型，具有最高置信度匹配（{patient.confidenceIndex}%）。当前部位的起搏标测相关系数绝对大，为最佳消融微电极消融靶点。
                </p>
                
                <div className="mt-4 flex gap-2">
                  <span className="bg-[#174EA6]/25 text-[#afc6ff] px-2.5 py-1 rounded text-xs font-bold border border-[#174EA6]/45 font-mono">
                    置信度 (Confidence): {patient.confidenceIndex}%
                  </span>
                  <span className="bg-emerald-950/40 text-emerald-400 px-2.5 py-1 rounded text-xs font-bold border border-emerald-800/40 font-sans">
                    典型生理心律稳定
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Double Illustration Compare grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 select-none">
            
            {/* Left Box: 3D Anatomical Atrium Mapping */}
            <div className="bg-[#0A192F] border border-outline-variant/60 rounded overflow-hidden flex flex-col shadow-md">
              <div className="border-b border-outline-variant/80 bg-surface-container px-4 py-2.5 flex justify-between items-center select-none font-sans">
                <span className="text-xs font-bold text-on-surface uppercase tracking-wider">3D 电解剖解剖标测定位</span>
                <span className="material-symbols-outlined text-on-surface-variant text-sm">open_in_full</span>
              </div>
              
              <div className="relative h-64 bg-black grid-bg overflow-hidden flex items-center justify-center select-none">
                {/* 3D Heart image hotlink as requested */}
                <img 
                  className="opacity-55 object-cover w-full h-full mix-blend-screen" 
                  alt="3D Heart medical electrophysiological rendering"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1pZqOFlJE5TEhUx7M2Lq56XAPn4T7icBrDNBbrc45i22keI2EcQOdQntXC-dvI42KlQco9QYXppyZ2IcsTrjN4dBUYCAb_DromY5Du-Z2DUaBTHEcyrnnhTYPrVdmS6gkq1pzyeRbKkRcGdqe5FkLH5K8YipnVvcHkITSFuS6zI-mm9JxY-_t0aFfRH0_V4kBS2gcPmytEIWpapB7LKBOugp-n5IfFZfZdPG8AIKvMJmblqz-JpeBk0e0g4PAlseF4NaSWeF6SHY"
                  referrerPolicy="no-referrer"
                />

                {/* Overlaid UI HUD controls matches screenshot */}
                <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 font-mono">
                  <span className="bg-surface-container/85 text-on-surface px-2 py-0.5 rounded text-[9px] font-bold border border-outline-variant/50 backdrop-blur-sm shadow-sm">
                    LAO 30°
                  </span>
                  <span className="bg-surface-container/85 text-on-surface px-2 py-0.5 rounded text-[9px] font-bold border border-outline-variant/50 backdrop-blur-sm shadow-sm">
                    CRA 15°
                  </span>
                </div>
                
                <div className="absolute bottom-2.5 left-2.5">
                  <span className="text-[10px] font-bold font-mono text-primary bg-background/85 px-2 py-1 rounded border border-primary/40 shadow">
                    消融靶点: RSPV-01
                  </span>
                </div>
              </div>
            </div>

            {/* Right Box: Lead comparison waveforms */}
            <div className="bg-[#0A192F] border border-outline-variant/60 rounded overflow-hidden flex flex-col shadow-md">
              <div className="border-b border-outline-variant/80 bg-surface-container px-4 py-2.5 flex justify-between items-center select-none font-sans">
                <span className="text-xs font-bold text-on-surface uppercase tracking-wider">形态波形比较 (V1 导联)</span>
                <span className="material-symbols-outlined text-on-surface-variant text-sm">analytics</span>
              </div>
              
              <div className="relative h-64 ecg-grid p-4 flex flex-col justify-center select-none">
                
                {/* Clinical reference wave (Top) */}
                <div className="relative h-1/2 w-full flex items-center">
                  <div className="absolute left-0.5 top-1.5 text-[9px] font-bold font-mono text-on-surface-variant uppercase bg-black/50 px-1 border border-outline-variant/30 rounded">
                    临床室早 (PAC Reference)
                  </div>
                  <svg className="w-full h-[70%]" preserveAspectRatio="none" viewBox="0 0 100 20">
                    <path 
                      d="M 0,10 L 10,10 L 12,8 L 15,14 L 18,2 L 22,18 L 25,10 L 35,10 L 40,8 L 45,12 L 50,10 L 100,10" 
                      fill="none" 
                      stroke="#b9c7e4" 
                      strokeWidth="1.2" 
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>

                {/* Pace map matching wave (Bottom) */}
                <div className="relative h-1/2 w-full flex items-center border-t border-outline-variant/20">
                  <div className="absolute left-0.5 top-1.5 text-[9px] font-bold font-mono text-secondary uppercase bg-black/50 px-1 border border-outline-variant/30 rounded">
                    起搏标测 @ RSPV
                  </div>
                  <svg className="w-full h-[70%]" preserveAspectRatio="none" viewBox="0 0 100 20">
                    <path 
                      d="M 0,10 L 10,10 L 12,8 L 15,13.5 L 18,2.5 L 22,17.5 L 25,10 L 35,10 L 40,8.5 L 45,11.5 L 50,10 L 100,10" 
                      fill="none" 
                      stroke="#174EA6" 
                      strokeWidth="1.5" 
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>

                {/* Pace Match correlation index badge matches screenshot */}
                <div className="absolute bottom-2.5 right-2.5 text-[10px] font-bold font-mono text-emerald-400 bg-emerald-950/50 px-2.5 py-1 rounded border border-emerald-800/60 shadow">
                  相关系数 (Corr): 0.96
                </div>
              </div>
            </div>

          </div>

          {/* Preferred predicted sites analysis table */}
          <div className="bg-[#0A192F] border border-outline-variant/60 rounded overflow-hidden shadow-md">
            <div className="border-b border-outline-variant/80 bg-surface-container px-4 py-3 select-none">
              <h3 className="text-xs font-bold text-on-surface uppercase tracking-wider font-sans">
                首选预测部位分析 (PREDICTED TARGET SITES EVALUATION)
              </h3>
            </div>
            
            <div className="overflow-x-auto select-none">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface border-b border-outline-variant/50 text-on-surface-variant font-semibold text-xs tracking-wide">
                    <th className="px-4 py-2.5 uppercase w-16 text-center">排名</th>
                    <th className="px-4 py-2.5 uppercase">解剖部位</th>
                    <th className="px-4 py-2.5 uppercase text-right">置信度 (Confidence)</th>
                    <th className="px-4 py-2.5 uppercase text-right">起搏匹配度 (Pace Match)</th>
                    <th className="px-4 py-2.5 uppercase text-center w-24">当前状态</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-sm divide-y divide-outline-variant/20">
                  {/* Row 1: Target Active */}
                  <tr className="bg-[#174EA6]/12 hover:bg-surface-container-high/60 transition-colors">
                    <td className="px-4 py-3.5 text-center text-primary font-bold">1</td>
                    <td className="px-4 py-3.5 text-on-surface font-semibold font-sans">右上肺静脉 (RSPV)</td>
                    <td className="px-4 py-3.5 text-right text-primary font-bold">{patient.confidenceIndex}%</td>
                    <td className="px-4 py-3.5 text-right text-emerald-400 font-bold">0.96</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)] pulsater"></span>
                    </td>
                  </tr>
                  {/* Row 2 */}
                  <tr className="hover:bg-surface-container-high/30 transition-colors">
                    <td className="px-4 py-3.5 text-center text-on-surface-variant">2</td>
                    <td className="px-4 py-3.5 text-on-surface font-sans">右下肺静脉 (RIPV)</td>
                    <td className="px-4 py-3.5 text-right text-on-surface">78.5%</td>
                    <td className="px-4 py-3.5 text-right text-on-surface-variant">0.82</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-outline/65"></span>
                    </td>
                  </tr>
                  {/* Row 3 */}
                  <tr className="hover:bg-surface-container-high/30 transition-colors">
                    <td className="px-4 py-3.5 text-center text-on-surface-variant">3</td>
                    <td className="px-4 py-3.5 text-on-surface font-sans">左上肺静脉 (LSPV)</td>
                    <td className="px-4 py-3.5 text-right text-on-surface">42.1%</td>
                    <td className="px-4 py-3.5 text-right text-on-surface-variant">0.65</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-outline/65"></span>
                    </td>
                  </tr>
                  {/* Row 4 */}
                  <tr className="hover:bg-surface-container-high/30 transition-colors">
                    <td className="px-4 py-3.5 text-center text-on-surface-variant">4</td>
                    <td className="px-4 py-3.5 text-on-surface font-sans">界嵴 (上部 - Crista Terminalis)</td>
                    <td className="px-4 py-3.5 text-right text-on-surface">21.8%</td>
                    <td className="px-4 py-3.5 text-right text-on-surface-variant">0.44</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-outline/65"></span>
                    </td>
                  </tr>
                  {/* Row 5 */}
                  <tr className="hover:bg-surface-container-high/30 transition-colors">
                    <td className="px-4 py-3.5 text-center text-on-surface-variant">5</td>
                    <td className="px-4 py-3.5 text-on-surface font-sans">上腔静脉-右房交界区 (SVC-RA)</td>
                    <td className="px-4 py-3.5 text-right text-on-surface">15.3%</td>
                    <td className="px-4 py-3.5 text-right text-on-surface-variant">0.31</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-outline/65"></span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Signature segment and Physician commentary quotes */}
          <div className="mt-12 border-t border-outline-variant/65 pt-6 flex flex-col md:flex-row justify-between gap-8 select-none">
            <div className="max-w-md">
              <p className="text-sm font-light text-on-surface-variant italic leading-relaxed before:content-['“'] after:content-['”']">
                自动化精确定位系统分析显示，右上肺静脉（RSPV）电学表现为频发期前起源的主导靶部位。临床形态匹配系数与现场主治医师审查综合确认，支持此医学评估。建议展开点对点射频消融隔离。
              </p>
            </div>
            
            <div className="w-64 text-left select-none">
              <div className="border-b border-outline-variant pb-2.5 mb-2 font-sans select-none">
                {/* Chief physician cursive italic signature styling */}
                <div className="font-serif italic text-xl text-primary opacity-90 h-8 flex items-end tracking-wider select-none">
                  Dr. E. Carter, MD FHRS
                </div>
              </div>
              <div className="text-xs font-bold text-on-surface uppercase tracking-wider mb-0.5">
                主治电生理医师 (ELECTROPHYSIOLOGIST)
              </div>
              <div className="text-[10px] font-mono text-on-surface-variant">
                NPI: 1048293301 | 数字安全电子签名确认
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>

    {/* Custom print styling settings and watermark style overrides */}
    <style>{`
      @media print {
        body, html {
          background-color: white !important;
          color: black !important;
        }
        /* Hide everything by default first */
        #root, .print-hide, nav, aside, button, header, footer {
          display: none !important;
        }
        /* Reveal the customized printable block */
        #report-print-root {
          display: block !important;
          width: 100% !important;
          max-width: 100% !important;
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          margin: 0 !important;
          padding: 10px !important;
          background: white !important;
          color: black !important;
        }
        @page {
          size: A4 portrait;
          margin: 15mm 15mm 15mm 15mm;
        }
      }
    `}</style>

    {/* ----------------- CLINICAL PRINT PREVIEW AND CUSTOMIZATION MODAL ----------------- */}
    {isPrintModalOpen && (
      <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4 select-none animate-fade-in font-sans print:hidden">
        <div className="bg-[#0b1625] border border-outline-variant rounded-xl max-w-6xl w-full h-[90vh] flex flex-col overflow-hidden text-on-surface shadow-2xl">
          
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-outline-variant/60 flex items-center justify-between bg-surface-container shrink-0">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#b9c7e4] text-2xl">print_connect</span>
              <div>
                <h3 className="text-sm font-bold text-on-surface tracking-wider">电生理智能定位报告打印定制</h3>
                <p className="text-[10px] text-on-surface-variant font-mono font-light uppercase">Clinical Print Configuration & Interactive Layout Preview</p>
              </div>
            </div>
            
            <button 
              onClick={() => setIsPrintModalOpen(false)}
              className="text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high p-1.5 rounded transition-all cursor-pointer flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          {/* Modal Main Panel - Splits into Sidebar Settings & Paper Live View */}
          <div className="flex-1 flex overflow-hidden">
            
            {/* Left Box: Control Toggles */}
            <div className="w-85 border-r border-outline-variant/50 p-5 overflow-y-auto space-y-5 bg-[#081321] shrink-0 text-left">
              <div>
                <div className="text-[11px] font-bold text-primary uppercase tracking-widest mb-2.5">报告组件控制 (Report Widgets)</div>
                
                <div className="space-y-2.5">
                  {/* Patients Profile */}
                  <label className="flex items-start justify-between p-3 rounded bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer border border-[#112235]">
                    <div className="flex flex-col pr-2">
                      <span className="text-xs font-semibold text-on-surface">患者医疗概况</span>
                      <span className="text-[9px] text-on-surface-variant leading-tight mt-0.5">姓名、病案号、主治医师、初始心律等基本特征。</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={printOptions.includePatientInfo}
                      onChange={(e) => setPrintOptions(prev => ({ ...prev, includePatientInfo: e.target.checked }))}
                      className="w-4 h-4 rounded accent-primary cursor-pointer mt-0.5 shrink-0"
                    />
                  </label>

                  {/* Diagnosis summary */}
                  <label className="flex items-start justify-between p-3 rounded bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer border border-[#112235]">
                    <div className="flex flex-col pr-2">
                      <span className="text-xs font-semibold text-on-surface">AI 诊断部位总结</span>
                      <span className="text-[9px] text-on-surface-variant leading-tight mt-0.5">多源形态及回归定位所得出的首要发作起源点与置信参数。</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={printOptions.includePredictedOrigin}
                      onChange={(e) => setPrintOptions(prev => ({ ...prev, includePredictedOrigin: e.target.checked }))}
                      className="w-4 h-4 rounded accent-primary cursor-pointer mt-0.5 shrink-0"
                    />
                  </label>

                  {/* 3D Heart Map */}
                  <label className="flex items-start justify-between p-3 rounded bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer border border-[#112235]">
                    <div className="flex flex-col pr-2">
                      <span className="text-xs font-semibold text-on-surface">3D 电解剖解剖标测定位</span>
                      <span className="text-[9px] text-on-surface-variant leading-tight mt-0.5">高精度左房模型与激活顺序向量，帮助定位穿刺路径。</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={printOptions.include3DMap}
                      onChange={(e) => setPrintOptions(prev => ({ ...prev, include3DMap: e.target.checked }))}
                      className="w-4 h-4 rounded accent-primary cursor-pointer mt-0.5 shrink-0"
                    />
                  </label>

                  {/* Waveforms comparison */}
                  <label className="flex items-start justify-between p-3 rounded bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer border border-[#112235]">
                    <div className="flex flex-col pr-2">
                      <span className="text-xs font-semibold text-on-surface">起搏形态波形对比</span>
                      <span className="text-[9px] text-on-surface-variant leading-tight mt-0.5">患者典型早搏波形（V1）与当前解剖极速对齐起搏波形比对。</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={printOptions.includeWaveforms}
                      onChange={(e) => setPrintOptions(prev => ({ ...prev, includeWaveforms: e.target.checked }))}
                      className="w-4 h-4 rounded accent-primary cursor-pointer mt-0.5 shrink-0"
                    />
                  </label>

                  {/* Target Sites Ranking */}
                  <label className="flex items-start justify-between p-3 rounded bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer border border-[#112235]">
                    <div className="flex flex-col pr-2">
                      <span className="text-xs font-semibold text-on-surface">起源点评估排序表</span>
                      <span className="text-[9px] text-on-surface-variant leading-tight mt-0.5">前五位备选异常标测区域的相关系数值与定位层级对比列表。</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={printOptions.includeTargetTable}
                      onChange={(e) => setPrintOptions(prev => ({ ...prev, includeTargetTable: e.target.checked }))}
                      className="w-4 h-4 rounded accent-primary cursor-pointer mt-0.5 shrink-0"
                    />
                  </label>

                  {/* System session logs */}
                  <label className="flex items-start justify-between p-3 rounded bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer border border-[#112235]">
                    <div className="flex flex-col pr-2">
                      <span className="text-xs font-semibold text-on-surface">系统标测运行日志 (Logs)</span>
                      <span className="text-[9px] text-on-surface-variant leading-tight mt-0.5">包含心律传感器微波感知、3D网格解算与诊断哈希检验安全时间行。</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={printOptions.includeLogSummary}
                      onChange={(e) => setPrintOptions(prev => ({ ...prev, includeLogSummary: e.target.checked }))}
                      className="w-4 h-4 rounded accent-primary cursor-pointer mt-0.5 shrink-0"
                    />
                  </label>

                  {/* Doctor signature section */}
                  <label className="flex items-start justify-between p-3 rounded bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer border border-[#112235]">
                    <div className="flex flex-col pr-2">
                      <span className="text-xs font-semibold text-on-surface">医师意见与数字安全签名</span>
                      <span className="text-[9px] text-on-surface-variant leading-tight mt-0.5">主治专职电生理专家数字审核电子手写手绘签名与声明。</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={printOptions.includeDoctorSignature}
                      onChange={(e) => setPrintOptions(prev => ({ ...prev, includeDoctorSignature: e.target.checked }))}
                      className="w-4 h-4 rounded accent-primary cursor-pointer mt-0.5 shrink-0"
                    />
                  </label>
                </div>
              </div>

              {/* Textarea for special doctor notes */}
              {printOptions.includeDoctorSignature && (
                <div>
                  <div className="text-[11px] font-bold text-primary uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm">edit_note</span>
                    追加医师临行诊断意见
                  </div>
                  <textarea
                    rows={4}
                    value={printOptions.customCommentary}
                    onChange={(e) => setPrintOptions(prev => ({ ...prev, customCommentary: e.target.value }))}
                    placeholder="请输入对消融治疗、局部电压低阻等参数的特别说明..."
                    className="w-full text-xs bg-surface-container-lowest text-on-surface p-2.5 rounded border border-outline-variant/60 focus:outline-none focus:border-primary resize-none leading-relaxed font-sans"
                  />
                </div>
              )}

              {/* Utility print setting overrides */}
              <div className="border-t border-outline-variant/30 pt-4 space-y-2.5">
                <div className="text-[11px] font-bold text-primary uppercase tracking-widest mb-1">物理印刷优化</div>
                
                <label className="flex items-center justify-between text-xs text-on-surface-variant cursor-pointer">
                  <span>墨水节省型 (灰度印刷)</span>
                  <input 
                    type="checkbox"
                    checked={printOptions.grayscale}
                    onChange={(e) => setPrintOptions(prev => ({ ...prev, grayscale: e.target.checked }))}
                    className="w-3.5 h-3.5 accent-primary cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-on-surface-variant cursor-pointer">
                  <span>打印页背景防伪水印</span>
                  <input 
                    type="checkbox"
                    checked={printOptions.showWatermark}
                    onChange={(e) => setPrintOptions(prev => ({ ...prev, showWatermark: e.target.checked }))}
                    className="w-3.5 h-3.5 accent-primary cursor-pointer"
                  />
                </label>
              </div>

              {/* Select All or Resets */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button 
                  onClick={() => handleToggleAll(true)}
                  className="bg-surface-container text-on-surface hover:bg-surface-container-high border border-outline-variant/40 py-1.5 rounded text-[10px] font-bold cursor-pointer transition-colors"
                >
                  勾选全部项目
                </button>
                <button 
                  onClick={() => handleToggleAll(false)}
                  className="bg-surface-container text-on-surface hover:bg-surface-container-high border border-outline-variant/40 py-1.5 rounded text-[10px] font-bold cursor-pointer transition-colors"
                >
                  不选任何组件
                </button>
              </div>

            </div>

            {/* Right Box: Live Paper sheet preview */}
            <div className="flex-1 bg-[#05111f] p-6 overflow-y-auto flex flex-col items-center">
              <div className="w-full max-w-[760px] flex items-center justify-between text-[11px] text-on-surface-variant/80 font-mono mb-2 px-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  模拟 A4 幅面纸张报告（更新中）
                </span>
                <span>缩放: 95% | 建议纸张: 标测档案级A4铜版纸</span>
              </div>
              
              {/* Simulate A4 Page structure */}
              <div 
                className={`w-full max-w-[760px] bg-white text-slate-900 p-8 shadow-[0_12px_45px_rgba(0,0,0,0.65)] rounded-md border border-slate-200 transition-all font-sans relative select-text text-left min-h-[960px] overflow-hidden ${
                  printOptions.grayscale ? 'filter grayscale contrast-[1.08]' : ''
                }`}
              >
                {/* Background anti-counterfeit watermark stamp */}
                {printOptions.showWatermark && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45 text-slate-100/75 text-7xl font-sans font-black select-none pointer-events-none uppercase tracking-widest leading-none z-0">
                    APPROVED<br/>STUDIO AI
                  </div>
                )}

                <div className="relative z-10 space-y-5">
                  {/* Top Branding Section */}
                  <div className="border-b-[3px] border-slate-950 pb-3 flex justify-between items-end">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-white bg-slate-900 border px-1.5 py-0.5 rounded text-[8px] font-black tracking-widest uppercase">AI Clinical</span>
                        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">智能电生理标测定位控制系统</h1>
                      </div>
                      <p className="text-[9px] text-slate-500 uppercase font-mono tracking-widest mt-0.5">3D Heart anatomical mapping & pace correlation profile</p>
                    </div>
                    <div className="text-right text-[10px] text-slate-600 font-mono">
                      <div>报告编号: <span className="font-bold text-slate-900">{patient.reportNo || 'COL-8829X-01'}</span></div>
                      <div>诊断打印日期: {patient.reportDate || '2023年10月24日'}</div>
                    </div>
                  </div>

                  {/* 1. Patient Profile */}
                  {printOptions.includePatientInfo ? (
                    <div className="p-3.5 bg-slate-50 rounded border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">基础急诊患者信息 (DEMOGRAPHIC STATE)</div>
                      <div className="grid grid-cols-4 gap-y-2 gap-x-1 text-xs text-slate-800">
                        <div><span className="text-slate-500 font-light">患者姓名:</span> <strong className="text-slate-900 font-bold">{patient.name || '张建国'}</strong></div>
                        <div><span className="text-slate-500 font-light">病案号:</span> <span className="font-mono">{patient.id}</span></div>
                        <div><span className="text-slate-500 font-light">年龄:</span> {patient.age}</div>
                        <div><span className="text-slate-500 font-light">性别:</span> {patient.gender}</div>
                        <div><span className="text-slate-500 font-light">诊断医师:</span> {patient.physician}</div>
                        <div><span className="text-slate-500 font-light">心尖特征:</span> 左室肥厚 / 精准自搏</div>
                        <div><span className="text-slate-500 font-light">生理表现:</span> 阵发性房颤</div>
                        <div><span className="text-slate-500 font-light">系统核检:</span> 硬件正常 (Online)</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-2.5 border border-dashed border-slate-200 bg-slate-50/40 text-slate-400 text-[10px] rounded">
                      【已隐藏】患者基本医学状态
                    </div>
                  )}

                  {/* 2. AI Suggested Diagnosis */}
                  {printOptions.includePredictedOrigin ? (
                    <div className="p-4 border-l-4 border-slate-900 bg-slate-50 rounded-r border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">起源点推算定位结果 (PREDICTED TARGET INTEGRATION)</div>
                      <div className="text-lg font-black text-slate-900 flex items-center gap-1.5">
                        右上肺静脉 (RSPV - Right Superior Pulmonary Vein)
                        <span className="text-[10px] bg-slate-900 text-white rounded px-1.5 py-0.5 tracking-wider font-bold">置信值 {patient.confidenceIndex}%</span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
                        基于高保真 12 导心电（ECG）特征，波形重构解算模块判定其激前电位最早起源处高度匹配 RSPV 环带微区。该处电解剖电位具有极早性并经由起搏形态比对实证。
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-2.5 border border-dashed border-slate-200 bg-slate-50/40 text-slate-400 text-[10px] rounded">
                      【已隐藏】首选异常起源点剖析指标
                    </div>
                  )}

                  {/* 3 & 4. 3D Map and Waveform comparison side by side */}
                  {(printOptions.include3DMap || printOptions.includeWaveforms) ? (
                    <div className="grid grid-cols-2 gap-4">
                      
                      {/* 3. Atrium image node */}
                      {printOptions.include3DMap ? (
                        <div className="border border-slate-200 rounded p-3 bg-white flex flex-col justify-between h-[230px]">
                          <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-1">
                            3D 解剖生理标测 (Anatomical Grid)
                          </div>
                          
                          <div className="relative bg-slate-50 flex-1 my-2 rounded flex items-center justify-center overflow-hidden border border-slate-100">
                            {/* Hotlinked 3D heart mapping image with light printable styling */}
                            <img 
                              className="object-contain h-[130px] w-auto opacity-75" 
                              alt="Print Preview electrophysiology layout"
                              src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1pZqOFlJE5TEhUx7M2Lq56XAPn4T7icBrDNBbrc45i22keI2EcQOdQntXC-dvI42KlQco9QYXppyZ2IcsTrjN4dBUYCAb_DromY5Du-Z2DUaBTHEcyrnnhTYPrVdmS6gkq1pzyeRbKkRcGdqe5FkLH5K8YipnVvcHkITSFuS6zI-mm9JxY-_t0aFfRH0_V4kBS2gcPmytEIWpapB7LKBOugp-n5IfFZfZdPG8AIKvMJmblqz-JpeBk0e0g4PAlseF4NaSWeF6SHY"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute top-1 right-1 text-[8px] font-mono text-slate-500 bg-white/95 border border-slate-200 px-1 rounded shadow-sm scale-90">
                              LAO 30° CRA 15°
                            </div>
                            <div className="absolute bottom-1.5 left-1.5 text-[8px] font-bold text-slate-800 bg-white/95 border border-slate-200 px-1.5 py-0.5 rounded shadow-sm scale-90">
                              消融靶点: RSPV-01
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-10 border border-dashed border-slate-200 bg-slate-50/40 text-slate-400 text-[10px] rounded flex items-center justify-center h-[230px]">
                          【已隐藏】3D标测网格
                        </div>
                      )}

                      {/* 4. Waveforms compares display */}
                      {printOptions.includeWaveforms ? (
                        <div className="border border-slate-200 rounded p-3 bg-white flex flex-col justify-between h-[230px]">
                          <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-1">
                            外源起搏形态波形检验
                          </div>
                          
                          <div className="flex-grow flex flex-col justify-around py-1 font-mono">
                            <div className="relative h-[43%] border-b border-slate-100 flex items-center">
                              <span className="absolute left-0.5 top-0.5 text-[7px] font-light text-slate-500 bg-slate-100 border px-0.5 scale-90 rounded">
                                期前自搏形态 (Reference)
                              </span>
                              <svg className="w-full h-[55%] stroke-slate-500" preserveAspectRatio="none" viewBox="0 0 100 20">
                                <path d="M 0,10 L 10,10 L 12,8 L 15,14 L 18,2 L 22,18 L 25,10 L 35,10 L 40,8 L 45,12 L 50,10 L 100,10" fill="none" strokeWidth="1.5" />
                              </svg>
                            </div>
                            <div className="relative h-[43%] flex items-center">
                              <span className="absolute left-0.5 top-0.5 text-[7px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-0.5 scale-90 rounded">
                                起搏标测对齐 (Pace Match)
                              </span>
                              <svg className="w-full h-[55%] stroke-blue-600" preserveAspectRatio="none" viewBox="0 0 100 20">
                                <path d="M 0,10 L 10,10 L 12,8 L 15,13.5 L 18,2.5 L 22,17.5 L 25,10 L 35,10 L 40,8.5 L 45,11.5 L 50,10 L 100,10" fill="none" strokeWidth="2" />
                              </svg>
                            </div>
                          </div>
                          <div className="text-[9px] font-bold text-emerald-600 text-right mt-1">
                            波形相关度 (Correlation): 0.96 (极佳)
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-10 border border-dashed border-slate-200 bg-slate-50/40 text-slate-400 text-[10px] rounded flex items-center justify-center h-[230px]">
                          【已隐藏】心电起搏波形
                        </div>
                      )}

                    </div>
                  ) : null}

                  {/* 5. Target site ranking tables */}
                  {printOptions.includeTargetTable ? (
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        标测起源部位电解剖层级排序评估表
                      </div>
                      <table className="w-full text-left text-xs border-collapse font-sans text-slate-705">
                        <thead>
                          <tr className="bg-slate-100/70 border-b border-slate-200 font-semibold text-slate-700">
                            <th className="px-3 py-1.5 text-center w-10">层级</th>
                            <th className="px-3 py-1.5">靶区部位名称</th>
                            <th className="px-3 py-1.5 text-right font-mono">主要置信比</th>
                            <th className="px-3 py-1.5 text-right font-mono">形态关联指数</th>
                            <th className="px-3 py-1.5 text-center w-24">评估状态</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800 text-[11px]">
                          <tr className="font-bold bg-blue-50/40 text-slate-850">
                            <td className="px-3 py-2 text-center text-blue-600">01</td>
                            <td className="px-3 py-2">右上肺静脉 (RSPV)</td>
                            <td className="px-3 py-2 text-right font-mono">{patient.confidenceIndex}%</td>
                            <td className="px-3 py-2 text-right font-mono text-emerald-600">0.96</td>
                            <td className="px-3 py-2 text-center text-emerald-600">优先异常核心</td>
                          </tr>
                          <tr>
                            <td className="px-3 py-2 text-center">02</td>
                            <td className="px-3 py-2">右下肺静脉 (RIPV)</td>
                            <td className="px-3 py-2 text-right font-mono">78.5%</td>
                            <td className="px-3 py-2 text-right font-mono">0.82</td>
                            <td className="px-3 py-2 text-center text-slate-500">第二标测异常</td>
                          </tr>
                          <tr>
                            <td className="px-3 py-2 text-center">03</td>
                            <td className="px-3 py-2">左上肺静脉 (LSPV)</td>
                            <td className="px-3 py-2 text-right font-mono">42.1%</td>
                            <td className="px-3 py-2 text-right font-mono">0.65</td>
                            <td className="px-3 py-2 text-center text-slate-400">稳定生理流</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-2.5 border border-dashed border-slate-200 bg-slate-50/40 text-slate-400 text-[10px] rounded">
                      【已隐藏】靶点层级评估排名列表
                    </div>
                  )}

                  {/* 6. System Diagnostic Logs */}
                  {printOptions.includeLogSummary ? (
                    <div className="border border-slate-200 rounded p-3 bg-slate-50/50 block">
                      <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200 pb-1 mb-1.5">标测实时传感器会话日志摘要 (SYSTEM INTERNALS)</div>
                      <div className="space-y-1 font-mono text-[9px] text-slate-600 max-h-[90px] overflow-hidden leading-tight">
                        {patient.logs.map((log, idx) => (
                          <div key={idx} className="border-l border-slate-300 pl-2">
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* 7. Physician Signature and Custom notes */}
                  {printOptions.includeDoctorSignature ? (
                    <div className="border-t border-slate-300 pt-4 flex justify-between gap-6 text-xs text-slate-800">
                      <div className="flex-1">
                        <span className="font-bold text-slate-900 block mb-1">✍️ 电生理医师判定及评审提示 (SPECIAL PHYSICIAN REMARKS)</span>
                        <p className="text-slate-650 italic leading-relaxed pr-2 text-[11px] whitespace-pre-wrap">
                          {printOptions.customCommentary || '患者心房自律起搏活性高，RSPV 点对点阻滞为当前首要。未添加其他补充意见。'}
                        </p>
                      </div>
                      
                      <div className="w-56 text-right shrink-0">
                        <div className="border-b border-slate-300 pb-2 mb-1.5 h-10 flex items-end justify-end">
                          <span className="font-serif italic text-base text-slate-900 tracking-wider">Dr. E. Carter, MD FHRS</span>
                        </div>
                        <div className="font-bold text-slate-900 text-[11px]">标测主治电生理师数字手抄签名</div>
                        <div className="text-[9px] text-slate-400 font-mono">医疗核执照: NPI 1048293301 | 已双因子安全校验</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-2.5 border border-dashed border-slate-200 bg-slate-50/40 text-slate-400 text-[10px] rounded font-sans">
                      【已隐藏】医师电子签字认证
                    </div>
                  )}

                  {/* Simulated Paper Footer */}
                  <div className="border-t border-slate-100 pt-3 text-[8px] text-slate-400 flex justify-between items-center select-none">
                    <span>系统水印授权: AI-STUDIO CLINICIAL PLATFORM</span>
                    <span>页码: 第 1 页 / 共 1 页</span>
                    <span>安全性数字签名哈希: SEC-C8829X-MD5612</span>
                  </div>

                </div>
              </div>
            </div>

          </div>

          {/* Modal Footer Controls */}
          <div className="px-6 py-4.5 border-t border-outline-variant/60 bg-surface-container flex justify-between items-center shrink-0">
            <div className="text-xs text-on-surface-variant flex items-center gap-1.5 select-none font-sans">
              <span className="material-symbols-outlined text-[16px] text-primary">info</span>
              查看右侧 Live 纸张预览。可以随时在左侧勾选特定指标/波形记录，或直接修改评审意见。
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="bg-[#122131]/80 hover:bg-[#122131] border border-outline-variant hover:border-outline text-on-surface-variant hover:text-on-surface px-5 py-2 cursor-pointer rounded text-xs font-bold transition-all"
              >
                取消
              </button>
              
              <button
                onClick={() => {
                  setIsPrintModalOpen(false);
                  executeSystemPrint();
                }}
                className="bg-[#174EA6] hover:bg-[#0f3b82] text-white px-6 py-2 cursor-pointer rounded text-xs font-extrabold flex items-center gap-1.5 shadow-lg transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                确认执行打印报告 (Print Report)
              </button>
            </div>
          </div>

        </div>
      </div>
    )}

    {/* ======================= MEDICAL SYSTEM PRINTABLE DOCUMENT (HIDDEN ON SCREEN) ======================= */}
    <div id="report-print-root" className="hidden print:block bg-white text-slate-900 font-sans p-6 w-full text-left select-text relative">
      {/* Background anti-counterfeit watermark stamp */}
      {printOptions.showWatermark && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45 text-slate-100/80 text-8xl font-sans font-black select-none pointer-events-none uppercase tracking-widest leading-none z-0">
          APPROVED<br/>STUDIO AI
        </div>
      )}

      <div className="relative z-10 space-y-6">
        
        {/* Top Branding Section */}
        <div className="border-b-[3px] border-slate-950 pb-3 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-white bg-slate-900 px-1.5 py-0.5 rounded text-[9px] font-black tracking-widest uppercase">AI Clinical</span>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">智能电生理标测定位控制系统</h1>
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-mono tracking-widest mt-0.5">3D Heart anatomical mapping & pace correlation profile</p>
          </div>
          <div className="text-right text-xs text-slate-600 font-mono">
            <div>报告编号: <span className="font-bold text-slate-900">{patient.reportNo || 'COL-8829X-01'}</span></div>
            <div>诊断打印日期: {patient.reportDate || '2023年10月24日'}</div>
          </div>
        </div>

        {/* 1. Patient Profile */}
        {printOptions.includePatientInfo ? (
          <div className="p-4 bg-slate-50 rounded border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 border-b border-slate-200 pb-1">基础急诊患者信息 (DEMOGRAPHIC STATE)</div>
            <div className="grid grid-cols-4 gap-y-2 gap-x-2 text-xs text-slate-850">
              <div><span className="text-slate-500 font-light">患者姓名:</span> <strong className="text-slate-900 font-bold text-sm">{patient.name || '张建国'}</strong></div>
              <div><span className="text-slate-500 font-light">病案号:</span> <span className="font-mono font-semibold">{patient.id}</span></div>
              <div><span className="text-slate-500 font-light">年龄:</span> {patient.age} 岁</div>
              <div><span className="text-slate-500 font-light">性别:</span> {patient.gender}</div>
              <div><span className="text-slate-500 font-light">诊断医师:</span> {patient.physician}</div>
              <div><span className="text-slate-500 font-light">心尖特征:</span> 左室肥厚 / 精准自搏</div>
              <div><span className="text-slate-500 font-light">生理表现:</span> 阵发性房颤</div>
              <div><span className="text-slate-500 font-light">系统核检:</span> 硬件正常 (Online)</div>
            </div>
          </div>
        ) : null}

        {/* 2. AI Suggested Diagnosis */}
        {printOptions.includePredictedOrigin ? (
          <div className="p-4 border-l-4 border-slate-900 bg-slate-50 rounded-r border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">起源点推算定位结果 (PREDICTED TARGET INTEGRATION)</div>
            <div className="text-xl font-extrabold text-slate-900 flex items-center gap-1.5">
              右上肺静脉 (RSPV - Right Superior Pulmonary Vein)
              <span className="text-xs bg-slate-900 text-white rounded px-2 py-0.5 tracking-wider font-bold">置信值 {patient.confidenceIndex}%</span>
            </div>
            <p className="text-xs text-slate-650 leading-relaxed mt-1.5">
              基于高保真 12 导心电（ECG）特征，波形重构解算模块判定其激前电位最早起源处高度匹配 RSPV 环带微区。该处电解剖电位具有极早性并经由起搏形态比对实证。建议电生理学家行针对性电生理标测定位放电消融手段进行阻断。
            </p>
          </div>
        ) : null}

        {/* 3 & 4. 3D Map and Waveform comparison side by side */}
        {(printOptions.include3DMap || printOptions.includeWaveforms) ? (
          <div className="grid grid-cols-2 gap-6">
            
            {/* 3. Atrium image node */}
            {printOptions.include3DMap ? (
              <div className="border border-slate-200 rounded p-4 bg-white flex flex-col justify-between h-[250px]">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-1">
                  3D 解剖生理标测 (Anatomical Grid)
                </div>
                
                <div className="relative bg-slate-50 flex-1 my-2 rounded flex items-center justify-center overflow-hidden border border-slate-100">
                  <img 
                    className="object-contain h-[150px] w-auto opacity-75" 
                    alt="Clinical anatomy map layout"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1pZqOFlJE5TEhUx7M2Lq56XAPn4T7icBrDNBbrc45i22keI2EcQOdQntXC-dvI42KlQco9QYXppyZ2IcsTrjN4dBUYCAb_DromY5Du-Z2DUaBTHEcyrnnhTYPrVdmS6gkq1pzyeRbKkRcGdqe5FkLH5K8YipnVvcHkITSFuS6zI-mm9JxY-_t0aFfRH0_V4kBS2gcPmytEIWpapB7LKBOugp-n5IfFZfZdPG8AIKvMJmblqz-JpeBk0e0g4PAlseF4NaSWeF6SHY"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-1.5 right-1.5 text-[8px] font-mono text-slate-500 bg-white/95 border border-slate-200 px-1 rounded shadow-sm scale-90">
                    LAO 30° CRA 15°
                  </div>
                  <div className="absolute bottom-1.5 left-1.5 text-[8px] font-bold text-slate-800 bg-white/95 border border-slate-200 px-1.5 py-0.5 rounded shadow-sm scale-90">
                    消融靶点: RSPV-01
                  </div>
                </div>
              </div>
            ) : null}

            {/* 4. Waveforms compares display */}
            {printOptions.includeWaveforms ? (
              <div className="border border-slate-200 rounded p-4 bg-white flex flex-col justify-between h-[250px]">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-1">
                  典型的形态波形检验极速配合度
                </div>
                
                <div className="flex-grow flex flex-col justify-around py-1 font-mono">
                  <div className="relative h-[43%] border-b border-slate-100 flex items-center">
                    <span className="absolute left-0.5 top-0.5 text-[8px] font-light text-slate-500 bg-slate-100 border px-1 rounded">
                      期前自搏形态 (Reference)
                    </span>
                    <svg className="w-full h-[60%] stroke-slate-650" preserveAspectRatio="none" viewBox="0 0 100 20">
                      <path d="M 0,10 L 10,10 L 12,8 L 15,14 L 18,2 L 22,18 L 25,10 L 35,10 L 40,8 L 45,12 L 50,10 L 100,10" fill="none" strokeWidth="1.5" />
                    </svg>
                  </div>
                  <div className="relative h-[43%] flex items-center">
                    <span className="absolute left-0.5 top-0.5 text-[8px] font-bold text-blue-600 bg-blue-50 border border-blue-105 px-1 rounded">
                      起搏标测对齐 (Pace Match)
                    </span>
                    <svg className="w-full h-[60%] stroke-blue-600" preserveAspectRatio="none" viewBox="0 0 100 20">
                      <path d="M 0,10 L 10,10 L 12,8 L 15,13.5 L 18,2.5 L 22,17.5 L 25,10 L 35,10 L 40,8.5 L 45,11.5 L 50,10 L 100,10" fill="none" strokeWidth="2" />
                    </svg>
                  </div>
                </div>
                <div className="text-[10px] font-bold text-emerald-600 text-right mt-1">
                  波形相关度 (Correlation): 0.96 (极佳)
                </div>
              </div>
            ) : null}

          </div>
        ) : null}

        {/* 5. Target site ranking tables */}
        {printOptions.includeTargetTable ? (
          <div className="border border-slate-200 rounded overflow-hidden">
            <div className="bg-slate-50 px-3.5 py-2 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
              标测起源部位电解剖层级排序评估表
            </div>
            <table className="w-full text-left text-xs border-collapse font-sans text-slate-705">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 font-semibold text-slate-700">
                  <th className="px-4 py-2 text-center w-12">层级</th>
                  <th className="px-4 py-2">靶区部位名称</th>
                  <th className="px-4 py-2 text-right font-mono">主要置信比</th>
                  <th className="px-4 py-2 text-right font-mono">形态关联指数</th>
                  <th className="px-4 py-2 text-center w-28">评估状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 text-slate-800">
                <tr className="font-bold bg-slate-50/50">
                  <td className="px-4 py-2.5 text-center text-slate-900">01</td>
                  <td className="px-4 py-2.5 text-slate-900 font-semibold">右上肺静脉 (RSPV)</td>
                  <td className="px-4 py-2.5 text-right font-mono">{patient.confidenceIndex}%</td>
                  <td className="px-4 py-2.5 text-right font-mono">0.96</td>
                  <td className="px-4 py-2.5 text-center text-emerald-600">主要异常源</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-center">02</td>
                  <td className="px-4 py-2.5">右下肺静脉 (RIPV)</td>
                  <td className="px-4 py-2.5 text-right font-mono">78.5%</td>
                  <td className="px-4 py-2.5 text-right font-mono">0.82</td>
                  <td className="px-4 py-2.5 text-center text-slate-500">第二标测异常</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-center">03</td>
                  <td className="px-4 py-2.5">左上肺静脉 (LSPV)</td>
                  <td className="px-4 py-2.5 text-right font-mono">42.1%</td>
                  <td className="px-4 py-2.5 text-right font-mono">0.65</td>
                  <td className="px-4 py-2.5 text-center text-slate-450">稳定生理流</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : null}

        {/* 6. System Diagnostic Logs */}
        {printOptions.includeLogSummary ? (
          <div className="border border-slate-200 rounded p-4 bg-slate-50/50">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200 pb-1 mb-2">标测实时传感器会话日志摘要 (MAPPING SYSTEM INTERNAL LOGS)</div>
            <div className="space-y-1 font-mono text-[9px] text-slate-650 max-h-[140px] overflow-hidden leading-tight">
              {patient.logs.map((log, idx) => (
                <div key={idx} className="border-l border-slate-350 pl-2">
                  {log}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* 7. Physician Signature and Custom notes */}
        {printOptions.includeDoctorSignature ? (
          <div className="border-t border-slate-300 pt-5 flex justify-between gap-6 text-xs text-slate-800">
            <div className="flex-1">
              <span className="font-bold text-slate-900 block mb-1">✍️ 电生理医师判定及评审提示 (SPECIAL PHYSICIAN REMARKS)</span>
              <p className="text-slate-705 italic leading-relaxed pr-2 whitespace-pre-wrap">
                {printOptions.customCommentary || '患者心房自律起搏活性高，RSPV 点对点阻滞为当前首要。未添加其他补充意见。'}
              </p>
            </div>
            
            <div className="w-56 text-right shrink-0">
              <div className="border-b border-slate-300 pb-2 mb-1.5 h-10 flex items-end justify-end">
                <span className="font-serif italic text-base text-slate-900 tracking-wider">Dr. E. Carter, MD FHRS</span>
              </div>
              <div className="font-bold text-slate-900">标测主治电生理师数字手抄签名</div>
              <div className="text-[10px] text-slate-400 font-mono">医疗核执照: NPI 1048293301 | 已双因子安全校验</div>
            </div>
          </div>
        ) : null}

        {/* Simulated Paper Footer */}
        <div className="border-t border-slate-150 text-[10px] text-slate-400 flex justify-between items-center select-none pt-4">
          <span>系统水印授权: AI-STUDIO CLINICIAL PLATFORM</span>
          <span>页码: 第 1 页 / 共 1 页</span>
          <span>安全性数字签名哈希: SEC-C8829X-MD5612</span>
        </div>

      </div>
    </div>
  </>
);
}
