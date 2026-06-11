import React, { useState, useRef, useEffect } from 'react';
import { 
  Award, 
  Play, 
  Mic, 
  MicOff, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Clock,
  Layers,
  ThumbsUp,
  User,
  History,
  Info
} from 'lucide-react';
import { InterviewQuestion, QuestionFeedback, InterviewSession } from '../types';

interface InterviewSimulatorProps {
  onGenerateQuestions: (role: string, type: 'Technical' | 'HR') => Promise<InterviewQuestion[]>;
  onEvaluateAnswer: (questionText: string, answerText: string) => Promise<QuestionFeedback>;
  onSaveSession: (session: InterviewSession) => void;
  pastSessions: InterviewSession[];
}

export default function InterviewSimulator({
  onGenerateQuestions,
  onEvaluateAnswer,
  onSaveSession,
  pastSessions
}: InterviewSimulatorProps) {
  // Session Configuration states
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [isCustomRole, setIsCustomRole] = useState(false);
  const [customRoleText, setCustomRoleText] = useState('');
  const [interviewType, setInterviewType] = useState<'Technical' | 'HR'>('Technical');

  // Interactive gameplay states
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, QuestionFeedback>>({});
  
  // App system loaders
  const [isLoading, setIsLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [userTextResponse, setUserTextResponse] = useState('');

  // Speech Recognition setup (Web Speech API)
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    // Check Web Speech recognition compatibility
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setUserTextResponse(prev => {
          const space = prev.trim() ? " " : "";
          return prev + space + transcript;
        });
      };

      rec.onerror = (err: any) => {
        console.error("Speech Recognition Error:", err);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      setRecognition(rec);
    }
  }, []);

  const toggleRecording = () => {
    if (!recognition) {
      alert("Microphone Speech dictation is unfortunately not natively supported in this browser version. Feel free to type your response in the workspace instead!");
      return;
    }

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      try {
        recognition.start();
        setIsRecording(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleStartInterview = async () => {
    const roleTerm = isCustomRole ? customRoleText.trim() : targetRole;
    if (!roleTerm) {
      alert("Please provide or select your target job role!");
      return;
    }
    setIsLoading(true);
    try {
      const result = await onGenerateQuestions(roleTerm, interviewType);
      if (result && result.length > 0) {
        setQuestions(result);
        setCurrentIndex(0);
        setAnswers({});
        setFeedbacks({});
        setUserTextResponse('');
        setIsSessionActive(true);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to build interview loop. Try checking server status!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextOrSubmit = async () => {
    if (!userTextResponse.trim()) {
      alert("Please enter a response to practice and evaluate!");
      return;
    }

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    }

    const currentQuestion = questions[currentIndex];
    setIsEvaluating(true);

    try {
      const evaluation = await onEvaluateAnswer(currentQuestion.text, userTextResponse);
      const answerVal = userTextResponse;
      
      // Cache states locally
      setAnswers(prev => ({ ...prev, [currentQuestion.id]: answerVal }));
      setFeedbacks(prev => ({ ...prev, [currentQuestion.id]: evaluation }));

      // Advance index
      if (currentIndex < questions.length - 1) {
        setUserTextResponse('');
        setCurrentIndex(current => current + 1);
      } else {
        // Build end session statistics
        const completedAnswers = { ...answers, [currentQuestion.id]: answerVal };
        const completedFeedbacks = { ...feedbacks, [currentQuestion.id]: evaluation };
        
        const sumScores = (Object.values(completedFeedbacks) as QuestionFeedback[]).reduce((sum, f) => sum + f.score, 0);
        const overallScore = Math.round(sumScores / questions.length);

        const newSession: InterviewSession = {
          id: "int-" + Date.now(),
          timestamp: Date.now(),
          role: isCustomRole ? customRoleText.trim() : targetRole,
          type: interviewType,
          questions: questions,
          answers: completedAnswers,
          feedback: completedFeedbacks,
          overallScore,
          isCompleted: true
        };

        onSaveSession(newSession);
        setIsSessionActive(false);
        // Alert completed!
      }
    } catch (err) {
      console.error("Evaluation error:", err);
      alert("Grading pipeline timed out. Proceeding forward.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleRestart = () => {
    setIsSessionActive(false);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers({});
    setFeedbacks({});
    setUserTextResponse('');
  };

  // Compute calculated statistics of results
  const latestSession = pastSessions[pastSessions.length - 1];

  return (
    <div id="interview-simulator-workspace" className="max-w-5xl mx-auto space-y-8">
      
      {/* Page header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Award className="text-blue-600 w-6 h-6" /> AI Interview Simulator
        </h1>
        <p className="text-xs text-slate-500 font-sans">Practice technical or HR mock questions, speak or type your replies, and earn comprehensive metrics scoring</p>
      </div>

      {!isSessionActive ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Configuration Workspace */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
            <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <h2 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase font-sans tracking-wider">
                <Info className="w-3.5 h-3.5 text-blue-500" /> Simulator Guidance
              </h2>
              <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                Our algorithm structures customized mock interview workflows based on typical industrial standards. Speak clearly or type. You will get detailed feedback on each answer.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-bold block">Preset Target Careers</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "Full Stack Developer",
                    "Java Developer",
                    "React Architect",
                    "Data Specialist",
                    "Product Manager",
                    "Behavioral Interview"
                  ].map((role) => (
                    <button
                      key={role}
                      id={`btn-preset-${role.replace(/\s+/g, '-')}`}
                      type="button"
                      onClick={() => {
                        setTargetRole(role);
                        setIsCustomRole(false);
                      }}
                      className={`text-left text-xs p-2.5 rounded-xl border transition cursor-pointer font-sans select-none ${(!isCustomRole && targetRole === role) ? 'border-blue-500 bg-blue-50/20 text-blue-700 font-bold' : 'border-slate-100 hover:bg-slate-50 text-slate-700 bg-slate-50/50'}`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Target Role input */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="checkbox-is-custom-role"
                    checked={isCustomRole}
                    onChange={(e) => setIsCustomRole(e.target.checked)}
                    className="rounded border-slate-300 focus:ring-blue-500"
                  />
                  <label htmlFor="checkbox-is-custom-role" className="text-xs text-slate-600 font-semibold cursor-pointer">Use specific custom job target</label>
                </div>
                {isCustomRole && (
                  <input
                    type="text"
                    id="input-custom-role-text"
                    value={customRoleText}
                    onChange={(e) => setCustomRoleText(e.target.value)}
                    placeholder="e.g., Senior DevOps Architect or AWS Engineer"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                )}
              </div>

              {/* Toggle Category types */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-bold block">Interview Focus Metrics</label>
                <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200/50">
                  <button
                    type="button"
                    id="btn-toggle-tech"
                    onClick={() => setInterviewType('Technical')}
                    className={`flex-1 text-xs py-2 px-4 rounded-lg font-semibold transition cursor-pointer select-none ${interviewType === 'Technical' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    Technical Core
                  </button>
                  <button
                    type="button"
                    id="btn-toggle-hr"
                    onClick={() => setInterviewType('HR')}
                    className={`flex-1 text-xs py-2 px-4 rounded-lg font-semibold transition cursor-pointer select-none ${interviewType === 'HR' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    HR & Behavioral
                  </button>
                </div>
              </div>

              <button
                type="button"
                id="btn-launch-mock-simulation"
                disabled={isLoading}
                onClick={handleStartInterview}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3.5 px-4 rounded-xl text-xs tracking-wider uppercase transition cursor-pointer shadow-lg shadow-blue-500/20"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="animate-spin w-4 h-4" /> Generating Dynamic Questions...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" /> Build Mock Session
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Pre-existing Mock Performance Summaries */}
          <div className="lg:col-span-7 space-y-6">
            {latestSession ? (
              <div id="latest-mock-scoresheet" className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-blue-700 uppercase bg-blue-50 py-0.5 px-2 rounded">Performance Sheet</span>
                    <h3 className="text-base font-bold text-slate-900">Latest Interview: {latestSession.role}</h3>
                    <p className="text-xs text-slate-400">{new Date(latestSession.timestamp).toLocaleDateString()} • {latestSession.type} Metrics</p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-slate-900">{latestSession.overallScore}%</span>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Total score</p>
                  </div>
                </div>

                {/* Review detailed logs of selected metrics */}
                <div className="space-y-4">
                  {latestSession.questions.map((q, idx) => {
                    const ans = latestSession.answers[q.id];
                    const feed = latestSession.feedback[q.id];
                    return (
                      <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3 text-xs leading-relaxed">
                        <div className="flex items-start justify-between gap-4">
                          <span className="font-bold text-slate-800">Q{idx + 1}: {q.text}</span>
                          {feed && (
                            <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] flex-shrink-0 ${feed.score >= 75 ? 'bg-emerald-100 text-emerald-800' : feed.score >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                              {feed.score}%
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          <p className="text-slate-500 font-semibold">Your Response:</p>
                          <blockquote className="border-l-2 border-slate-300 pl-2 text-slate-600 font-sans italic">{ans || "No answer registered."}</blockquote>
                        </div>
                        {feed && (
                          <div className="pt-2 border-t border-slate-200/50 space-y-2">
                            <p className="text-slate-500 font-semibold flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-indigo-500 fill-indigo-100" /> Counselor Evaluation:
                            </p>
                            <p className="text-slate-700">{feed.review}</p>
                            <p className="text-slate-500 font-semibold pt-1">Sample Master Answer Guidelines:</p>
                            <p className="text-indigo-800 bg-indigo-50/40 p-2.5 rounded-lg border border-indigo-100/30">{feed.modelAnswer}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl h-80 flex flex-col justify-center items-center text-slate-400 p-8 text-center space-y-4">
                <History className="w-12 h-12 text-slate-300" />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-700">Interview History</h3>
                  <p className="text-xs text-slate-400 max-w-sm">Completed mock evaluations are saved here automatically. Practice mock interview cycles to compile scores worksheets.</p>
                </div>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* ACTIVE SESSION PLAYSPACE */
        <div id="active-mock-workspace" className="bg-white rounded-2xl border border-slate-200/80 shadow-md overflow-hidden">
          
          {/* Progress Banner details */}
          <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-blue-300 uppercase bg-blue-900/30 border border-blue-900/50 py-0.5 px-2 rounded">Active Practicing Mode</span>
              <h2 className="text-base font-extrabold">{isCustomRole ? customRoleText : targetRole} • Round</h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-300">
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-400" /> Question {currentIndex + 1} of {questions.length}
              </div>
              <button 
                id="btn-abort-session"
                onClick={handleRestart}
                className="text-rose-400 hover:text-rose-500 transition cursor-pointer font-sans"
              >
                Exit Round
              </button>
            </div>
          </div>

          <div className="p-8 space-y-6">
            
            {/* Active Question Panel */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-widest bg-blue-100 text-blue-800 px-2.5 py-1 rounded">Target Challenge</span>
              <p className="text-base font-bold text-slate-900 leading-relaxed pt-1 select-text">
                {questions[currentIndex]?.text}
              </p>
            </div>

            {/* Answer workspace containing Speech triggers */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-500 font-bold">Draft your concise professional answer</label>
                
                {/* Speech Microphone trigger */}
                <button
                  type="button"
                  id="btn-voice-dictation-control"
                  onClick={toggleRecording}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${isRecording ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse' : 'bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200'}`}
                >
                  {isRecording ? (
                    <>
                      <MicOff className="w-3.5 h-3.5 animate-bounce" /> Stop Speaking
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-blue-600 animate-pulse" /> Practice Speaking
                    </>
                  )}
                </button>
              </div>

              <textarea
                id="textarea-user-interview-answer"
                value={userTextResponse}
                onChange={(e) => setUserTextResponse(e.target.value)}
                placeholder="Type or dictate your developer answer details clearly here..."
                disabled={isEvaluating}
                className="w-full h-44 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-sans focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition resize-none leading-relaxed shadow-sm"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                id="btn-simulate-evaluation-trigger"
                onClick={handleNextOrSubmit}
                disabled={isEvaluating || !userTextResponse.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-6 rounded-xl text-xs uppercase transition cursor-pointer flex items-center gap-2 shadow-md shadow-blue-500/10"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="animate-spin w-4 h-4" /> Evaluating Developer Answer...
                  </>
                ) : (
                  <>
                    Submit and evaluate <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
