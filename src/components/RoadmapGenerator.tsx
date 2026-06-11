import React, { useState } from 'react';
import { 
  Map, 
  Sparkles, 
  Check, 
  Circle, 
  ChevronDown, 
  ChevronUp, 
  RefreshCw, 
  CheckCircle,
  HelpCircle,
  Layers,
  Award
} from 'lucide-react';
import { CareerRoadmap, RoadmapMilestone, RoadmapTopic } from '../types';

interface RoadmapGeneratorProps {
  onGenerateRoadmap: (role: string) => Promise<CareerRoadmap>;
  activeRoadmap: CareerRoadmap | null;
  onToggleTopic: (roadmapId: string, milestoneId: string, topicId: string) => void;
  roadmapsHistory: CareerRoadmap[];
  onSelectRoadmap: (roadmap: CareerRoadmap) => void;
}

export default function RoadmapGenerator({
  onGenerateRoadmap,
  activeRoadmap,
  onToggleTopic,
  roadmapsHistory,
  onSelectRoadmap
}: RoadmapGeneratorProps) {
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedMilestones, setExpandedMilestones] = useState<Record<string, boolean>>({
    'm1': true, // Auto expand month 1
    'ms-0': true
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim()) return;
    setIsLoading(true);
    try {
      await onGenerateRoadmap(targetRole.trim());
    } catch (err) {
      console.error(err);
      alert("Failed to plan learning curriculum using Gemini.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMilestoneExpand = (id: string) => {
    setExpandedMilestones(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Progress metrics calculation
  const getRoadmapProgress = (roadmap?: CareerRoadmap | null) => {
    if (!roadmap) return { percent: 0, checked: 0, total: 0 };
    let checked = 0;
    let total = 0;
    roadmap.milestones.forEach(m => {
      m.topics.forEach(t => {
        total++;
        if (t.completed) checked++;
      });
    });
    return {
      percent: total > 0 ? Math.round((checked / total) * 100) : 0,
      checked,
      total
    };
  };

  const progress = getRoadmapProgress(activeRoadmap);

  return (
    <div id="roadmap-generator-workspace" className="max-w-4xl mx-auto space-y-8">
      
      {/* Header Panel */}
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Map className="w-6 h-6 text-blue-600" /> AI Learning Roadmap Generator
        </h1>
        <p className="text-xs text-slate-500 font-sans">Formulate hyper-focused monthly developer roadmaps optimized around your actual career paths</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Config Panel */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Roadmap Target Builder</h2>
          
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-500 font-bold block">Objective Role Title</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Spring Boot + Angular Developer"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition font-sans"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Example Career suggestions</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["QA Automation Engineer", "MERN Stack Developer", "Cloud Solutions Architect", "Machine Learning Specialist"].map((s) => (
                  <button
                    key={s}
                    id={`roadmap-preset-${s.replace(/\s+/g, '-')}`}
                    type="button"
                    onClick={() => setTargetRole(s)}
                    className="text-[10px] text-slate-600 bg-slate-50 border border-slate-200 py-1.5 px-2.5 rounded-lg hover:border-blue-500 hover:text-blue-600 transition cursor-pointer font-sans"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              id="btn-trigger-roadmap-builder"
              disabled={isLoading || !targetRole.trim()}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-4 rounded-xl text-xs tracking-wider uppercase transition cursor-pointer shadow-md shadow-blue-500/10"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="animate-spin w-4 h-4" /> Generating Roadmap phases...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-yellow-300" /> Assemble Curriculum path
                </>
              )}
            </button>
          </form>

          {roadmapsHistory.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-widest">Active Roadmap History</span>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {roadmapsHistory.map((item) => (
                  <button
                    key={item.id}
                    id={`roadmap-hist-btn-${item.id}`}
                    onClick={() => onSelectRoadmap(item)}
                    className={`w-full text-left text-xs p-2.5 rounded-xl border flex justify-between items-center transition ${activeRoadmap?.id === item.id ? 'border-blue-500 bg-blue-50/20 text-blue-800 font-bold' : 'border-slate-100 bg-slate-50/50 hover:bg-slate-100/50 text-slate-700'}`}
                  >
                    <span className="truncate max-w-[150px]">{item.targetRole}</span>
                    <span className="text-[10px] text-slate-400">
                      {getRoadmapProgress(item).percent}% Done
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right timeline details */}
        <div className="lg:col-span-8 space-y-6">
          {activeRoadmap ? (
            <div id="roadmap-curriculum-panel" className="space-y-6">
              
              {/* Overall Progress Banner */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-6">
                <div className="space-y-1 text-center sm:text-left">
                  <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">Verified path</span>
                  <h3 className="text-base font-extrabold text-slate-900 mt-1">{activeRoadmap.targetRole} Study Curriculum</h3>
                  <p className="text-xs text-slate-500">{progress.checked} out of {progress.total} concepts cleared</p>
                </div>

                {/* Progress Circle Visual */}
                <div className="relative w-20 h-20 flex items-center justify-center bg-slate-50 rounded-full border border-slate-100">
                  <span className="text-xl font-black text-slate-800">{progress.percent}%</span>
                  <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        className="text-slate-100"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="transparent"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        className="text-emerald-500 transition-all duration-500"
                        strokeWidth="3.5"
                        strokeDasharray={226}
                        strokeDashoffset={226 - (226 * progress.percent) / 100}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Milestone Expandable months cards */}
              <div className="space-y-3">
                {activeRoadmap.milestones.map((ms, index) => {
                  const msProgress = ms.topics.filter(t => t.completed).length;
                  const msTotal = ms.topics.length;
                  const msPercent = msTotal > 0 ? Math.round((msProgress / msTotal) * 100) : 0;
                  const isExpanded = !!expandedMilestones[ms.id];

                  return (
                    <div 
                      key={ms.id} 
                      id={`milestone-card-${ms.id}`}
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
                    >
                      {/* Milestone Header */}
                      <div 
                        onClick={() => toggleMilestoneExpand(ms.id)}
                        className="flex items-center justify-between p-5 hover:bg-slate-50/50 transition cursor-pointer select-none border-b border-transparent"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-2.5 rounded-xl border flex items-center justify-center font-bold text-xs h-10 w-10 ${msPercent === 100 ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-slate-50 border-slate-150 text-slate-700'}`}>
                            {msPercent === 100 ? <CheckCircle className="w-5 h-5 stroke-[2.5]" /> : `M${index + 1}`}
                          </div>
                          <div>
                            <h4 className="text-sm font-extrabold text-slate-800">{ms.title}</h4>
                            <p className="text-xs text-slate-400">
                              {ms.duration} • {msProgress} of {msTotal} items cleared ({msPercent}%)
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* Inner small progress capsule */}
                          <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden hidden sm:block">
                            <div className="bg-blue-600 h-full" style={{ width: `${msPercent}%` }} />
                          </div>
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </div>
                      </div>

                      {/* Expandable topics checkbox checklist */}
                      {isExpanded && (
                        <div className="p-5 border-t border-slate-100/80 bg-slate-50/20 space-y-2.5">
                          {ms.topics.map((top) => (
                            <div
                              key={top.id}
                              id={`topic-item-${top.id}`}
                              onClick={() => onToggleTopic(activeRoadmap.id, ms.id, top.id)}
                              className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer select-none transition leading-relaxed ${top.completed ? 'bg-emerald-50/30 border-emerald-100 text-slate-400 line-through' : 'bg-white border-slate-150 text-slate-700 hover:border-slate-350'}`}
                            >
                              <div className={`mt-0.5 h-4.5 w-4.5 rounded-md border flex items-center justify-center flex-shrink-0 transition ${top.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'}`}>
                                {top.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </div>
                              <span className="font-sans font-medium">{top.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>
          ) : (
            <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl h-80 flex flex-col justify-center items-center text-slate-400 p-8 text-center space-y-4">
              <Layers className="w-12 h-12 text-slate-300" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-700">Course Path Simulator</h3>
                <p className="text-xs text-slate-400 max-w-sm">Build a customized monthly professional roadmap targeted around your unique technical objectives.</p>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
