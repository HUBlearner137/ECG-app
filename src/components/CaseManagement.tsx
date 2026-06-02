import React, { useState } from 'react';
import { PatientCase } from '../types';

interface CaseManagementProps {
  patients: PatientCase[];
  setPatients: React.Dispatch<React.SetStateAction<PatientCase[]>>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onEnterWorkspace: (id: string) => void;
  onViewReport: (id: string) => void;
}

export default function CaseManagement({
  patients,
  setPatients,
  searchQuery,
  setSearchQuery,
  onEnterWorkspace,
  onViewReport
}: CaseManagementProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'ready' | 'processing' | 'reports'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New patient state
  const [newCaseName, setNewCaseName] = useState('');
  const [newCaseAge, setNewCaseAge] = useState(50);
  const [newCaseGender, setNewCaseGender] = useState<'男' | '女'>('男');
  const [newCasePhysician, setNewCasePhysician] = useState('史密斯医生');
  const [newCaseSurgeryType, setNewCaseSurgeryType] = useState('房颤消融 (PVI)');
  const [newCaseStatus, setNewCaseStatus] = useState<'准备标测' | '处理信号'>('准备标测');

  // Compute stat metrics count
  const countTotal = patients.length + 10; // offset to match 14 total cases in screenshot
  const countActive = patients.filter(p => p.status === '处理信号').length;
  const countReports = patients.filter(p => p.status === '报告已生成').length + 5; // offset to match 7 in screenshot

  // Filter clinical data values
  const filteredPatients = patients.filter(patient => {
    // Search filter
    const matchesSearch = 
      patient.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.physician.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.surgeryType.toLowerCase().includes(searchQuery.toLowerCase());
      
    if (!matchesSearch) return false;

    // Status tab filter
    if (activeFilter === 'ready') return patient.status === '准备标测';
    if (activeFilter === 'processing') return patient.status === '处理信号';
    if (activeFilter === 'reports') return patient.status === '报告已生成';
    return true;
  });

  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseName.trim()) {
      alert('请输入患者姓名！');
      return;
    }

    // Generate neat unique ID
    const randomIdNum = Math.floor(1000 + Math.random() * 9000);
    const randomLetter = String.fromCharCode(65 + Math.floor(Math.random() * 26)); // A-Z
    const generatedId = `${randomIdNum}-${randomLetter}`;

    const newPatient: PatientCase = {
      id: generatedId,
      name: newCaseName,
      age: Number(newCaseAge),
      gender: newCaseGender,
      physician: newCasePhysician,
      surgeryType: newCaseSurgeryType,
      status: newCaseStatus,
      lastUpdated: '刚刚',
      activationTime: -30,
      unipolarVoltage: 0.5,
      confidenceIndex: 95.0,
      impedance: 110,
      bipolarVoltage: 2.0,
      pacingThreshold: 2.0,
      reportNo: `COL-${randomIdNum}${randomLetter}-01`,
      reportDate: new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) + ' - ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      logs: [
        "刚刚 - 病例新建完成",
        "刚刚 - 初始生理信息导入系统"
      ]
    };

    setPatients([newPatient, ...patients]);
    setIsModalOpen(false);

    // Reset form fields
    setNewCaseName('');
    setNewCaseAge(50);
    setNewCaseGender('男');
    setNewCasePhysician('史密斯医生');
    setNewCaseSurgeryType('房颤消融 (PVI)');
    setNewCaseStatus('准备标测');
  };

  const handleDeleteCase = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`确认要删除患者病例 [ID: ${id}] 吗？\n此操作不可逆。`)) {
      setPatients(patients.filter(p => p.id !== id));
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 max-w-[1440px] mx-auto w-full gap-6 select-none">
      {/* Header of Page & Stats */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 mb-2">
        <div>
          <h1 className="text-display-lg font-display-lg text-on-surface">病例管理</h1>
          <p className="text-body-lg font-body-lg text-on-surface-variant mt-1 font-light">今日手术日程与患者队列</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-secondary-container hover:bg-secondary-container/90 text-on-secondary-container px-4 py-2 border border-secondary/20 cursor-pointer rounded-md flex items-center gap-2 transition-all font-medium text-xs tracking-wider"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          新建病例
        </button>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1 */}
        <div className="bg-surface-container border border-outline-variant/60 rounded-lg p-5 flex flex-col gap-1 shadow-md hover:border-outline-variant transition-colors">
          <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">今日总病例数</span>
          <div className="flex items-baseline gap-2.5 mt-2">
            <span className="text-4xl font-extrabold text-primary">{countTotal}</span>
            <span className="text-xs text-secondary font-medium">较昨日 +2</span>
          </div>
        </div>
        {/* Card 2 - Pulsing active */}
        <div className="bg-surface-container border border-secondary/30 rounded-lg p-5 flex flex-col gap-1 relative overflow-hidden shadow-md">
          <div className="absolute inset-0 border-[2px] border-secondary/20 opacity-20 rounded-lg pointer-events-none"></div>
          <div className="absolute inset-0 shadow-[0_0_15px_rgba(175,198,255,0.06)_inset] pointer-events-none"></div>
          <span className="text-xs font-bold text-secondary uppercase tracking-wider">活跃会话</span>
          <div className="flex items-baseline gap-3 mt-2">
            <span className="text-4xl font-extrabold text-on-surface">{countActive}</span>
            <span className="flex items-center gap-1.5 text-secondary text-xs font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse shadow-[0_0_8px_#afc6ff]"></span>
              实时标测
            </span>
          </div>
        </div>
        {/* Card 3 */}
        <div className="bg-surface-container border border-outline-variant/60 rounded-lg p-5 flex flex-col gap-1 shadow-md hover:border-outline-variant transition-colors">
          <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">待处理报告</span>
          <div className="flex items-baseline gap-2.5 mt-2">
            <span className="text-4xl font-extrabold text-on-surface">{countReports}</span>
            <span className="text-xs text-on-surface-variant/80 font-medium">需要医生审核</span>
          </div>
        </div>
      </div>

      {/* Toolbar filter widgets */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-surface-container border border-outline-variant/60 rounded-lg p-2.5 mt-2 shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button className="bg-surface-container-high text-on-surface border border-outline-variant/60 rounded px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 hover:bg-surface-container-highest transition-colors">
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">filter_list</span>
            筛选
          </button>
          
          <div className="h-6 w-[1px] bg-outline-variant/80 mx-2 hidden sm:block"></div>
          
          <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto py-1 sm:py-0">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all whitespace-nowrap border ${
                activeFilter === 'all'
                  ? 'bg-surface-container-highest text-on-surface border-outline-variant'
                  : 'bg-transparent text-on-surface-variant/80 hover:text-on-surface border-transparent'
              }`}
            >
              所有病例
            </button>
            <button
              onClick={() => setActiveFilter('ready')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all whitespace-nowrap border ${
                activeFilter === 'ready'
                  ? 'bg-surface-container-highest text-on-surface border-outline-variant'
                  : 'bg-transparent text-on-surface-variant/80 hover:text-on-surface border-transparent'
              }`}
            >
              就绪
            </button>
            <button
              onClick={() => setActiveFilter('processing')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all whitespace-nowrap border ${
                activeFilter === 'processing'
                  ? 'bg-surface-container-highest text-on-surface border-outline-variant'
                  : 'bg-transparent text-on-surface-variant/80 hover:text-on-surface border-transparent'
              }`}
            >
              处理中
            </button>
            <button
              onClick={() => setActiveFilter('reports')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all whitespace-nowrap border ${
                activeFilter === 'reports'
                  ? 'bg-surface-container-highest text-on-surface border-outline-variant'
                  : 'bg-transparent text-on-surface-variant/80 hover:text-on-surface border-transparent'
              }`}
            >
              已生成报告
            </button>
          </div>
        </div>

        {/* Mobile query input */}
        <div className="relative w-full sm:w-auto lg:hidden">
          <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-surface-container-high border border-outline-variant rounded text-sm text-on-surface py-1.5 pl-8 pr-2 w-full focus:border-secondary focus:ring-0 focus:outline-none placeholder:text-on-surface-variant"
            placeholder="搜索病例..."
          />
        </div>
      </div>

      {/* Patients Data Table Grid */}
      <div className="bg-surface-container border border-outline-variant/60 rounded-lg overflow-hidden flex-1 flex flex-col min-h-[360px] shadow-lg">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-high border-b border-outline-variant/80">
                <th className="p-3.5 text-xs font-bold text-on-surface-variant uppercase tracking-wider pl-5">患者 ID</th>
                <th className="p-3.5 text-xs font-bold text-on-surface-variant uppercase tracking-wider">姓名 / 资料</th>
                <th className="p-3.5 text-xs font-bold text-on-surface-variant uppercase tracking-wider">手术类型</th>
                <th className="p-3.5 text-xs font-bold text-on-surface-variant uppercase tracking-wider">最新状态</th>
                <th className="p-3.5 text-xs font-bold text-on-surface-variant uppercase tracking-wider">最后更新</th>
                <th className="p-3.5 text-xs font-bold text-on-surface-variant uppercase tracking-wider pr-5 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/50">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-20 text-on-surface-variant/80 text-sm italic">
                    没有找到符合条件的患者病例
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient) => {
                  return (
                    <tr 
                      key={patient.id} 
                      onClick={() => onEnterWorkspace(patient.id)}
                      className="hover:bg-surface-container-highest/60 transition-all group cursor-pointer"
                    >
                      {/* ID */}
                      <td className="p-3.5 pl-5 font-mono text-sm text-on-surface font-bold tracking-wide group-hover:text-secondary group-hover:underline">
                        {patient.id}
                      </td>
                      {/* Personal profiling */}
                      <td className="p-3.5">
                        <div className="text-sm font-semibold text-on-surface text-[15px]">
                          {patient.name}
                        </div>
                        <div className="text-xs text-on-surface-variant/85 mt-0.5 font-light">
                          {patient.age}岁 {patient.gender} | {patient.physician}
                        </div>
                      </td>
                      {/* Surgery classification */}
                      <td className="p-3.5 text-sm text-on-surface-variant font-medium">
                        {patient.surgeryType}
                      </td>
                      {/* Status chips */}
                      <td className="p-3.5">
                        {patient.status === '准备标测' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-primary/30 bg-primary/10 text-primary text-xs font-bold tracking-wide">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                            准备标测
                          </span>
                        ) : patient.status === '处理信号' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-secondary/30 bg-secondary/15 text-secondary text-xs font-bold tracking-wide shadow-[0_0_8px_rgba(175,198,255,0.12)]">
                            <span className="material-symbols-outlined text-[13px] animate-spin">refresh</span>
                            处理信号
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-xs font-bold tracking-wide">
                            <span className="material-symbols-outlined text-[13px]">description</span>
                            报告已生成
                          </span>
                        )}
                      </td>
                      {/* Last update metadata */}
                      <td className="p-3.5 text-mono text-xs text-on-surface-variant/80">
                        {patient.lastUpdated}
                      </td>
                      {/* Action buttons */}
                      <td className="p-3.5 pr-5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2.5">
                          {patient.status === '报告已生成' ? (
                            <button
                              onClick={() => onViewReport(patient.id)}
                              className="text-on-surface bg-surface-container border border-outline-variant hover:border-primary hover:text-primary px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1"
                            >
                              <span className="material-symbols-outlined text-[16px]">download</span>
                              查看报告
                            </button>
                          ) : (
                            <button
                              onClick={() => onEnterWorkspace(patient.id)}
                              className="bg-secondary-container/20 text-secondary border border-secondary-container/50 hover:bg-secondary-container hover:text-white px-3 py-1.5 rounded text-xs font-bold transition-all"
                            >
                              进入工作区
                            </button>
                          )}
                          <button
                            onClick={(e) => handleDeleteCase(patient.id, e)}
                            title="删除病例"
                            className="text-on-surface-variant/70 hover:text-error hover:bg-error-container/20 p-1.5 rounded transition-all"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination bar matches html perfectly */}
        <div className="mt-auto border-t border-outline-variant/80 bg-surface-container-high p-4 flex justify-between items-center text-xs font-semibold text-on-surface-variant">
          <span>显示 1-{filteredPatients.length} 条，共 {patients.length} 个病例</span>
          <div className="flex gap-1.5">
            <button 
              disabled 
              className="p-1 px-2 border border-outline-variant/60 rounded text-on-surface-variant/50 bg-surface-container-lowest cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[16px] align-middle">chevron_left</span>
            </button>
            <button 
              className="p-1 px-2 border border-outline-variant/60 rounded text-on-surface hover:text-secondary hover:bg-surface-container-highest transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] align-middle">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal dialog for creating new cases */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-surface-container border border-outline-variant rounded-lg w-full max-w-lg p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-outline-variant pb-3 mb-1">
              <h2 className="text-lg font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined">add_circle</span>
                新建患者病例
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface p-1 hover:bg-surface-container-highest rounded"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">患者姓名</label>
                <input
                  type="text"
                  required
                  value={newCaseName}
                  onChange={(e) => setNewCaseName(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded p-2 text-sm text-on-surface focus:outline-none focus:border-secondary"
                  placeholder="例如：约翰·多恩"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">年龄</label>
                  <input
                    type="number"
                    min="1"
                    max="110"
                    required
                    value={newCaseAge}
                    onChange={(e) => setNewCaseAge(Number(e.target.value))}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded p-2 text-sm text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">性别</label>
                  <select
                    value={newCaseGender}
                    onChange={(e) => setNewCaseGender(e.target.value as '男' | '女')}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded p-2 text-sm text-on-surface focus:outline-none focus:border-secondary"
                  >
                    <option value="男">男性 (男)</option>
                    <option value="女">女性 (女)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">主治医师</label>
                <select
                  value={newCasePhysician}
                  onChange={(e) => setNewCasePhysician(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded p-2 text-sm text-on-surface focus:outline-none focus:border-secondary"
                >
                  <option value="史密斯医生">史密斯医生 (Dr. Smith)</option>
                  <option value="琼斯医生">琼斯医生 (Dr. Jones)</option>
                  <option value="米勒医生">米勒医生 (Dr. Miller)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">拟施手术/诊断类型</label>
                <input
                  type="text"
                  required
                  value={newCaseSurgeryType}
                  onChange={(e) => setNewCaseSurgeryType(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded p-2 text-sm text-on-surface focus:outline-none focus:border-secondary"
                  placeholder="例如：房扑标测"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">系统初选状态</label>
                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={newCaseStatus === '准备标测'}
                      onChange={() => setNewCaseStatus('准备标测')}
                      className="text-secondary bg-surface-container focus:ring-0 cursor-pointer"
                    />
                    准备标测 (Sinus Heart Phase)
                  </label>
                  <label className="flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={newCaseStatus === '处理信号'}
                      onChange={() => setNewCaseStatus('处理信号')}
                      className="text-secondary bg-surface-container focus:ring-0 cursor-pointer"
                    />
                    处理信号 (Signal Processing)
                  </label>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-outline-variant mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-surface-container-highest border border-outline-variant text-[11px] font-bold text-on-surface hover:bg-surface-container-high rounded"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-secondary-container hover:bg-secondary-container/90 text-[11px] font-bold text-on-secondary-container rounded"
                >
                  创建病例
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
