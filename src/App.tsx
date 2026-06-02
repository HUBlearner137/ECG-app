/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { INITIAL_PATIENTS } from './data';
import { PatientCase } from './types';
import Navbar from './components/Navbar';
import CaseManagement from './components/CaseManagement';
import Workspace3D from './components/Workspace3D';
import SignalLab from './components/SignalLab';
import ReportView from './components/ReportView';

export default function App() {
  const [patients, setPatients] = useState<PatientCase[]>(INITIAL_PATIENTS);
  const [currentView, setView] = useState<'cases' | 'workspace' | 'siglab' | 'report'>('cases');
  const [selectedPatientId, setSelectedPatientId] = useState<string>("8829-X");
  const [searchQuery, setSearchQuery] = useState<string>('');

  const activePatient = patients.find(p => p.id === selectedPatientId);

  const handleEnterWorkspace = (id: string) => {
    setSelectedPatientId(id);
    setView('workspace');
  };

  const handleViewReport = (id: string) => {
    setSelectedPatientId(id);
    setView('report');
  };

  return (
    <div className="bg-background text-on-surface min-h-screen flex flex-col font-sans overflow-x-hidden">
      {/* Universal responsive Navigation bar */}
      <Navbar
        currentView={currentView}
        setView={setView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedPatientId={selectedPatientId}
      />

      {/* Primary view routers */}
      {currentView === 'cases' && (
        <CaseManagement
          patients={patients}
          setPatients={setPatients}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onEnterWorkspace={handleEnterWorkspace}
          onViewReport={handleViewReport}
        />
      )}

      {currentView === 'workspace' && (
        <Workspace3D
          patient={activePatient}
          onExit={() => setView('cases')}
          onGoToReport={() => setView('report')}
        />
      )}

      {currentView === 'siglab' && (
        <SignalLab
          patient={activePatient}
          onExit={() => setView('cases')}
        />
      )}

      {currentView === 'report' && (
        <ReportView
          patient={activePatient}
          onExit={() => setView('cases')}
        />
      )}
    </div>
  );
}
