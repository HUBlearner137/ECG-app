import React from 'react';

interface NavbarProps {
  currentView: 'cases' | 'workspace' | 'siglab' | 'report';
  setView: (view: 'cases' | 'workspace' | 'siglab' | 'report') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedPatientId?: string;
}

export default function Navbar({
  currentView,
  setView,
  searchQuery,
  setSearchQuery,
  selectedPatientId
}: NavbarProps) {
  return (
    <header className="bg-background border-b border-outline-variant flex justify-between items-center w-full px-6 h-16 shrink-0 z-50 relative sticky top-0">
      <div className="flex items-center gap-8">
        <div 
          onClick={() => setView('cases')}
          className="text-headline-sm font-headline-sm font-bold text-primary tracking-tight flex items-center gap-2 cursor-pointer hover:opacity-90 select-none"
        >
          <span className="material-symbols-outlined font-bold text-secondary text-2xl">monitor_heart</span>
          EP-LOCATE PRECISION
        </div>
        <nav className="hidden md:flex items-center gap-6 h-full mt-1">
          <button
            onClick={() => setView('cases')}
            className={`pb-1 text-sm font-semibold select-all select-none transition-all duration-150 relative h-16 flex items-center ${
              currentView === 'cases'
                ? 'text-primary border-b-2 border-primary font-bold opacity-100'
                : 'text-on-surface-variant hover:text-primary opacity-85'
            }`}
          >
            病例管理
          </button>
          
          <button
            onClick={() => {
              if (selectedPatientId) {
                setView('workspace');
              } else {
                alert('请先选择或进入一个病例工作区！');
              }
            }}
            className={`pb-1 text-sm font-semibold select-none transition-all duration-150 relative h-16 flex items-center ${
              currentView === 'workspace'
                ? 'text-primary border-b-2 border-primary font-bold opacity-100'
                : 'text-on-surface-variant hover:text-primary opacity-85'
            }`}
          >
            3D 工作区
          </button>
          
          <button
            onClick={() => {
              setView('siglab');
            }}
            className={`pb-1 text-sm font-semibold select-none transition-all duration-150 relative h-16 flex items-center ${
              currentView === 'siglab'
                ? 'text-primary border-b-2 border-primary font-bold opacity-100'
                : 'text-on-surface-variant hover:text-primary opacity-85'
            }`}
          >
            信号实验室
          </button>
          
          <button
            onClick={() => {
              if (selectedPatientId) {
                setView('report');
              } else {
                alert('请先选择或生成一个病例的报告！');
              }
            }}
            className={`pb-1 text-sm font-semibold select-none transition-all duration-150 relative h-16 flex items-center ${
              currentView === 'report'
                ? 'text-primary border-b-2 border-primary font-bold opacity-100'
                : 'text-on-surface-variant hover:text-primary opacity-85'
            }`}
          >
            报告
          </button>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        {currentView === 'cases' && (
          <div className="relative hidden lg:block select-none">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-base">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-surface-container-high border border-outline-variant rounded text-sm text-on-surface py-1.5 pl-8 pr-3 focus:border-secondary focus:ring-0 focus:outline-none w-64 placeholder:text-on-surface-variant/70 placeholder:text-xs"
              placeholder="搜索患者 ID, 姓名, 医生..."
            />
          </div>
        )}
        
        <button 
          title="系统设置"
          className="text-on-surface-variant hover:text-primary transition-colors p-1.5 hover:bg-surface-container rounded"
        >
          <span className="material-symbols-outlined text-lg">settings</span>
        </button>

        <button 
          title="账户信息"
          className="text-on-surface-variant hover:text-primary transition-colors p-1.5 hover:bg-surface-container rounded"
        >
          <span className="material-symbols-outlined text-lg">account_circle</span>
        </button>

        <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant select-none">
          <img 
            alt="Physician Profile" 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAm9Acdu_MF2cioeo6YTWB8glSVnlaEMBG9dLFAjeRBHZCy9mZrlZFIW6X9PWjIBubyHZke77tuPI95iBVUMw8tJdPf1sypDBewa9IzcYNK2pp1f9za07nEm1K9y4yoZjvRwL8wLcDX1bE-e0uTQV84-i0i00p-zALMDhitGzFguqKzPIgT1GUN_emLyOamrcrs79RB4_YJ9-09cJOoxyeMH4QcCsIGGVyV58TZPCNUGVXUL_r3L1o8CdKx2eszmQrsO5W37FDkN6o"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </header>
  );
}
