import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Linkedin, 
  Github, 
  Briefcase, 
  GraduationCap, 
  Code, 
  Globe, 
  Award, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Check, 
  Sparkles, 
  RefreshCw, 
  FileText, 
  X,
  Languages
} from 'lucide-react';
import { UserProfile, AppData, UserProject, UserExperience, UserEducation } from '../types';

interface MyProfileProps {
  appData: AppData;
  onUpdateProfile: (newProfile: UserProfile) => void;
  onSyncFromResume: () => void;
}

export default function MyProfile({
  appData,
  onUpdateProfile,
  onSyncFromResume
}: MyProfileProps) {
  // Use state's current profile or default fallback to Pratyush's details
  const profile = appData.profile || {
    name: "Pratyush Manivansh",
    title: "Full Stack Web Developer",
    email: "pratyushmanivansh711@gmail.com",
    phone: "+91 9608042983",
    linkedin: "linkedin.com/in/pratyushmanivansh-176a05278",
    github: "github.com/Pratyush-711",
    summary: "Eager beginner full stack web developer with a solid understanding of Frontend and Backend developing technologies. Developed several personal projects showcasing responsive design and database integration.",
    skills: [
      { category: "Programming Languages", tags: ["HTML", "CSS", "JavaScript", "Java"] },
      { category: "Frontend Technologies", tags: ["React", "Bootstrap", "Responsive Web Design"] },
      { category: "Backend Technologies", tags: ["Node.js", "Express.js", "RESTful APIs"] },
      { category: "Database", tags: ["MongoDB", "MySQL"] },
      { category: "DevOps & Cloud", tags: ["Docker", "Kubernetes", "CI/CD", "Github Actions"] },
      { category: "Artificial Intelligence", tags: ["AI Fundamentals", "Prompt Engineering", "AI Tools"] },
      { category: "Tools & Platforms", tags: ["Git", "Github", "VS Code", "IntelliJ IDEA", "Apache NetBeans"] }
    ],
    education: [
      {
        degree: "Bachelor of Engineering in Computer Science and Engineering",
        institution: "Gnanamani College of Technology, Namakkal, Tamil Nadu",
        duration: "2022-2026",
        details: "CGPA: 7.688"
      },
      {
        degree: "HSC",
        institution: "St. Jude’s Vidyalaya",
        duration: "2020-2022",
        details: "Percentage: 61.6%"
      },
      {
        degree: "SSLC",
        institution: "Buddha Woodland School",
        duration: "2019-2020",
        details: "Percentage: 69.2%"
      }
    ],
    projects: [
      {
        title: "NEXT-Tech-Website",
        description: "Developed a full-stack web application designed to help users find job opportunities across IT domains. The platform connects job seekers with companies by allowing them to browse vacancies, apply online, and receive updates about their application status. Designed an admin panel to monitor job posts, user accounts, reported issues, and overall website activity. Ensured a clean UI with responsive design for seamless usage on mobile and desktop.",
        techStack: "HTML, CSS, JavaScript, Node.js, Express.js, MySQL, MongoDB, Git & Github, VS Code",
        github: "https://github.com/Pratyush-711/NEXT-Tech-Website"
      },
      {
        title: "Crowdsourced Local Problem Solver",
        description: "A platform where people in a city/locality can report small issues (potholes, broken streetlights, garbage collection delays, etc.). Others can upvote/track progress. Can integrate maps, image uploads, and government API integrations.",
        techStack: "HTML, CSS, JavaScript, React.js, React Router, Node.js, Express.js, MongoDB, RESTful API, VS Code",
        github: "https://github.com/Pratyush-711/Crowdsourced-Local-Problem-Solver"
      }
    ],
    experience: [
      {
        role: "Full Stack Web Developer Intern",
        company: "CODTECH IT SOLUTIONS",
        duration: "18-07-2025 - 18-08-2025",
        bullets: [
          "Completed a 1-month internship focused on Full Stack Web Development.",
          "Built 3+ Website mini-applications during internship including Chat application & API integration.",
          "Worked on both frontend and backend technologies, covering the complete software development lifecycle."
        ]
      },
      {
        role: "Java Developer Intern",
        company: "HCTMM MEDTECH PRIVATE LIMITED",
        duration: "20-07-2025 - 20-08-2025",
        bullets: [
          "Completed a 1-month internship focused on Java Development.",
          "Built 3+ Java mini-applications during internship including Student Management System in Java.",
          "Focusing on building scalable, efficient, and maintainable software solutions."
        ]
      }
    ],
    languages: ["Hindi", "English"]
  };

  const [activeSubTab, setActiveSubTab] = useState<'about' | 'projects' | 'experience' | 'education'>('about');
  const [isEditingBasic, setIsEditingBasic] = useState(false);

  // Form states for basic info
  const [name, setName] = useState(profile.name);
  const [title, setTitle] = useState(profile.title);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [linkedin, setLinkedin] = useState(profile.linkedin);
  const [github, setGithub] = useState(profile.github);
  const [summary, setSummary] = useState(profile.summary);

  // State for skills management
  const [newSkillTag, setNewSkillTag] = useState('');
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);

  // State for project wizard
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pTech, setPTech] = useState('');
  const [pGit, setPGit] = useState('');

  // State for experience wizard
  const [isAddingExperience, setIsAddingExperience] = useState(false);
  const [expRole, setExpRole] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expDuration, setExpDuration] = useState('');
  const [expBullet, setExpBullet] = useState('');
  const [expBulletsList, setExpBulletsList] = useState<string[]>([]);

  // State for education wizard
  const [isAddingEducation, setIsAddingEducation] = useState(false);
  const [eduDegree, setEduDegree] = useState('');
  const [eduInst, setEduInst] = useState('');
  const [eduDuration, setEduDuration] = useState('');
  const [eduDetails, setEduDetails] = useState('');

  const handleSaveBasic = () => {
    const updatedProfile: UserProfile = {
      ...profile,
      name,
      title,
      email,
      phone,
      linkedin,
      github,
      summary
    };
    onUpdateProfile(updatedProfile);
    setIsEditingBasic(false);
  };

  const handleAddSkillTag = () => {
    if (!newSkillTag.trim()) return;
    const updatedSkills = [...profile.skills];
    if (updatedSkills[selectedCategoryIndex]) {
      updatedSkills[selectedCategoryIndex].tags = [
        ...updatedSkills[selectedCategoryIndex].tags, 
        newSkillTag.trim()
      ];
      onUpdateProfile({ ...profile, skills: updatedSkills });
      setNewSkillTag('');
    }
  };

  const handleRemoveSkillTag = (catIdx: number, tagIdx: number) => {
    const updatedSkills = [...profile.skills];
    updatedSkills[catIdx].tags = updatedSkills[catIdx].tags.filter((_, idx) => idx !== tagIdx);
    onUpdateProfile({ ...profile, skills: updatedSkills });
  };

  const handleAddProject = () => {
    if (!pTitle.trim() || !pDesc.trim()) return;
    const newProj: UserProject = {
      title: pTitle.trim(),
      description: pDesc.trim(),
      techStack: pTech.trim(),
      github: pGit.trim()
    };
    onUpdateProfile({
      ...profile,
      projects: [...profile.projects, newProj]
    });
    setIsAddingProject(false);
    thisResetProjFields();
  };

  const thisResetProjFields = () => {
    setPTitle('');
    setPDesc('');
    setPTech('');
    setPGit('');
  };

  const handleRemoveProject = (index: number) => {
    onUpdateProfile({
      ...profile,
      projects: profile.projects.filter((_, idx) => idx !== index)
    });
  };

  const handleAddExpBullet = () => {
    if (!expBullet.trim()) return;
    setExpBulletsList([...expBulletsList, expBullet.trim()]);
    setExpBullet('');
  };

  const handleRemoveExpBullet = (idx: number) => {
    setExpBulletsList(expBulletsList.filter((_, i) => i !== idx));
  };

  const handleSaveNewExperience = () => {
    if (!expRole.trim() || !expCompany.trim()) return;
    const newExp: UserExperience = {
      role: expRole.trim(),
      company: expCompany.trim(),
      duration: expDuration.trim(),
      bullets: expBulletsList.length > 0 ? expBulletsList : ["Worked as a Developer."]
    };
    onUpdateProfile({
      ...profile,
      experience: [...profile.experience, newExp]
    });
    setIsAddingExperience(false);
    setExpRole('');
    setExpCompany('');
    setExpDuration('');
    setExpBulletsList([]);
    setExpBullet('');
  };

  const handleRemoveExperience = (idx: number) => {
    onUpdateProfile({
      ...profile,
      experience: profile.experience.filter((_, i) => i !== idx)
    });
  };

  const handleSaveNewEducation = () => {
    if (!eduDegree.trim() || !eduInst.trim()) return;
    const newEdu: UserEducation = {
      degree: eduDegree.trim(),
      institution: eduInst.trim(),
      duration: eduDuration.trim(),
      details: eduDetails.trim()
    };
    onUpdateProfile({
      ...profile,
      education: [...profile.education, newEdu]
    });
    setIsAddingEducation(false);
    setEduDegree('');
    setEduInst('');
    setEduDuration('');
    setEduDetails('');
  };

  const handleRemoveEducation = (idx: number) => {
    onUpdateProfile({
      ...profile,
      education: profile.education.filter((_, i) => i !== idx)
    });
  };

  return (
    <div id="user-profile-workspace" className="max-w-6xl mx-auto space-y-8">
      
      {/* Visual Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <User className="w-6 h-6 text-blue-600" /> Professional Career Profile
          </h1>
          <p className="text-xs text-slate-505 text-slate-500 font-sans">
            Customize your professional portfolio. Keep your skills, projects, and work parameters synced to perfect your ATS and Mock matching scopes.
          </p>
        </div>
        
        {appData.resumes.length > 0 && (
          <button
            id="btn-sync-profile-resume"
            onClick={onSyncFromResume}
            className="text-xs text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-105/80 border border-blue-200 font-bold py-2.5 px-4 rounded-xl transition cursor-pointer flex items-center gap-1.5 focus:outline-none"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Sync from Scanned Resume
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Visual Card Profile & Basic Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Gradient Header Banner */}
            <div className="h-28 bg-gradient-to-r from-blue-600 to-indigo-700 relative flex items-end justify-center">
              <div className="absolute -bottom-9 w-20 h-20 bg-blue-500 text-white rounded-2xl flex items-center justify-center font-black text-2xl border-4 border-white shadow-md">
                {profile.name ? profile.name.split(' ').map(n => n[0]).join('') : 'U'}
              </div>
            </div>

            <div className="pt-12 p-6 text-center space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">{profile.name}</h3>
                <p className="text-xs font-bold text-blue-600 font-sans uppercase tracking-wider">{profile.title}</p>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 text-xs leading-relaxed text-slate-650 text-slate-600 text-left italic border border-slate-100">
                "{profile.summary}"
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2.5 text-left text-xs text-slate-600">
                <div className="flex items-center gap-2.5 text-slate-700 font-medium">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="truncate">{profile.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700 font-medium">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{profile.phone}</span>
                </div>
                {profile.linkedin && (
                  <div className="flex items-center gap-2.5 text-slate-700 font-medium truncate">
                    <Linkedin className="w-4 h-4 text-blue-500" />
                    <a href={`https://${profile.linkedin}`} target="_blank" rel="noreferrer" className="hover:underline">{profile.linkedin}</a>
                  </div>
                )}
                {profile.github && (
                  <div className="flex items-center gap-2.5 text-slate-700 font-medium truncate">
                    <Github className="w-4 h-4 text-slate-800" />
                    <a href={`https://${profile.github}`} target="_blank" rel="noreferrer" className="hover:underline">{profile.github}</a>
                  </div>
                )}
                <div className="flex items-center gap-2.5 text-slate-700 font-medium">
                  <Languages className="w-4 h-4 text-slate-400" />
                  <span>Languages: <strong>{profile.languages?.join(', ') || 'English'}</strong></span>
                </div>
              </div>

              {!isEditingBasic ? (
                <button
                  type="button"
                  id="btn-edit-basic-profile"
                  onClick={() => {
                    setName(profile.name);
                    setTitle(profile.title);
                    setEmail(profile.email);
                    setPhone(profile.phone);
                    setLinkedin(profile.linkedin);
                    setGithub(profile.github);
                    setSummary(profile.summary);
                    setIsEditingBasic(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Basic Information
                </button>
              ) : (
                <div className="border border-blue-100 bg-blue-50/10 rounded-2xl p-4 text-left space-y-3.5">
                  <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Edit Credentials
                  </h4>
                  <div className="space-y-2">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block uppercase">Full Name</label>
                      <input 
                        type="text" 
                        value={name} 
                        onChange={e => setName(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block uppercase">Job Title</label>
                      <input 
                        type="text" 
                        value={title} 
                        onChange={e => setTitle(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block uppercase">Email Address</label>
                      <input 
                        type="email" 
                        value={email} 
                        onChange={e => setEmail(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block uppercase">Phone Line</label>
                      <input 
                        type="text" 
                        value={phone} 
                        onChange={e => setPhone(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block uppercase">LinkedIn URL</label>
                      <input 
                        type="text" 
                        value={linkedin} 
                        onChange={e => setLinkedin(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block uppercase">GitHub Domain</label>
                      <input 
                        type="text" 
                        value={github} 
                        onChange={e => setGithub(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block uppercase">Professional Summary</label>
                      <textarea
                        value={summary}
                        onChange={e => setSummary(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 h-28 resize-none bg-white font-sans text-slate-600 leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleSaveBasic}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-2 rounded-lg cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingBasic(false)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold py-2 px-3 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed resume components tab workspace */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Section Tabs Selector */}
          <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 flex flex-nowrap overflow-x-auto">
            <button
              onClick={() => setActiveSubTab('about')}
              className={`flex-1 text-xs font-semibold py-2.5 px-4 rounded-lg transition-all whitespace-nowrap cursor-pointer ${activeSubTab === 'about' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Skills Inventory
            </button>
            <button
              onClick={() => setActiveSubTab('projects')}
              className={`flex-1 text-xs font-semibold py-2.5 px-4 rounded-lg transition-all whitespace-nowrap cursor-pointer ${activeSubTab === 'projects' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Personal Projects ({profile.projects.length})
            </button>
            <button
              onClick={() => setActiveSubTab('experience')}
              className={`flex-1 text-xs font-semibold py-2.5 px-4 rounded-lg transition-all whitespace-nowrap cursor-pointer ${activeSubTab === 'experience' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Work Experience ({profile.experience.length})
            </button>
            <button
              onClick={() => setActiveSubTab('education')}
              className={`flex-1 text-xs font-semibold py-2.5 px-4 rounded-lg transition-all whitespace-nowrap cursor-pointer ${activeSubTab === 'education' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Academic Education
            </button>
          </div>

          {/* Subtab Contents workspace */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-96">
            
            {/* ABOUT & SKILL SETS */}
            {activeSubTab === 'about' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-slate-900">Career Competencies Matrix</h3>
                    <p className="text-[11px] text-slate-450 text-slate-400">Classified index of parsed stack properties</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {profile.skills.map((cat, catIdx) => (
                    <div 
                      key={cat.category} 
                      className={`p-4 rounded-xl border transition ${selectedCategoryIndex === catIdx ? 'bg-blue-50/10 border-blue-200' : 'bg-slate-50/20 border-slate-200/80'}`}
                      onClick={() => setSelectedCategoryIndex(catIdx)}
                    >
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-3 select-none">
                        <Code className="w-3.5 h-3.5 text-blue-500" /> {cat.category}
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.tags.map((tag, tagIdx) => (
                          <span 
                            key={tag} 
                            className="inline-flex items-center gap-1 bg-white text-slate-700 text-[10px] font-semibold px-2 py-1 rounded-md border border-slate-200"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveSkillTag(catIdx, tagIdx);
                              }}
                              className="text-slate-400 hover:text-rose-600 transition"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        ))}

                        {cat.tags.length === 0 && (
                          <span className="text-[10px] text-slate-400 italic">No skills loaded. Add one below.</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Adding dynamic tags customizer tool */}
                <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-3 mt-4">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Add Tag parameter</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Target Category</label>
                      <select
                        value={selectedCategoryIndex}
                        onChange={e => setSelectedCategoryIndex(Number(e.target.value))}
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none"
                      >
                        {profile.skills.map((c, idx) => (
                          <option key={c.category} value={idx}>{c.category}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Skill Title</label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={newSkillTag}
                          onChange={e => setNewSkillTag(e.target.value)}
                          placeholder="e.g., Spring Boot, Redis"
                          className="flex-1 text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={handleAddSkillTag}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold p-2 px-3 rounded-lg text-xs"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* PROJECTS */}
            {activeSubTab === 'projects' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-slate-900">Custom Built Portfolios</h3>
                    <p className="text-[11px] text-slate-400">Personal showcases and capstones extracted from your record</p>
                  </div>
                  <button
                    onClick={() => setIsAddingProject(!isAddingProject)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Project Entry
                  </button>
                </div>

                {isAddingProject && (
                  <div className="border border-indigo-100 bg-indigo-50/15 p-5 rounded-xl space-y-3.5">
                    <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest block">Add New Project Specification</span>
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <input 
                            type="text" 
                            placeholder="Project Title (e.g., NEXT-Tech-Website)"
                            value={pTitle}
                            onChange={e => setPTitle(e.target.value)}
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                        <div>
                          <input 
                            type="text" 
                            placeholder="GitHub Link (optional)"
                            value={pGit}
                            onChange={e => setPGit(e.target.value)}
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <input 
                          type="text" 
                          placeholder="Technical Stack (e.g., React, Node, Express, MongoDB)"
                          value={pTech}
                          onChange={e => setPTech(e.target.value)}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <textarea
                          placeholder="Brief architectural details, accomplishments, and bullet logs..."
                          value={pDesc}
                          onChange={e => setPDesc(e.target.value)}
                          className="w-full h-24 text-xs p-2.5 border border-slate-200 rounded-lg resize-none bg-white leading-relaxed"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddProject}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 px-4 rounded-lg text-xs"
                      >
                        Save Project Entry
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingProject(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold p-2 px-3 rounded-lg text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {profile.projects.map((proj, idx) => (
                    <div key={proj.title} className="p-5 rounded-xl border border-slate-150 bg-slate-50/30 hover:border-slate-300 transition space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-extrabold text-slate-900">{proj.title}</h4>
                          {proj.github && (
                            <a href={proj.github} target="_blank" rel="noreferrer" className="text-[10px] text-blue-600 hover:underline inline-flex items-center gap-0.5 font-mono">
                              <Github className="w-3 h-3 text-slate-800" /> {proj.github}
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemoveProject(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                          title="Delete entry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed font-sans">{proj.description}</p>
                      
                      <div className="text-[10px] uppercase font-bold text-slate-450 tracking-wider flex items-center gap-1">
                        <span className="bg-slate-100 text-slate-700 py-1 px-2.5 rounded border border-slate-200/50">
                          Stack: {proj.techStack}
                        </span>
                      </div>
                    </div>
                  ))}

                  {profile.projects.length === 0 && (
                    <div className="text-center p-8 text-slate-400 italic text-xs">No project showcases registered. Add one to perfect matched opportunities.</div>
                  )}
                </div>

              </div>
            )}

            {/* WORK EXPERIENCE */}
            {activeSubTab === 'experience' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-slate-900">Work History & Internships</h3>
                    <p className="text-[11px] text-slate-400">Parsed timeline listings showing domain experience</p>
                  </div>
                  <button
                    onClick={() => setIsAddingExperience(!isAddingExperience)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Experience Entry
                  </button>
                </div>

                {isAddingExperience && (
                  <div className="border border-indigo-100 bg-indigo-50/15 p-5 rounded-xl space-y-3.5">
                    <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest block">Add Experience Record</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input 
                        type="text" 
                        placeholder="Role / Title" 
                        value={expRole}
                        onChange={e => setExpRole(e.target.value)}
                        className="text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                      />
                      <input 
                        type="text" 
                        placeholder="Employer Company" 
                        value={expCompany}
                        onChange={e => setExpCompany(e.target.value)}
                        className="text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                      />
                      <input 
                        type="text" 
                        placeholder="Duration (e.g., July 2025)" 
                        value={expDuration}
                        onChange={e => setExpDuration(e.target.value)}
                        className="text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] text-slate-400 font-bold block">Accomplishment bullets list</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="e.g., Completed a 1-month internship on Full Stack React Web Developer." 
                          value={expBullet}
                          onChange={e => setExpBullet(e.target.value)}
                          className="flex-1 text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddExpBullet}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-1 rounded-lg text-xs"
                        >
                          Add Bullet
                        </button>
                      </div>

                      {expBulletsList.length > 0 && (
                        <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                          {expBulletsList.map((b, bIdx) => (
                            <div key={bIdx} className="flex justify-between items-center gap-3 text-xs text-slate-650">
                              <span>• {b}</span>
                              <button 
                                type="button" 
                                onClick={() => handleRemoveExpBullet(bIdx)}
                                className="text-rose-500 hover:text-rose-700 font-bold shrink-0 text-[10px]"
                              >
                                Delete
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleSaveNewExperience}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 px-4 rounded-lg text-xs"
                      >
                        Save Record
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingExperience(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold p-2 px-3 rounded-lg text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {profile.experience.map((exp, idx) => (
                    <div key={idx} className="p-5 rounded-xl border border-slate-150 bg-slate-50/20 hover:border-slate-350 transition space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900">{exp.role}</h4>
                          <p className="text-xs text-slate-500 font-semibold">{exp.company} • {exp.duration}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveExperience(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition"
                          title="Remove entry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="pl-4 border-l-2 border-slate-200 space-y-1.5 mt-2">
                        {exp.bullets.map((b, bulletIdx) => (
                          <p key={bulletIdx} className="text-xs text-slate-600 leading-relaxed font-sans">• {b}</p>
                        ))}
                      </div>
                    </div>
                  ))}

                  {profile.experience.length === 0 && (
                    <div className="text-center p-8 text-slate-400 italic text-xs">No experience timeline items loaded. Add one to increase placement scores.</div>
                  )}
                </div>

              </div>
            )}

            {/* EDUCATION */}
            {activeSubTab === 'education' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-slate-900">Academic Education Indicators</h3>
                    <p className="text-[11px] text-slate-450">Degrees, institutional scopes and score clearances</p>
                  </div>
                  <button
                    onClick={() => setIsAddingEducation(!isAddingEducation)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Academic Level
                  </button>
                </div>

                {isAddingEducation && (
                  <div className="border border-indigo-100 bg-indigo-50/15 p-5 rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest block">Add Education Level</span>
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input 
                          type="text" 
                          placeholder="Institution (e.g. Gnanamani College)"
                          value={eduInst}
                          onChange={e => setEduInst(e.target.value)}
                          className="text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                        />
                        <input 
                          type="text" 
                          placeholder="Degree / Stream (e.g. B.E in CSE)"
                          value={eduDegree}
                          onChange={e => setEduDegree(e.target.value)}
                          className="text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input 
                          type="text" 
                          placeholder="Duration (e.g. 2022-2026)"
                          value={eduDuration}
                          onChange={e => setEduDuration(e.target.value)}
                          className="text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                        />
                        <input 
                          type="text" 
                          placeholder="Details (e.g. CGPA: 7.68)"
                          value={eduDetails}
                          onChange={e => setEduDetails(e.target.value)}
                          className="text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSaveNewEducation}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 px-4 rounded-lg text-xs"
                      >
                        Save Education
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingEducation(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold p-2 px-3 rounded-lg text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {profile.education.map((edu, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-150 bg-slate-50/20 hover:border-slate-350 transition flex justify-between items-center">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-slate-800 font-extrabold text-xs">
                          <GraduationCap className="w-4 h-4 text-slate-400" />
                          <span>{edu.degree}</span>
                        </div>
                        <div className="text-xs text-slate-600">
                          <span>{edu.institution}</span>
                          <span className="text-slate-400 font-mono text-[10px] ml-1.5">({edu.duration})</span>
                        </div>
                        {edu.details && (
                          <div className="text-[10px] font-mono text-emerald-800 bg-emerald-50 self-start inline-block py-0.5 px-2 rounded-md font-bold">
                            {edu.details}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleRemoveEducation(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition"
                        title="Remove academic tier"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
