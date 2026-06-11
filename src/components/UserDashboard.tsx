import React, { useState } from 'react';
import { 
  FileText, 
  Award, 
  Map, 
  MessageSquare, 
  TrendingUp, 
  Trash, 
  Eye, 
  ChevronRight, 
  Briefcase,
  Layers,
  Sparkles
} from 'lucide-react';
import { AppData, ResumeAnalysis, CareerRoadmap, InterviewSession } from '../types';

interface UserDashboardProps {
  data: AppData;
  onSetView: (view: string) => void;
  onSelectResume: (resume: ResumeAnalysis) => void;
  onDeleteResume: (id: string) => void;
  onSelectRoadmap: (roadmap: CareerRoadmap) => void;
  onSelectInterviewSession: (session: InterviewSession) => void;
}

export default function UserDashboard({
  data,
  onSetView,
  onSelectResume,
  onDeleteResume,
  onSelectRoadmap,
  onSelectInterviewSession
}: UserDashboardProps) {
  const [skillSearch, setSkillSearch] = useState('');

  // Derived stats
  const totalAnalyzedResumes = data.resumes.length;
  const avgAtsScore = totalAnalyzedResumes > 0
    ? Math.round(data.resumes.reduce((sum, r) => sum + r.atsScore, 0) / totalAnalyzedResumes)
    : 0;

  const totalInterviewsSimulated = data.interviewSessions.length;
  const highestInterviewScore = data.interviewSessions.length > 0
    ? Math.max(...data.interviewSessions.map(s => s.overallScore || 0))
    : 0;

  // Flatten and count unique skills
  const skillsCountMap: Record<string, number> = {};
  data.resumes.forEach(r => {
    r.extractedSkills.forEach(s => {
      const canonical = s.trim();
      if (canonical) {
        skillsCountMap[canonical] = (skillsCountMap[canonical] || 0) + 1;
      }
    });
  });

  const skillsList = Object.entries(skillsCountMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const filteredSkills = skillsList.filter(sk => 
    sk.name.toLowerCase().includes(skillSearch.toLowerCase())
  );

  const activeRoadmap = data.roadmaps[data.roadmaps.length - 1];

  // Map progress calculation
  const getRoadmapProgress = (roadmap?: CareerRoadmap) => {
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
    <div id="user-dashboard-root" className="space-y-8 max-w-6xl mx-auto">
      {/* Upper Welcome and Dashboard Pitch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 border border-slate-800 p-8 rounded-2xl text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-500/15 text-blue-300 py-1.5 px-3 rounded-full text-xs font-semibold tracking-wider uppercase border border-blue-500/30">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Professional Pilot Space
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Welcome back, {data.profile?.name || "Pratyush Manivansh"}
          </h1>
          <p className="text-xs font-bold text-blue-300 font-sans uppercase tracking-wider">
            {data.profile?.title || "Full Stack Web Developer"}
          </p>
          <p className="text-slate-400 max-w-xl text-sm leading-relaxed">
            Optimize your application materials, execute granular Mock technical rounds, extract matching industry vacancies, and formulate AI-powered learning paths.
          </p>
        </div>
        <div className="flex gap-4 relative z-10">
          <button 
            id="btn-quick-analyze"
            onClick={() => onSetView('resume')}
            className="bg-blue-600 hover:bg-blue-700 text-white transition px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-900/30 font-sans"
          >
            <FileText className="w-4 h-4" /> Analyze Resume
          </button>
          <button 
            id="btn-quick-interview"
            onClick={() => onSetView('interview')}
            className="bg-slate-800 hover:bg-slate-700 text-white transition px-5 py-3 rounded-xl text-sm font-semibold border border-slate-700 flex items-center gap-2 cursor-pointer font-sans"
          >
            <Award className="w-4 h-4 text-emerald-400" /> Host Interview
          </button>
        </div>
      </div>

      {/* Grid of Key Performance indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 hover:border-slate-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-450 uppercase tracking-widest block">Resumes Analyzed</span>
            <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">{totalAnalyzedResumes}</h3>
            <p className="text-xs text-slate-450 mt-1">Stored history items</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 hover:border-slate-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-455 uppercase tracking-widest block">Average ATS Score</span>
            <div className="bg-amber-50 p-2.5 rounded-xl text-amber-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">
              {avgAtsScore}%
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`h-2 w-2 rounded-full ${avgAtsScore >= 75 ? 'bg-emerald-500' : avgAtsScore >= 50 ? 'bg-amber-400' : 'bg-rose-400'}`} />
              <p className="text-xs text-slate-400">Target safe threshold: 75%</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 hover:border-slate-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-455 uppercase tracking-widest block">Mock Iterations</span>
            <div className="bg-emerald-50 p-2.5 rounded-xl text-emerald-600">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">{totalInterviewsSimulated}</h3>
            <p className="text-xs text-slate-400 mt-1">Simulated assessments</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 hover:border-slate-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-455 uppercase tracking-widest block">Highest Scoring Mock</span>
            <div className="bg-violet-50 p-2.5 rounded-xl text-violet-600">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">
              {highestInterviewScore > 0 ? `${highestInterviewScore}%` : 'N/A'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Peak response score</p>
          </div>
        </div>
      </div>

      {/* Main Content Layout splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns - Resumes & Roadmaps overview */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Resumes Block */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" /> Career Resumes History
                </h2>
                <p className="text-xs text-slate-500">View and track optimization logs</p>
              </div>
              <button 
                id="btn-lnk-new-resume"
                onClick={() => onSetView('resume')}
                className="text-xs text-blue-600 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Scan New <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {data.resumes.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400 space-y-3">
                <FileText className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-sm">No resumes parsed yet. Upload your career file or paste details to run calculations!</p>
                <button
                  id="btn-dashboard-start-resume"
                  onClick={() => onSetView('resume')}
                  className="text-xs text-blue-600 font-bold bg-blue-50 py-2 px-4 rounded-lg hover:bg-blue-100 transition cursor-pointer"
                >
                  Start First Evaluation
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {data.resumes.map((res) => (
                  <div 
                    key={res.id} 
                    id={`resume-item-${res.id}`}
                    className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 hover:bg-slate-100/50 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-2 rounded-lg border border-slate-100 text-slate-600 shadow-sm">
                        <FileText className="w-5 h-5 text-slate-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800 line-clamp-1">{res.fileName || "PastedResume.txt"}</h4>
                        <p className="text-xs text-slate-400">
                          {new Date(res.timestamp).toLocaleDateString()} • {res.extractedSkills.length} skills parsed
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className={`text-sm font-bold ${res.atsScore >= 75 ? 'text-emerald-600' : res.atsScore >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                          {res.atsScore}% ATS
                        </div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Score</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          id={`btn-view-resume-${res.id}`}
                          onClick={() => onSelectResume(res)}
                          title="View Analysis"
                          className="bg-white text-slate-600 hover:text-slate-900 p-2 rounded-lg border border-slate-200 shadow-sm hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`btn-delete-resume-${res.id}`}
                          onClick={() => onDeleteResume(res.id)}
                          title="Delete"
                          className="bg-white text-rose-500 hover:text-rose-700 p-2 rounded-lg border border-slate-200 shadow-sm hover:bg-slate-50 cursor-pointer"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Learning Roadmaps */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Map className="w-5 h-5 text-blue-600" /> Active learning roadmap
                </h2>
                <p className="text-xs text-slate-500">Track and checkbox milestones</p>
              </div>
              <button 
                id="btn-lnk-new-road"
                onClick={() => onSetView('roadmap')}
                className="text-xs text-blue-600 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Plan Roadmap <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {activeRoadmap ? (
              <div id="active-roadmap-preview-card" className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Goal Tracker</span>
                    <h3 className="text-base font-bold text-slate-800 mt-1">{activeRoadmap.targetRole}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-800">{progress.percent}%</span>
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Total progress</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-xs text-slate-500 pt-1">
                  <span>{progress.checked} / {progress.total} Checklist topics completed</span>
                  <button 
                    id="btn-continue-roadmap"
                    onClick={() => onSelectRoadmap(activeRoadmap)}
                    className="text-blue-600 hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    Open Roadmap View <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400 space-y-3">
                <Map className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-sm">No structured roadmap compiled yet. Choose your goal title and generate a path!</p>
                <button
                  id="btn-start-road-dashboard"
                  onClick={() => onSetView('roadmap')}
                  className="text-xs text-blue-600 font-bold bg-blue-50 py-2 px-4 rounded-lg hover:bg-blue-100 transition cursor-pointer"
                >
                  Generate Dynamic Roadmap
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Right Column - Skills Cloud Profile & Quick prompts helper */}
        <div className="space-y-8">
          
          {/* Skills Radar Block */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-600" /> Stack Skill Cloud
              </h2>
              <p className="text-xs text-slate-500">Indexed skills from analyzed resumes</p>
            </div>

            {/* Keyword filter search */}
            <input 
              type="text" 
              id="skill-search-input"
              placeholder="Filter skills..."
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
            />

            {skillsList.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No skills registered. Upload resumes to fill your skills database automatically.</p>
            ) : filteredSkills.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No matching skills found.</p>
            ) : (
              <div id="skills-tag-cloud" className="flex flex-wrap gap-2">
                {filteredSkills.map((sk) => (
                  <span 
                    key={sk.name}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200/60 py-1.5 px-3 rounded-xl transition hover:border-slate-300 hover:bg-slate-100"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                    <strong>{sk.name}</strong> 
                    <span className="text-[10px] text-slate-400 font-mono bg-slate-200/50 py-0.2 px-1.5 rounded">{sk.count}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Quick Chat Assistant prompts */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-600" /> Consult Career Chatbot
              </h2>
              <p className="text-xs text-slate-500 font-sans">Pick an instant counseling query</p>
            </div>

            <div className="space-y-2.5">
              <button
                id="prompt-java-dev"
                onClick={() => {
                  onSetView('chat');
                }}
                className="w-full text-left text-xs text-slate-700 transition font-medium hover:text-blue-600 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 cursor-pointer flex items-center justify-between"
              >
                <span>"How do I become a Java Developer?"</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                id="prompt-mern-proj"
                onClick={() => {
                  onSetView('chat');
                }}
                className="w-full text-left text-xs text-slate-700 transition font-medium hover:text-blue-600 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 cursor-pointer flex items-center justify-between"
              >
                <span>"Suggest projects for MERN Stack."</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                id="prompt-ats-info"
                onClick={() => {
                  onSetView('chat');
                }}
                className="w-full text-left text-xs text-slate-700 transition font-medium hover:text-blue-600 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 cursor-pointer flex items-center justify-between"
              >
                <span>"How is an ATS score calculated?"</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
