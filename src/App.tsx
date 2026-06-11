import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Award, 
  Map, 
  MessageSquare, 
  Briefcase, 
  ShieldAlert, 
  LayoutDashboard, 
  Menu, 
  X,
  Sparkles,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  Info,
  RefreshCw,
  User
} from 'lucide-react';
import { AppData, ResumeAnalysis, CareerRoadmap, InterviewSession, ChatMessage, InterviewQuestion, QuestionFeedback, UserProfile } from './types';

// Import sub components
import UserDashboard from './components/UserDashboard';
import ResumeAnalyzer from './components/ResumeAnalyzer';
import CareerChatbot from './components/CareerChatbot';
import InterviewSimulator from './components/InterviewSimulator';
import RoadmapGenerator from './components/RoadmapGenerator';
import JobMatcher from './components/JobMatcher';
import AdminDashboard from './components/AdminDashboard';
import MyProfile from './components/MyProfile';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Core application database states
  const [appData, setAppData] = useState<AppData>({
    resumes: [],
    interviewSessions: [],
    roadmaps: [],
    activeChat: [],
    stats: {
      totalAnalyzedResumes: 0,
      averageAtsScore: 0,
      totalInterviewsSimulated: 0,
      totalChatMessages: 0,
      topSkillsExtracted: []
    }
  });

  // Selected Focus states across modules
  const [focusedResume, setFocusedResume] = useState<ResumeAnalysis | null>(null);
  const [focusedRoadmap, setFocusedRoadmap] = useState<CareerRoadmap | null>(null);

  // Synchronize state with Express DB
  const loadSystemState = async () => {
    try {
      const response = await fetch('/api/data');
      const data = await response.json();
      if (data) {
        setAppData(data);
        if (data.resumes && data.resumes.length > 0) {
          setFocusedResume(data.resumes[data.resumes.length - 1]);
        }
        if (data.roadmaps && data.roadmaps.length > 0) {
          setFocusedRoadmap(data.roadmaps[data.roadmaps.length - 1]);
        }
      }
    } catch (err) {
      console.error("Failed to load initial sandbox telemetry:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const saveSystemState = async (updatedData: AppData) => {
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
    } catch (err) {
      console.error("Failed to synchronize state updates with persistent storage:", err);
    }
  };

  useEffect(() => {
    loadSystemState();
  }, []);

  // Sync state helpers on key updates
  const handleUpdateDataState = (newData: AppData) => {
    setAppData(newData);
    saveSystemState(newData);
  };

  // 1. Resume Optimization
  const handleAnalyzeResume = async (text: string, fileName: string) => {
    const response = await fetch('/api/resume-analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText: text, fileName })
    });
    const parsed: ResumeAnalysis = await response.json();
    if (parsed && !parsed.id.startsWith("error")) {
      const freshResumes = [...appData.resumes, parsed];
      const freshScores = freshResumes.map(r => r.atsScore);
      const avgAtsScore = Math.round(freshScores.reduce((a, b) => a + b, 0) / freshResumes.length);
      
      const freshSkillsCount: Record<string, number> = {};
      freshResumes.forEach(r => {
        r.extractedSkills.forEach(sk => {
          const canonical = sk.trim();
          if (canonical) {
            freshSkillsCount[canonical] = (freshSkillsCount[canonical] || 0) + 1;
          }
        });
      });
      const topSkillsExtracted = Object.entries(freshSkillsCount)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);

      const updatedState: AppData = {
        ...appData,
        resumes: freshResumes,
        stats: {
          ...appData.stats,
          totalAnalyzedResumes: freshResumes.length,
          averageAtsScore: avgAtsScore,
          topSkillsExtracted
        }
      };
      
      setAppData(updatedState);
      setFocusedResume(parsed);
      saveSystemState(updatedState);
      return parsed;
    }
    throw new Error("Failed to process resume analysis.");
  };

  const handleDeleteResume = (id: string) => {
    const freshResumes = appData.resumes.filter(r => r.id !== id);
    const freshScores = freshResumes.map(r => r.atsScore);
    const avgAtsScore = freshResumes.length > 0 
      ? Math.round(freshScores.reduce((a, b) => a + b, 0) / freshResumes.length)
      : 0;

    const updatedState: AppData = {
      ...appData,
      resumes: freshResumes,
      stats: {
        ...appData.stats,
        totalAnalyzedResumes: freshResumes.length,
        averageAtsScore: avgAtsScore
      }
    };

    if (focusedResume?.id === id) {
      setFocusedResume(freshResumes.length > 0 ? freshResumes[freshResumes.length - 1] : null);
    }
    handleUpdateDataState(updatedState);
  };

  // 2. Chat Coach Connection
  const handleSendPromptMessage = async (text: string) => {
    const userMessage: ChatMessage = {
      id: "usr-" + Date.now(),
      role: 'user',
      text,
      timestamp: Date.now()
    };
    
    // Optimistically update chat history
    const interimHistory = [...appData.activeChat, userMessage];
    setAppData(prev => ({
      ...prev,
      activeChat: interimHistory
    }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: interimHistory })
      });
      const data = await response.json();
      if (data) {
        const fullyUpdatedChat = [...interimHistory, data];
        const updatedState: AppData = {
          ...appData,
          activeChat: fullyUpdatedChat,
          stats: {
            ...appData.stats,
            totalChatMessages: appData.stats.totalChatMessages + 2
          }
        };
        setAppData(updatedState);
        saveSystemState(updatedState);
        return data;
      }
    } catch (err) {
      console.error(err);
      const systemErrMsg: ChatMessage = {
        id: "err-" + Date.now(),
        role: 'model',
        text: "My apologies. I encountered a latency block connecting to pilot telemetry datasets. Let me know if you would like me to retry.",
        timestamp: Date.now()
      };
      setAppData(prev => ({
        ...prev,
        activeChat: [...interimHistory, systemErrMsg]
      }));
    }
  };

  const handleClearChatHistory = () => {
    const welcome = [
      {
        id: "welcome-reset",
        role: "model" as const,
        text: "Chat cleared! I am your updated CareerPilot companion. Feel free to prompt additional items.",
        timestamp: Date.now()
      }
    ];
    setAppData(prev => ({ ...prev, activeChat: welcome }));
    saveSystemState({ ...appData, activeChat: welcome });
  };

  // 3. Interview Simulator
  const handleGenerateQuestions = async (role: string, type: 'Technical' | 'HR') => {
    const response = await fetch('/api/interview/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, type })
    });
    const parsed = await response.json();
    return parsed.questions || [];
  };

  const handleEvaluateAnswer = async (question: string, answer: string) => {
    const response = await fetch('/api/interview/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer })
    });
    const parsed: QuestionFeedback = await response.json();
    return parsed;
  };

  const handleSaveInterviewSession = (session: InterviewSession) => {
    const updatedSessions = [...appData.interviewSessions, session];
    const updatedState: AppData = {
      ...appData,
      interviewSessions: updatedSessions,
      stats: {
        ...appData.stats,
        totalInterviewsSimulated: appData.stats.totalInterviewsSimulated + 1
      }
    };
    handleUpdateDataState(updatedState);
  };

  // 4. Learning Roadmaps
  const handleGenerateRoadmap = async (role: string) => {
    const response = await fetch('/api/roadmap/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetRole: role,
        currentSkills: focusedResume?.extractedSkills || []
      })
    });
    const parsed: CareerRoadmap = await response.json();
    if (parsed) {
      const updatedState: AppData = {
        ...appData,
        roadmaps: [...appData.roadmaps, parsed]
      };
      setFocusedRoadmap(parsed);
      handleUpdateDataState(updatedState);
      return parsed;
    }
    throw new Error("Roadmap generation failed.");
  };

  const handleToggleTopic = (roadmapId: string, milestoneId: string, topicId: string) => {
    const updatedRoadmaps = appData.roadmaps.map(rm => {
      if (rm.id === roadmapId) {
        const updatedMilestones = rm.milestones.map(ms => {
          if (ms.id === milestoneId) {
            const updatedTopics = ms.topics.map(tp => {
              if (tp.id === topicId) {
                return { ...tp, completed: !tp.completed };
              }
              return tp;
            });
            return { ...ms, topics: updatedTopics };
          }
          return ms;
        });
        return { ...rm, milestones: updatedMilestones };
      }
      return rm;
    });

    const updatedState = { ...appData, roadmaps: updatedRoadmaps };
    const matchingFocused = updatedRoadmaps.find(r => r.id === roadmapId);
    if (matchingFocused) {
      setFocusedRoadmap(matchingFocused);
    }
    handleUpdateDataState(updatedState);
  };

  // 5. Admin and telemetry actions
  const handleClearDatabase = () => {
    const cleaned = {
      resumes: [],
      interviewSessions: [],
      roadmaps: [],
      activeChat: [
        {
          id: "welcome-sys",
          role: "model" as const,
          text: "Database re-initialized! Ask career path recommendations or analyze file matrices on CareerPilot.",
          timestamp: Date.now()
        }
      ],
      stats: {
        totalAnalyzedResumes: 0,
        averageAtsScore: 0,
        totalInterviewsSimulated: 0,
        totalChatMessages: 1,
        topSkillsExtracted: []
      }
    };
    setAppData(cleaned);
    setFocusedResume(null);
    setFocusedRoadmap(null);
    saveSystemState(cleaned);
  };

  // Profile Customization state update helpers
  const handleUpdateProfile = (newProfile: UserProfile) => {
    const updatedState = {
      ...appData,
      profile: newProfile
    };
    handleUpdateDataState(updatedState);
  };

  const handleSyncProfileFromResume = async () => {
    const latestResume = focusedResume || (appData.resumes.length > 0 ? appData.resumes[appData.resumes.length - 1] : null);
    if (!latestResume) {
      alert("No uploaded resume context found to synchronize. Please head over to the Resume Optimizer and analyze a file first!");
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/profile/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText: latestResume.rawText })
      });
      if (response.ok) {
        const parsedProfile = await response.json();
        handleUpdateProfile(parsedProfile);
      } else {
        console.error("Failed to generate dynamic profile from the current scanned text.");
      }
    } catch (err) {
      console.error("Failed to parse and synchronize profile metrics:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Sidebar Tabs Config
  const tabs = [
    { id: 'dashboard', val: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', val: 'My Profile', icon: User },
    { id: 'resume', val: 'Resume Optimizer', icon: FileText },
    { id: 'chat', val: 'AI Coach Chat', icon: MessageSquare },
    { id: 'interview', val: 'Mock Interview Simulator', icon: Award },
    { id: 'roadmap', val: 'Learning Path Gen', icon: Map },
    { id: 'jobs', val: 'Job Explorer Match', icon: Briefcase },
    { id: 'admin', val: 'Admin Telemetry', icon: ShieldAlert }
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <UserDashboard
            data={appData}
            onSetView={(tab) => {
              setActiveTab(tab);
              setIsMobileMenuOpen(false);
            }}
            onSelectResume={(res) => {
              setFocusedResume(res);
              setActiveTab('resume');
            }}
            onDeleteResume={handleDeleteResume}
            onSelectRoadmap={(road) => {
              setFocusedRoadmap(road);
              setActiveTab('roadmap');
            }}
            onSelectInterviewSession={(sess) => {
              setActiveTab('interview');
            }}
          />
        );
      case 'profile':
        return (
          <MyProfile
            appData={appData}
            onUpdateProfile={handleUpdateProfile}
            onSyncFromResume={handleSyncProfileFromResume}
          />
        );
      case 'resume':
        return (
          <ResumeAnalyzer
            onAnalyze={handleAnalyzeResume}
            selectedResume={focusedResume}
            resumesList={appData.resumes}
            onSelectResume={setFocusedResume}
            onSetView={setActiveTab}
          />
        );
      case 'chat':
        return (
          <CareerChatbot
            chatHistory={appData.activeChat}
            onSendMessage={handleSendPromptMessage}
            onClearChatHistory={handleClearChatHistory}
          />
        );
      case 'interview':
        return (
          <InterviewSimulator
            onGenerateQuestions={handleGenerateQuestions}
            onEvaluateAnswer={handleEvaluateAnswer}
            onSaveSession={handleSaveInterviewSession}
            pastSessions={appData.interviewSessions}
          />
        );
      case 'roadmap':
        return (
          <RoadmapGenerator
            onGenerateRoadmap={handleGenerateRoadmap}
            activeRoadmap={focusedRoadmap}
            onToggleTopic={handleToggleTopic}
            roadmapsHistory={appData.roadmaps}
            onSelectRoadmap={setFocusedRoadmap}
          />
        );
      case 'jobs':
        return (
          <JobMatcher
            userSkills={focusedResume ? focusedResume.extractedSkills : []}
            onSetView={setActiveTab}
          />
        );
      case 'admin':
        return (
          <AdminDashboard
            data={appData}
            onClearDatabase={handleClearDatabase}
            onSetView={setActiveTab}
          />
        );
      default:
        return <div className="text-sm text-slate-500">Workspace undefined.</div>;
    }
  };

  const flatSkills = focusedResume ? focusedResume.extractedSkills : [];

  return (
    <div id="careerpilot-engine-root" className="min-h-screen bg-slate-50 flex flex-row antialiased overflow-hidden">
      
      {/* Left Desktop Sidebar navigation panel (Highly polished Slate-900 Theme) */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-white shrink-0 border-r border-slate-800">
        <div 
          onClick={() => setActiveTab('dashboard')}
          className="p-6 flex items-center gap-3 border-b border-slate-800/50 cursor-pointer select-none"
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/20">
            <BrainCircuit className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight leading-none text-white">
              CareerPilot AI
            </h1>
            <span className="text-[9px] text-blue-400 font-bold uppercase tracking-wider">Smart Assist</span>
          </div>
        </div>

        {/* Navigation Deck Options */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2 block">Navigation Deck</p>
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const isCurrent = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`sidebar-tab-lnk-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id);
                }}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold w-full text-left transition cursor-pointer select-none ${isCurrent ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
              >
                <TabIcon className={`w-4 h-4 ${isCurrent ? 'text-white' : 'text-slate-400 opacity-80'}`} />
                <span>{tab.val}</span>
              </button>
            );
          })}
        </nav>

        {/* AI Credit Limits status indicator widget (Sleek professional card) */}
        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-850 rounded-xl p-3 border border-slate-800/30">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">AI Credits Tracker</p>
            <div className="flex justify-between items-end mb-1.5">
              <span className="text-lg font-mono font-bold text-white">45/100</span>
              <span className="text-blue-400 text-[10px] font-semibold">Refills in 2d</span>
            </div>
            <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div className="bg-blue-500 w-[45%] h-full"></div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main interactive wrapper layout */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top visual polished header bar */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between shrink-0">
          
          {/* Breadcrumb navigator */}
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold">
            <span>Overview</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-bold capitalize">
              {tabs.find(t => t.id === activeTab)?.val || activeTab}
            </span>
          </div>

          {/* Right layout block controls: info tags, user indicators */}
          <div className="flex items-center gap-5">
            {/* Live dashboard fast stats counter links */}
            <div className="hidden md:flex items-center gap-3 text-[11px] font-bold text-slate-500">
              <span className="bg-slate-100 py-1 px-2.5 rounded border border-slate-200">
                Avg ATS: <span className="text-blue-600">{appData.stats.averageAtsScore}%</span>
              </span>
              <span className="bg-slate-100 py-1 px-2.5 rounded border border-slate-200">
                Scanned: <span className="text-emerald-600">{appData.resumes.length} Docs</span>
              </span>
            </div>

            {/* Notification system alert */}
            <button className="p-2 text-slate-400 hover:text-slate-600 relative rounded-lg hover:bg-slate-50 transition cursor-pointer">
              <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>

            {/* Profile badge wrapper with direct actions */}
            <div 
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-3 border-l pl-4 border-slate-200 cursor-pointer select-none group"
            >
              <div className="text-right hidden sm:block">
                <span className="text-xs font-bold text-slate-800 block leading-tight group-hover:text-blue-600 transition">
                  {appData.profile?.name || "Pratyush Manivansh"}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold leading-none">Pro Portfolio</span>
              </div>
              <div className="w-9 h-9 bg-slate-200 text-slate-700 border border-slate-300 rounded-full flex items-center justify-center font-bold text-xs shadow-sm group-hover:bg-blue-50 group-hover:text-blue-600 transition">
                {appData.profile?.name ? appData.profile.name.split(' ').map((n: string) => n[0]).join('') : 'PM'}
              </div>
            </div>

            {/* Hamburger mobile navigation menu button */}
            <button
              id="btn-mobile-nav-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-slate-600 transition cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile menu navigation overlays */}
        {isMobileMenuOpen && (
          <div id="mobile-navigation-overlay" className="absolute top-16 left-0 w-full bg-slate-900 border-b border-slate-800 shadow-xl z-50 lg:hidden flex flex-col p-4 space-y-1">
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isCurrent = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`mobile-tab-lnk-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold cursor-pointer select-none text-left w-full ${isCurrent ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                >
                  <TabIcon className="w-4 h-4" />
                  <span>{tab.val}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Content Playspace with dynamic transitions loaders */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-8 bg-slate-50">
          {isLoading ? (
            <div id="workspace-initialization-loader" className="h-full flex flex-col items-center justify-center space-y-4">
              <RefreshCw className="animate-spin w-8 h-8 text-blue-600" />
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold animate-pulse">Initializing CareerPilot Sandbox Data...</p>
            </div>
          ) : (
            renderActiveView()
          )}
        </main>

      </div>

    </div>
  );
}
