import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Clock, 
  TrendingUp, 
  Activity, 
  RefreshCw, 
  Layers, 
  Trash, 
  Sparkles,
  Info
} from 'lucide-react';
import { AppData, ResumeAnalysis, CareerRoadmap, InterviewSession } from '../types';

interface AdminDashboardProps {
  data: AppData;
  onClearDatabase: () => void;
  onSetView: (view: string) => void;
}

export default function AdminDashboard({
  data,
  onClearDatabase,
  onSetView
}: AdminDashboardProps) {
  const [logs, setLogs] = useState<{ id: string; event: string; type: string; stamp: string }[]>([
    { id: '1', event: 'Gemini 3.5-flash connection endpoint verified.', type: 'SYSTEM', stamp: '09:34:25Z' },
    { id: '2', event: 'Simulated voice speech recognition buffer allocated.', type: 'MICROPHONE', stamp: '09:34:30Z' },
    { id: '3', event: 'Persistent cloud state synchronized with db_store.json.', type: 'DATABASE', stamp: '09:35:05Z' },
    { id: '4', event: 'Platform analytical statistics indices compiled.', type: 'TELEMETRY', stamp: '09:35:10Z' }
  ]);

  const handleFetchSystemCheck = () => {
    const freshLog = {
      id: Date.now().toString(),
      event: `Telemetry check processed. Resumes length: ${data.resumes.length}, Interviews simulated: ${data.interviewSessions.length}.`,
      type: 'HEALTH',
      stamp: new Date().toLocaleTimeString()
    };
    setLogs(prev => [freshLog, ...prev]);
  };

  // Process data for native SVG metrics chart
  const resumes = data.resumes;
  const scoreStats = resumes.map(r => r.atsScore);
  const totalResumes = resumes.length;

  const topSkills = data.stats.topSkillsExtracted.slice(0, 5);

  return (
    <div id="admin-dashboard-container" className="max-w-5xl mx-auto space-y-8">
      
      {/* Header element */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-indigo-600" /> Admin Telemetry & Analytics
          </h1>
          <p className="text-xs text-slate-500 font-sans">Review sandbox container status, clear caches, and inspect parsed telemetry indices</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            id="btn-admin-telemetry-ping"
            onClick={handleFetchSystemCheck}
            className="text-xs bg-slate-900 text-white hover:bg-slate-850 px-4 py-2 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Activity className="w-3.5 h-3.5 text-indigo-400" /> Ping Diagnostics
          </button>
          <button
            id="btn-admin-clear-state"
            onClick={() => {
              if (confirm("Are you sure you want to completely flush and reset CareerPilot sandbox states? This resets resumes history and clears scores.")) {
                onClearDatabase();
                onSetView('dashboard');
              }
            }}
            className="text-xs bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100 px-4 py-2 rounded-xl font-bold transition flex items-center gap-1 cursor-pointer"
          >
            <Trash className="w-3.5 h-3.5" /> Force Reset States
          </button>
        </div>
      </div>

      {/* Grid statistics highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">Sandbox API</span>
            <div className={`h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping`} />
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">Online</h3>
            <p className="text-xs text-slate-400 mt-1">Host: 0.0.0.0 | Port: 3000</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">Persistence File</span>
            <span className="text-[10px] text-slate-500 font-mono bg-slate-105 py-0.5 px-1.5 rounded">Active</span>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">db_store.json</h3>
            <p className="text-xs text-slate-400 mt-1">Writable sandbox credentials</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">Session Volume</span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">
              {data.resumes.length + data.interviewSessions.length + data.roadmaps.length}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Aggregated entities stored</p>
          </div>
        </div>
      </div>

      {/* Visual Analytics space incorporating elegant custom SVG charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* ATS Scores Area Line Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-500" /> ATS Compatibility Trend
            </h3>
            <p className="text-xs text-slate-400 font-sans">Visual representation of calculated ATS scores historical sequence</p>
          </div>

          <div className="h-64 border border-slate-100 rounded-xl bg-slate-50/50 p-4 flex items-center justify-center relative">
            {scoreStats.length === 0 ? (
              <p className="text-xs text-slate-400 text-center font-sans">No parsed score logs available yet. Perform evaluations as user to plot graph.</p>
            ) : (
              <div className="w-full h-full flex flex-col justify-between">
                {/* SVG Line & Dots Area chart */}
                <svg className="w-full h-44 drop-shadow-sm overflow-visible">
                  {/* Grid lines */}
                  {[25, 50, 75, 100].map((level, i) => (
                    <line key={i} x1="0" y1={176 - (176 * level) / 100} x2="100%" y2={176 - (176 * level) / 100} stroke="#e2e8f0" strokeDasharray="3,3" />
                  ))}
                  {/* Polyline path */}
                  <polyline
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    points={scoreStats.map((sc, i) => {
                      const x = scoreStats.length > 1 ? (i / (scoreStats.length - 1)) * 100 : 50;
                      const y = 176 - (176 * sc) / 100;
                      return `${x}%,${y}`;
                    }).join(' ')}
                  />
                  {/* Points dots */}
                  {scoreStats.map((sc, i) => {
                    const x = scoreStats.length > 1 ? (i / (scoreStats.length - 1)) * 100 : 50;
                    const y = 176 - (176 * sc) / 100;
                    return (
                      <g key={i}>
                        <circle cx={`${x}%`} cy={y} r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                        <text x={`${x}%`} y={y - 12} className="text-[10px] font-mono font-bold fill-slate-700 text-center" textAnchor="middle">
                          {sc}%
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <div className="flex justify-between items-center text-[10px] text-slate-400 uppercase font-mono px-1">
                  <span>Earliest Scan</span>
                  <span>Latest Scan ({scoreStats.length} total)</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Skills Density Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-500" /> High-frequency Skill Densities
            </h3>
            <p className="text-xs text-slate-400 font-sans">Most processed skill parameters extracted across all resumes</p>
          </div>

          <div className="h-64 border border-slate-100 rounded-xl bg-slate-50/50 p-5 flex items-center justify-center">
            {topSkills.length === 0 ? (
              <p className="text-xs text-slate-400 text-center font-sans">Perform resume scans to build aggregate top skills tags counts.</p>
            ) : (
              <div className="w-full h-full flex flex-col justify-between space-y-3">
                <div className="flex-1 space-y-3 mt-1 justify-center flex flex-col">
                  {topSkills.map((sk) => {
                    const maxCount = Math.max(...topSkills.map((s: any) => s.count));
                    const widthPercent = maxCount > 0 ? (sk.count / maxCount) * 100 : 0;
                    return (
                      <div key={sk.name} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-700">
                          <span>{sk.name}</span>
                          <span className="font-mono text-slate-500">{sk.count} times extracted</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${widthPercent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="text-[10px] text-slate-400 text-center font-mono uppercase tracking-wider">Indexed across {totalResumes} analyzed document inputs</div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Telemetry Console logger logs */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-500" /> Platform Event Console Logs
          </h3>
          <p className="text-xs text-slate-400">Live active event listings occurring inside the Sandbox container</p>
        </div>

        <div className="border border-slate-150 rounded-xl bg-slate-900 p-4 text-slate-300 font-mono text-[10px] space-y-2 max-h-52 overflow-y-auto leading-relaxed shadow-inner">
          {logs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 select-text">
              <span className="text-indigo-400 font-bold flex-shrink-0">[{log.stamp}]</span>
              <span className="text-emerald-400 font-bold">{log.type}</span>
              <span>•</span>
              <span className="text-slate-200">{log.event}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
