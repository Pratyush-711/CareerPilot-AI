import React, { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  ArrowRight,
  BookOpen,
  Briefcase,
  Layers,
  Check,
  ChevronRight,
  RefreshCw,
  Copy
} from 'lucide-react';
import { ResumeAnalysis } from '../types';

interface ResumeAnalyzerProps {
  onAnalyze: (text: string, name: string) => Promise<any>;
  selectedResume: ResumeAnalysis | null;
  resumesList: ResumeAnalysis[];
  onSelectResume: (resume: ResumeAnalysis) => void;
  onSetView: (view: string) => void;
}

export default function ResumeAnalyzer({
  onAnalyze,
  selectedResume,
  resumesList,
  onSelectResume,
  onSetView
}: ResumeAnalyzerProps) {
  const [pasteText, setPasteText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [errorText, setErrorText] = useState('');
  
  // Cover Letter generation state
  const [targetJobTitle, setTargetJobTitle] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [careerObjectives, setCareerObjectives] = useState('');
  const [isGeneratingLetter, setIsGeneratingLetter] = useState(false);
  const [generatedLetter, setGeneratedLetter] = useState('');

  // Sample Resume template to paste easily
  const handleLoadSample = () => {
    const sample = `EXECUTIVE SUMMARY:
Dynamic Full Stack Developer with 2 years of professional experience building web modules with React and Node.js. Dedicated to writing clean semantic structures, styling interactive layouts with Tailwind CSS, and maintaining secure deployment systems. Fast-learner targeting modern software engineering roles.

TECHNICAL SKILLS:
- Languages: JavaScript, SQL, HTML5, CSS3, ES6
- Frameworks & libraries: React.js, Express.js, Node.js, Bootstrap
- Tools: Git, GitHub, VS Code, Postman
- Soft Skills: Agile Methodologies, SCRUM, Clear communication

WORK EXPERIENCE:
Junior Developer | WebCrafters Solutions (2022 - present)
- Created modular, reusable UI components using React, reducing loading latency by 15%.
- Implemented robust Node REST endpoints to query and fetch records securely.
- Styled complete internal dashboards with Tailwind utility configurations.
- Coordinated with teams using Git workflows in daily agile reviews.

EDUCATION:
B.Tech in Computer Science and Engineering | State University (2022 Graduate)`;
    setPasteText(sample);
    setUploadName("Sample_Developer_Profile.txt");
  };

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteText.trim()) {
      setErrorText("Please paste your resume text or draft structure first.");
      return;
    }
    setErrorText('');
    setIsLoading(true);
    try {
      const parsed = await onAnalyze(pasteText, uploadName || "PastedResume.txt");
      // Pick up values automatically for Cover Letter section
      if (parsed && parsed.suggestedRoles && parsed.suggestedRoles.length > 0) {
        setTargetJobTitle(parsed.suggestedRoles[0]);
      }
    } catch (err: any) {
      console.error(err);
      setErrorText("Failed to compile analysis. Please check your network or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadName(file.name);
      const reader = new FileReader();
      reader.onload = (evt) => {
        const textResult = evt.target?.result as string;
        if (textResult) {
          setPasteText(textResult);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleGenerateCoverLetter = async () => {
    if (!targetJobTitle) {
      alert("Target job title is required to generate a matching cover letter!");
      return;
    }
    setIsGeneratingLetter(true);
    try {
      const response = await fetch("/api/cover-letter/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: targetJobTitle,
          company: targetCompany || "your target team",
          skills: selectedResume?.extractedSkills || [],
          careerObjectives: careerObjectives
        })
      });
      const data = await response.json();
      if (data.coverLetter) {
        setGeneratedLetter(data.coverLetter);
      }
    } catch (err) {
      console.error("Cover letter error: ", err);
    } finally {
      setIsGeneratingLetter(false);
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(generatedLetter);
    alert("Cover letter text copied to clipboard successfully!");
  };

  // Checkbox state tracker for customized suggestions
  const [completedSuggestions, setCompletedSuggestions] = useState<Record<string, boolean>>({});
  const toggleSuggestion = (index: number) => {
    setCompletedSuggestions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  return (
    <div id="resume-analyzer-root" className="max-w-6xl mx-auto space-y-8">
      
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600" /> AI Resume Analyzer
        </h1>
        <p className="text-xs text-slate-500 font-sans">Compare skills, boost ATS compatibility, and draft expert job cover letters</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Upload & Input Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Input Resume Workspace</h2>
            
            <form onSubmit={handleTextSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-semibold block">Paste full resume text</label>
                <textarea
                  id="resume-textarea"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste your software resume layout, projects list, text content here..."
                  className="w-full h-80 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-sans focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition resize-none leading-relaxed"
                />
              </div>

              {/* Upload file triggers */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <input 
                    type="file" 
                    id="resume-file-picker" 
                    accept=".txt,.md"
                    onChange={handleFileUpload}
                    className="hidden" 
                  />
                  <label 
                    htmlFor="resume-file-picker"
                    className="w-full text-center inline-flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold py-2.5 px-3 rounded-xl cursor-pointer transition text-slate-600"
                  >
                    <Upload className="w-3.5 h-3.5" /> {uploadName ? `${uploadName.slice(0, 15)}...` : "Select .TXT / .MD file"}
                  </label>
                </div>
                <button
                  type="button"
                  id="btn-load-sample-resume"
                  onClick={handleLoadSample}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold py-2.5 px-3 bg-indigo-50 hover:bg-indigo-100/85 border border-indigo-100 rounded-xl transition cursor-pointer"
                >
                  Load Sample Code Resume
                </button>
              </div>

              {errorText && (
                <div className="p-3 bg-rose-50 text-rose-600 text-xs rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorText}</span>
                </div>
              )}

              <button
                type="submit"
                id="btn-trigger-analyzer"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-4 rounded-xl text-xs tracking-wider uppercase transition cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Compiling ATS Scoring Metrics...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" /> Start Intelligent Analysis
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick select previous resumes */}
          {resumesList.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Analyze Previous Scan</h3>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {resumesList.map((itm) => (
                  <button
                    key={itm.id}
                    id={`select-prev-${itm.id}`}
                    onClick={() => {
                      onSelectResume(itm);
                      setPasteText(itm.rawText);
                      setUploadName(itm.fileName || "PastedResume.txt");
                    }}
                    className={`w-full text-left text-xs p-2.5 rounded-lg border flex justify-between items-center transition cursor-pointer ${selectedResume?.id === itm.id ? 'border-blue-500 bg-blue-50/30' : 'border-slate-100 hover:bg-slate-50 text-slate-700'}`}
                  >
                    <span>{itm.fileName || "PastedResume.txt"}</span>
                    <span className="font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{itm.atsScore}%</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Analysis Results Representation */}
        <div className="lg:col-span-7 space-y-6">
          {selectedResume ? (
            <div id="analysis-results-card" className="space-y-6">
              
              {/* Top Summary Block with ATS score circle progress */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center gap-8">
                
                {/* Simulated dynamic ATS SVG score meter */}
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r="64"
                      className="text-slate-100"
                      strokeWidth="10"
                      stroke="currentColor"
                      fill="transparent"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r="64"
                      className={`${selectedResume.atsScore >= 75 ? 'text-emerald-500' : selectedResume.atsScore >= 50 ? 'text-amber-500' : 'text-rose-500'} transition-all duration-1000 ease-out`}
                      strokeWidth="10"
                      strokeDasharray={402}
                      strokeDashoffset={402 - (402 * selectedResume.atsScore) / 100}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute text-center space-y-1">
                    <span className="text-3xl font-black text-slate-900">{selectedResume.atsScore}%</span>
                    <p className="text-[9px] uppercase tracking-widest font-black text-slate-400">ATS Match</p>
                  </div>
                </div>

                {/* Score Summary Metrics */}
                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <span className="text-[10px] font-bold tracking-widest uppercase bg-blue-50 text-blue-700 px-2 py-0.5 rounded">Technical Assessment</span>
                  <h3 className="text-xl font-bold text-slate-900">{selectedResume.fileName || "Resume"} Core Health Score</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {selectedResume.atsScore >= 75 
                      ? "Congratulations! Your resume features robust keyword density, balanced active action verbs, and outstanding readability specs fit for corporate screenings." 
                      : selectedResume.atsScore >= 50 
                        ? "Moderate score. Your resume layout is largely legible, but is missing core keywords, metrics-focused bullet points, and high-importance technical frameworks." 
                        : "Critical alert. Your resume format lacks standard technical categories, structure elements, or has extremely low density for high-impact keywords."}
                  </p>
                </div>
              </div>

              {/* Skills Analysis Tag Block */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Extracted Skills */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Extracted Skills
                    </h3>
                    <p className="text-[11px] text-slate-400">Clean parsed keywords from your file</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedResume.extractedSkills.map(sk => (
                      <span key={sk} className="text-xs bg-slate-50 border border-slate-200 text-slate-700 py-1 px-2.5 rounded-lg">
                        {sk}
                      </span>
                    ))}
                    {selectedResume.extractedSkills.length === 0 && (
                      <span className="text-xs text-slate-400">No skills parsed yet</span>
                    )}
                  </div>
                </div>

                {/* Missing Recommended Industry Skills */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-500" /> Missing Industry Skills
                    </h3>
                    <p className="text-[11px] text-slate-400">Recommended high-match tags to add</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedResume.missingSkills.map(sk => (
                      <span key={sk} className="text-xs bg-rose-50 border border-rose-100 text-rose-700 py-1 px-2.5 rounded-lg font-medium">
                        {sk}
                      </span>
                    ))}
                    {selectedResume.missingSkills.length === 0 && (
                      <span className="text-xs text-slate-400">Your profile stacks up completely!</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actionable Suggestions Checklist */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-600" /> Improvement Strategies Checklist
                  </h3>
                  <p className="text-[11px] text-slate-400">Check off items as you optimize your document layout</p>
                </div>
                <div className="space-y-2.5 pt-1">
                  {selectedResume.suggestions.map((sug, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => toggleSuggestion(idx)}
                      className={`flex items-start gap-3 p-3 rounded-xl border text-xs leading-relaxed transition cursor-pointer select-none ${completedSuggestions[idx] ? 'border-emerald-200 bg-emerald-50/20 text-slate-400 line-through' : 'border-slate-100 hover:border-slate-200 bg-slate-50 text-slate-700'}`}
                    >
                      <div className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 transition ${completedSuggestions[idx] ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'}`}>
                        {completedSuggestions[idx] && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span>{sug}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cover Letter Panel Generator */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" /> Advanced Cover Letter Generator
                  </h3>
                  <p className="text-xs text-slate-400">Draft personalized highly persuasive cover letters in seconds with AI</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-500 font-bold block">Target Job Title *</label>
                    <input
                      type="text"
                      value={targetJobTitle}
                      onChange={(e) => setTargetJobTitle(e.target.value)}
                      placeholder="e.g., Spring Boot Developer"
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-500 font-bold block">Target Company</label>
                    <input
                      type="text"
                      value={targetCompany}
                      onChange={(e) => setTargetCompany(e.target.value)}
                      placeholder="e.g., Google India"
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-500 font-bold block">Brief objectives or unique sell points (Optional)</label>
                  <textarea
                    value={careerObjectives}
                    onChange={(e) => setCareerObjectives(e.target.value)}
                    placeholder="e.g., Highlight 2 years of managing cloud deployments, interest in database optimization..."
                    className="w-full h-18 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="button"
                  id="btn-generate-coverletter"
                  onClick={handleGenerateCoverLetter}
                  disabled={isGeneratingLetter}
                  className="bg-slate-900 hover:bg-slate-800 text-white disabled:bg-slate-400 text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition flex items-center gap-2"
                >
                  {isGeneratingLetter ? (
                    <>
                      <RefreshCw className="animate-spin w-3.5 h-3.5" /> Compiling Letter Draft...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Compile Career Cover Letter
                    </>
                  )}
                </button>

                {generatedLetter && (
                  <div id="coverletter-output-workspace" className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">Generated Cover Letter Target</span>
                      <button
                        type="button"
                        id="btn-copy-coverletter"
                        onClick={handleCopyToClipboard}
                        className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer bg-blue-50 py-1.5 px-3 rounded-lg border border-blue-100 transition"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy Text
                      </button>
                    </div>
                    <pre className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-sans text-slate-700 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                      {generatedLetter}
                    </pre>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl h-80 flex flex-col justify-center items-center text-slate-400 p-8 text-center space-y-4">
              <BookOpen className="w-12 h-12 text-slate-300" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-700">Resume Analysis Workspace</h3>
                <p className="text-xs text-slate-400 max-w-sm">Paste your core experience profile or upload a document file to calculate skills gaps and generate recommendations instantly.</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
