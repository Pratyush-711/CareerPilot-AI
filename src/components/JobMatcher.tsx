import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  MapPin, 
  TrendingUp, 
  Sparkles, 
  ChevronRight, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  Layers,
  ArrowRight,
  Map,
  Award
} from 'lucide-react';
import { JobRecommendation } from '../types';

interface JobMatcherProps {
  userSkills: string[];
  onSetView: (view: string) => void;
}

export default function JobMatcher({
  userSkills,
  onSetView
}: JobMatcherProps) {
  const [jobs, setJobs] = useState<JobRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState('');

  const fetchJobs = async () => {
    setIsLoading(true);
    setErrorText('');
    try {
      const response = await fetch('/api/jobs/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skills: userSkills })
      });
      const data = await response.json();
      if (data.jobs) {
        setJobs(data.jobs);
      } else if (data.error) {
        setErrorText(data.error);
      }
    } catch (err: any) {
      console.error(err);
      setErrorText("Failed to retrieve matching jobs from analytical matchmaker service.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [userSkills]);

  return (
    <div id="job-matcher-panel" className="max-w-5xl mx-auto space-y-6">
      
      {/* Header element */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Briefcase className="w-5.5 h-5.5 text-blue-600" /> Career Job Recommendation Box
          </h1>
          <p className="text-xs text-slate-500 font-sans">Compare parsed developer skills with active job postings, identify gaps, and start practicing mock trials</p>
        </div>
        <button
          id="btn-recalculate-job-matches"
          onClick={fetchJobs}
          disabled={isLoading}
          className="text-xs text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 font-extrabold py-2 px-4 border border-blue-100 rounded-xl transition cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          {isLoading ? (
            <>
              <RefreshCw className="animate-spin w-3.5 h-3.5" /> Re-calculating Matches...
            </>
          ) : (
            <>
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Matchings
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column current skills scope summary */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Indexed Profile Stats</span>
          
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              <h4 className="text-xs font-bold text-slate-700">Analytical Matchmaker base</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans mt-1">
                We crawl available presets and utilize Gemini to compute your match percentages, matching attributes, and study roadmaps based on your active resume credentials.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-500 font-bold block">Current Active Competencies ({userSkills.length})</label>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {userSkills.map(sk => (
                  <span key={sk} className="text-[10px] font-semibold text-slate-700 bg-slate-100 py-1 px-2.5 rounded-lg border border-slate-200/40">
                    {sk}
                  </span>
                ))}
                {userSkills.length === 0 && (
                  <span className="text-[11px] text-slate-400 italic">No skills registered. Head over to the Resume Analyzer first.</span>
                )}
              </div>
            </div>

            {userSkills.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
                <p className="text-slate-500">Need to cover more attributes?</p>
                <button
                  id="btn-job-link-roadmap"
                  onClick={() => onSetView('roadmap')}
                  className="text-blue-600 hover:underline font-extrabold flex items-center gap-0.5 cursor-pointer"
                >
                  Create Targeted Learning Roadmap <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column matched vacancies details */}
        <div className="lg:col-span-8 space-y-4">
          {isLoading ? (
            <div className="bg-white border rounded-2xl p-12 text-center space-y-4">
              <RefreshCw className="animate-spin w-8 h-8 mx-auto text-blue-500" />
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">AI is matchmaking active vacancies details...</p>
            </div>
          ) : errorText ? (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorText}</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-slate-50/50 border border-dashed text-slate-400 text-center p-12 rounded-2xl space-y-3">
              <Briefcase className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-sm font-semibold">No recommendations parsed yet</p>
              <p className="text-xs max-w-sm mx-auto">Please analyze at least one developer resume to populate your active stack profile before matching recommendations.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div 
                  key={job.id} 
                  id={`job-recommendation-card-${job.id}`}
                  className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-350 transition space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3.5">
                    <div className="space-y-1">
                      <h3 className="text-base font-extrabold text-slate-900">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">{job.company}</span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
                        {job.salary && (
                          <>
                            <span>•</span>
                            <span className="text-emerald-700 font-semibold">{job.salary}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Score badge indicator */}
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 font-bold text-xs py-1 px-2.5 rounded-lg border border-emerald-100">
                        <TrendingUp className="w-3.5 h-3.5" /> {job.matchScore}% Match
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-sans">{job.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Matching skill indicators */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Matching Stack
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {job.matchingSkills.map(sk => (
                          <span key={sk} className="text-[10px] bg-slate-50 text-slate-700 py-1 px-2.5 rounded border border-slate-200/40">
                            {sk}
                          </span>
                        ))}
                        {job.matchingSkills.length === 0 && (
                          <span className="text-[10px] text-slate-400 italic">No exact skill matches.</span>
                        )}
                      </div>
                    </div>

                    {/* Skill Gaps indicators */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-rose-700 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Recommended Additions
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {job.missingSkills.map(sk => (
                          <span key={sk} className="text-[10px] bg-rose-50 text-rose-700 border border-rose-100 py-1 px-2.5 rounded font-medium">
                            {sk}
                          </span>
                        ))}
                        {job.missingSkills.length === 0 && (
                          <span className="text-[10px] text-emerald-700 font-bold">Excellent fit! No missing gaps.</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 border-t border-slate-100 gap-3">
                    <button
                      id={`btn-job-interview-${job.id}`}
                      onClick={() => onSetView('interview')}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer flex items-center gap-1"
                    >
                      <Award className="w-3.5 h-3.5 text-emerald-500" /> Practice Mock for this Role
                    </button>
                    <button
                      id={`btn-apply-mock-link-${job.id}`}
                      onClick={() => alert(`Simulated Application: You have applied to ${job.company} as a ${job.title}! Make sure to check your Resume Optimization suggestions to increase interview callbacks.`)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-xl shadow-sm transition cursor-pointer flex items-center gap-1"
                    >
                      Instant Apply <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
