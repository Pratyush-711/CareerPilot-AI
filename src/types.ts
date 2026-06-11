export interface ResumeAnalysis {
  id: string;
  timestamp: number;
  fileName?: string;
  rawText: string;
  atsScore: number;
  extractedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  suggestedRoles: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface InterviewQuestion {
  id: string;
  text: string;
  category: 'Technical' | 'HR';
}

export interface QuestionFeedback {
  score: number;       // out of 100
  review: string;
  modelAnswer: string;
}

export interface InterviewSession {
  id: string;
  timestamp: number;
  role: string;
  type: 'Technical' | 'HR';
  questions: InterviewQuestion[];
  answers: Record<string, string>; // questionId -> userResponse
  feedback: Record<string, QuestionFeedback>; // questionId -> feedback data
  overallScore: number;
  isCompleted: boolean;
}

export interface RoadmapTopic {
  id: string;
  name: string;
  completed: boolean;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  duration: string;
  topics: RoadmapTopic[];
}

export interface CareerRoadmap {
  id: string;
  timestamp: number;
  targetRole: string;
  milestones: RoadmapMilestone[];
  isCompleted: boolean;
}

export interface JobRecommendation {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  description: string;
  applyLink: string;
}

export interface PlatformStats {
  totalAnalyzedResumes: number;
  averageAtsScore: number;
  totalInterviewsSimulated: number;
  totalChatMessages: number;
  topSkillsExtracted: { name: string; count: number }[];
}

export interface UserProject {
  title: string;
  description: string;
  techStack: string;
  github?: string;
}

export interface UserExperience {
  role: string;
  company: string;
  duration: string;
  bullets: string[];
}

export interface UserEducation {
  degree: string;
  institution: string;
  duration: string;
  details: string;
}

export interface UserProfile {
  name: string;
  title: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: { category: string; tags: string[] }[];
  education: UserEducation[];
  projects: UserProject[];
  experience: UserExperience[];
  languages: string[];
}

export interface AppData {
  resumes: ResumeAnalysis[];
  interviewSessions: InterviewSession[];
  roadmaps: CareerRoadmap[];
  activeChat: ChatMessage[];
  stats: PlatformStats;
  profile?: UserProfile;
}
