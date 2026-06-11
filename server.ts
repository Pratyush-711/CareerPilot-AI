import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// File-based state persistence
const DB_FILE = path.join(process.cwd(), "db_store.json");

function getInitialData() {
  return {
    resumes: [],
    interviewSessions: [],
    roadmaps: [],
    activeChat: [
      {
        id: "welcome",
        role: "model",
        text: "Hello! I am your CareerPilot AI counselor. I can review your resume, run mock interviews, match you with jobs, and design custom learning roadmaps. How can I help you today?",
        timestamp: Date.now()
      }
    ],
    stats: {
      totalAnalyzedResumes: 0,
      averageAtsScore: 0,
      totalInterviewsSimulated: 0,
      totalChatMessages: 1,
      topSkillsExtracted: []
    },
    profile: {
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
    }
  };
}

function writeDatabase(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to database:", error);
  }
}

function readDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(data);
      if (!parsed.profile) {
        parsed.profile = getInitialData().profile;
        writeDatabase(parsed);
      }
      return parsed;
    }
  } catch (error) {
    console.error("Error reading database file:", error);
  }
  return getInitialData();
}

// Initialize Database if not exists
if (!fs.existsSync(DB_FILE)) {
  writeDatabase(getInitialData());
}

// Initialize Gemini SDK with User-Agent header and check key
let ai: GoogleGenAI | null = null;
const geminiKey = process.env.GEMINI_API_KEY;

if (geminiKey && geminiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini API initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini SDK:", err);
  }
} else {
  console.warn("GEMINI_API_KEY not found or is placeholder. Server will run in smart simulation/fallback mode.");
}

// API Routes

// Get full system data
app.get("/api/data", (req, res) => {
  const db = readDatabase();
  res.json(db);
});

// Update data state
app.post("/api/data", (req, res) => {
  try {
    const freshData = req.body;
    writeDatabase(freshData);
    res.json({ success: true, message: "Storage synched successfully" });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to sync state", details: err.message });
  }
});

// Resume analysis endpoint using Gemini
app.post("/api/resume-analyze", async (req, res) => {
  const { resumeText, fileName } = req.body;
  if (!resumeText || resumeText.trim() === "") {
    return res.status(400).json({ error: "Resume text content is required" });
  }

  // Update total stats tracking
  const db = readDatabase();
  db.stats.totalAnalyzedResumes = (db.stats.totalAnalyzedResumes || 0) + 1;

  if (!ai) {
    // Elegant fallback simulation
    const simulatedSkills = ["JavaScript", "React", "Node.js", "Express", "HTML5", "CSS3", "Git"];
    const simulatedSuggestions = [
      "Add detail about the impact of your React components (e.g., performance improvements).",
      "Mention experiences with databases like MongoDB or PostgreSQL.",
      "Add direct action verbs at the beginning of each project description bullet points.",
      "Incorporate unit testing frameworks like Jest or Mocha."
    ];
    const simulatedAnalysis = {
      id: "sim-" + Date.now(),
      timestamp: Date.now(),
      fileName: fileName || "PastedResume.txt",
      rawText: resumeText,
      atsScore: 72,
      extractedSkills: simulatedSkills,
      missingSkills: ["MongoDB", "TypeScript", "Tailwind CSS", "Jest"],
      suggestions: simulatedSuggestions,
      suggestedRoles: ["Junior Web Developer", "Frontend Engineer", "React Developer"]
    };

    db.resumes.push(simulatedAnalysis);
    // Recalculate average score
    const scores = db.resumes.map((r: any) => r.atsScore);
    db.stats.averageAtsScore = Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length);
    // Add skills count
    simulatedSkills.forEach(skill => {
      const match = db.stats.topSkillsExtracted.find((s: any) => s.name.toLowerCase() === skill.toLowerCase());
      if (match) {
        match.count += 1;
      } else {
        db.stats.topSkillsExtracted.push({ name: skill, count: 1 });
      }
    });

    writeDatabase(db);
    return res.json(simulatedAnalysis);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `
        Analyze the following resume text. Focus on technical skill parsing, alignment with ATS standards, suggestion generation, and career tracking.
        
        Resume text to analyze:
        """
        ${resumeText}
        """
      `,
      config: {
        systemInstruction: "You are an elite corporate technical recruiter and ATS (Applicant Tracking System) optimization algorithm. Extract real skills, evaluate formatting & descriptions for ATS optimization, issue actionable bullet suggestions, and provide list of matching general job titles. Return structured JSON exactly matching the requested schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            atsScore: {
              type: Type.INTEGER,
              description: "ATS score out of 100 based on readability, impact verbs, structural layout, and standard section elements."
            },
            extractedSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of technical tools, languages, software, or clear concepts parsed from the resume."
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "High-value industry skills typically expected alongside the candidate's core stack but missing from this resume."
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Actionable strategies to boost their ATS score, e.g., using quantitative impact metrics, section reordering, or rewording action phrases."
            },
            suggestedRoles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 standard, current high-match digital job titles for this candidate's background."
            }
          },
          required: ["atsScore", "extractedSkills", "missingSkills", "suggestions", "suggestedRoles"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    const resumeAnalysis = {
      id: "res-" + Date.now(),
      timestamp: Date.now(),
      fileName: fileName || "Uploaded_Resume.txt",
      rawText: resumeText,
      atsScore: parsed.atsScore || 65,
      extractedSkills: parsed.extractedSkills || [],
      missingSkills: parsed.missingSkills || [],
      suggestions: parsed.suggestions || [],
      suggestedRoles: parsed.suggestedRoles || ["Software Engineer"]
    };

    db.resumes.push(resumeAnalysis);
    const scores = db.resumes.map((r: any) => r.atsScore);
    db.stats.averageAtsScore = Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length);

    // Update top extracted skills stats
    (parsed.extractedSkills || []).forEach((skill: string) => {
      const match = db.stats.topSkillsExtracted.find((s: any) => s.name.toLowerCase() === skill.toLowerCase());
      if (match) {
        match.count += 1;
      } else {
        db.stats.topSkillsExtracted.push({ name: skill, count: 1 });
      }
    });
    // Sort skills
    db.stats.topSkillsExtracted.sort((a: any, b: any) => b.count - a.count);

    writeDatabase(db);
    res.json(resumeAnalysis);
  } catch (err: any) {
    console.error("Error analyzing resume with Gemini:", err);
    res.status(500).json({ error: "Resume analysis failed", details: err.message });
  }
});

// Profile extractor endpoint using Gemini or high-quality simulation fallback
app.post("/api/profile/generate", async (req, res) => {
  const { resumeText } = req.body;
  if (!resumeText || resumeText.trim() === "") {
    return res.status(400).json({ error: "No resume text found to generate profile" });
  }

  if (!ai) {
    // Elegant fallback simulation
    const simulatedProfile = {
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

    return res.json(simulatedProfile);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `
        Analyze the following resume text. Extract details and construct a user profile in the requested structured JSON form. Make sure to capture their personal name, title, contact details, parsed summary, their skills (categorized neatly into up to 8 logical categories), their academic history, their projects, and their developer experience.
        
        Resume text:
        """
        ${resumeText}
        """
      `,
      config: {
        systemInstruction: "You are an automated resume-parsing and user profile building assistant. Extract all resume information exactly as-is into clean structured JSON formats. Fill in as much precise, professional detail as possible without omitting any bullet points or technical libraries mentioned.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            title: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            linkedin: { type: Type.STRING },
            github: { type: Type.STRING },
            summary: { type: Type.STRING },
            skills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["category", "tags"]
              }
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  degree: { type: Type.STRING },
                  institution: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  details: { type: Type.STRING }
                },
                required: ["degree", "institution", "duration", "details"]
              }
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  techStack: { type: Type.STRING },
                  github: { type: Type.STRING }
                },
                required: ["title", "description", "techStack"]
              }
            },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["role", "company", "duration", "bullets"]
              }
            },
            languages: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["name", "title", "email", "phone", "linkedin", "github", "summary", "skills", "education", "projects", "experience", "languages"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err: any) {
    console.error("Error building profile with Gemini:", err);
    res.status(500).json({ error: "Profile generation failed", details: err.message });
  }
});

// Career Counselor Chatbot Endpoint
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Conversation history 'messages' array is required" });
  }

  // Update total chats simulated
  const db = readDatabase();
  db.stats.totalChatMessages = (db.stats.totalChatMessages || 0) + 1;
  writeDatabase(db);

  if (!ai) {
    // Static counselor chatbot fallback response
    const lastUserMsg = messages[messages.length - 1]?.text || "";
    let simulatedResponse = "That is a great career path decision! To reach that milestone, I suggest creating robust side-projects in your target tech, updating your resume to optimize for standard keywords, and practicing technical mock interviews here in the Simulator.";
    
    if (lastUserMsg.toLowerCase().includes("java")) {
      simulatedResponse = "Becoming a professional Java Developer involves learning Java Core mechanics (Multithreading, Lambdas, Streams API), understanding Spring Boot (MVC, security, JPA), and mastering databases like PostgreSQL or MySQL. Make sure to build a fully deployable REST API with Spring Boot as your portfolio piece.";
    } else if (lastUserMsg.toLowerCase().includes("mern") || lastUserMsg.toLowerCase().includes("react")) {
      simulatedResponse = "For MERN developers, recruiter-impressing projects must go beyond basic CRUD. Consider building: 1. A real-time collaboration canvas or document editor. 2. A dashboard featuring full OAuth login, charts, and robust API endpoints with Express. Make sure to bundle your Express backend as ES-modules and deploy cleanly.";
    } else if (lastUserMsg.toLowerCase().includes("interview")) {
      simulatedResponse = "Prepare for interviews by reviewing both critical high-frequency algorithms (e.g., sliding window, caching, tree traversals) and core system architecture principles. Jump onto our Interview Simulator panel here on CareerPilot! I can evaluate your typed or spoken answers instantly.";
    }

    return res.json({
      id: "sim-chat-" + Date.now(),
      role: "model",
      text: simulatedResponse,
      timestamp: Date.now()
    });
  }

  try {
    const systemIns = `You are "CareerPilot AI", an elegant, encouraging, high-level corporate career pilot and job preparation assistant.
      You help junior and mid-level engineers find resources, understand tech concepts, craft project profiles, optimize search workflows, and gain mock confidence.
      Keep content professional, formatting beautifully structured with appropriate Markdown list sections, bold text, and code block tags if necessary. Never list code folders unless requested. Describe paths step-by-step.`;

    // Map conversation formatted for Gemini Chat API
    const chatFeed = messages.map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    // Extract the latest query
    const userPrompt = chatFeed.pop()?.parts[0]?.text || "Hello";

    const chatInstance = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: systemIns,
      },
      history: chatFeed
    });

    const response = await chatInstance.sendMessage({ message: userPrompt });

    res.json({
      id: "msg-" + Date.now(),
      role: "model",
      text: response.text || "I am processing your professional inquiry...",
      timestamp: Date.now()
    });
  } catch (err: any) {
    console.error("Gemini chatbot error:", err);
    res.status(500).json({ error: "Chat service is currently offline", details: err.message });
  }
});

// Dynamic Learning Roadmap Generator
app.post("/api/roadmap/generate", async (req, res) => {
  const { targetRole, currentSkills } = req.body;
  if (!targetRole) {
    return res.status(400).json({ error: "Target job title is required to plan a learning path" });
  }

  if (!ai) {
    // Generate simulated roadmaps
    const simulatedRoadmap = {
      id: "road-" + Date.now(),
      timestamp: Date.now(),
      targetRole: targetRole,
      milestones: [
        {
          id: "m1",
          title: "Phase 1: Foundations & Language core elements",
          duration: "Month 1",
          topics: [
            { id: "t11", name: "Master core syntax, OOP fundamentals & dynamic types", completed: false },
            { id: "t12", name: "Learn modern styling standards (Tailwind, Flexbox/Grid)", completed: false },
            { id: "t13", name: "Explore modular code structures and asynchronous control blocks", completed: false }
          ]
        },
        {
          id: "m2",
          title: "Phase 2: Core Engineering & Libraries",
          duration: "Month 2",
          topics: [
            { id: "t21", name: "Understand reactive UI states, dynamic hooks, and dependency arrays", completed: false },
            { id: "t22", name: "Explore state containers, context layers, and routing", completed: false },
            { id: "t23", name: "Integrate third-party interface guidelines or icons libraries", completed: false }
          ]
        },
        {
          id: "m3",
          title: "Phase 3: Back-End servers & persistent data storage",
          duration: "Month 3",
          topics: [
            { id: "t31", name: "Set up sandboxed Node/Express servers with REST interfaces", completed: false },
            { id: "t32", name: "Design relational models or Firestore collections for durable storage", completed: false },
            { id: "t33", name: "Apply proper authorization/authentication protocols", completed: false }
          ]
        },
        {
          id: "m4",
          title: "Phase 4: Optimization, Tests & Continuous Integration",
          duration: "Month 4",
          topics: [
            { id: "t41", name: "Implement continuous test sweeps & mock frameworks", completed: false },
            { id: "t42", name: "Optimize bundle loads, caching rules, and asset sizing", completed: false },
            { id: "t43", name: "Deploy to scalable servers or cloud runs with secure env configurations", completed: false }
          ]
        }
      ],
      isCompleted: false
    };

    const db = readDatabase();
    db.roadmaps.push(simulatedRoadmap);
    writeDatabase(db);
    return res.json(simulatedRoadmap);
  }

  try {
    const userPrompt = `Generate a rigorous, professional 4-month dynamic learning roadmap designed for standard industrial entry-level or mid-level recruitment as a "${targetRole}". 
      My current highlighted skill counts are: [${(currentSkills || []).join(", ")}].
      Take into account what I already know, and generate 4 modular, logical milestone months. Include specific learning items for each.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: "You are an elite technical educator. Outline a progressive, month-by-month learning curriculum with clear titles, specific duration strings, and highly targeted granular practical subtopics. Ensure the subtopics are distinct. Return structured JSON matching the database schema properties.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            milestones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "A simple short code, e.g., 'm1', 'm2'" },
                  title: { type: Type.STRING, description: "Actionable thematic title for this milestone, e.g., 'Month 1: Frontend deep dive'" },
                  duration: { type: Type.STRING, description: "Timeframe label, e.g., 'Month 1', 'Weeks 1-4'" },
                  topics: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING, description: "Topics ID, e.g., 't1_1', 't1_2'" },
                        name: { type: Type.STRING, description: "Topic content explanation, e.g., 'Master state hooks & React Router integrations'" }
                      },
                      required: ["id", "name"]
                    }
                  }
                },
                required: ["id", "title", "duration", "topics"]
              }
            }
          },
          required: ["milestones"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    const roadmapMilestones = (parsed.milestones || []).map((ms: any) => ({
      id: ms.id || "ms-" + Math.random().toString(36).substring(2, 6),
      title: ms.title || "Next Milestone",
      duration: ms.duration || "Next phase",
      topics: (ms.topics || []).map((t: any) => ({
        id: t.id || "top-" + Math.random().toString(36).substring(2, 6),
        name: t.name || "Topic name",
        completed: false
      }))
    }));

    const completeRoadmap = {
      id: "road-" + Date.now(),
      timestamp: Date.now(),
      targetRole: targetRole,
      milestones: roadmapMilestones,
      isCompleted: false
    };

    const db = readDatabase();
    db.roadmaps.push(completeRoadmap);
    writeDatabase(db);

    res.json(completeRoadmap);
  } catch (err: any) {
    console.error("Roadmap generation failed with Gemini:", err);
    res.status(500).json({ error: "Roadmap compiler error", details: err.message });
  }
});

// AI Interview Simulator Questions Engine
app.post("/api/interview/generate", async (req, res) => {
  const { role, type } = req.body; // type: 'Technical' | 'HR'
  if (!role) {
    return res.status(400).json({ error: "Target job role is required to simulate interactive questions" });
  }
  const category = type || "Technical";

  if (!ai) {
    const list = category === "Technical" ? [
      { id: "q1", text: "Explain the virtual DOM algorithm inside React and how dynamic reconciliations work." },
      { id: "q2", text: "What are the core differences between SQL relation joins and Mongo aggregation/pipeline rules?" },
      { id: "q3", text: "How does Node.js manage concurrent asynchronous requests inside its Event Loop under heavy load?" },
      { id: "q4", text: "Describe how you handle application-wide security credentials like secret API keys in server configurations." }
    ] : [
      { id: "q1", text: "Tell me about a time you encountered a severe conflict within a development squad. How was consensus reached?" },
      { id: "q2", text: "Explain your process for handling feature scope creep when tight launcher deadlines approach." },
      { id: "q3", text: "Why do you want to join this career path, and what excites you about building high-load software architectures?" },
      { id: "q4", text: "How do you split your technical focus when managing a heavy schedule with high-stress releases?" }
    ];

    return res.json({ questions: list.map(q => ({ ...q, category })) });
  }

  try {
    const prompt = `Generate 4 sophisticated, realistic, and highly relevant ${category} interview questions for a candidate chasing a role as a specialized "${role}". 
      Each question must be challenging, professional, and require a concise developer answer.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an elite Lead Architect and tech recruiting director. Issue 4 interview problems aligned with ${category} recruitment metrics. Make sure they test real-world developer reasoning. Return structured JSON matches.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "A simple question index short code, e.g. 'q1', 'q2'" },
                  text: { type: Type.STRING, description: "The full question text to ask the applicant" }
                },
                required: ["id", "text"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    const formattedQuestions = (parsed.questions || []).map((q: any) => ({
      id: q.id || "qi-" + Math.random().toString(36).substring(2, 6),
      text: q.text || "Core technical problem query?",
      category
    }));

    res.json({ questions: formattedQuestions });
  } catch (err: any) {
    console.error("Interview matching algorithm failed:", err);
    res.status(500).json({ error: "Failed to construct interview loop", details: err.message });
  }
});

// AI Response Evaluator for Interview Answers
app.post("/api/interview/evaluate", async (req, res) => {
  const { question, answer } = req.body;
  if (!question || !answer) {
    return res.status(400).json({ error: "Both question text and candidate response are required for grading" });
  }

  // Track simulated stats counters
  const db = readDatabase();
  db.stats.totalInterviewsSimulated = (db.stats.totalInterviewsSimulated || 0) + 1;
  writeDatabase(db);

  if (!ai) {
    // Dynamic fallbacks based on length/substance
    const textLen = answer.trim().length;
    let fallbackScore = 75;
    let fallbackReview = "Good start! You explained the primary terms, but could enhance your score significantly by describing practical developer trade-offs, mentioning specific architecture guidelines, or giving quantitative structural examples from your projects.";
    
    if (textLen < 20) {
      fallbackScore = 40;
      fallbackReview = "The response is too brief. Please provide a more detailed explanation covering execution patterns, architecture, and developer workflows.";
    } else if (textLen > 150) {
      fallbackScore = 88;
      fallbackReview = "Excellent response! You demonstrated strong vocabulary, laid out clear development steps, and referenced relevant full-stack layers.";
    }

    return res.json({
      score: fallbackScore,
      review: fallbackReview,
      modelAnswer: "A stellar response should clearly state: 1. Core design principles. 2. Implementation details using standard React components or backend models. 3. System performance optimizations, error catches, and real-world deployment challenges."
    });
  }

  try {
    const userPrompt = `
      Evaluate this candidate response during a simulated technical/HR mock interview.
      
      Question Asked:
      "${question}"
      
      Candidate's Answer Given:
      "${answer}"
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: `You are an elite engineering director evaluating a candidate's verbal or typed response.
          Grade the response with a precise score (0 to 100).
          Issue a constructive 'review' highlighting what details they hit, any technical assumptions they skipped, and clear ways to improve.
          Provide a highly technical 'modelAnswer' portraying how an expert developer would answer this question concisely and impressively.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "Final evaluation score out of 100 based on technical depth, accuracy, clarity, and industry terminology."
            },
            review: {
              type: Type.STRING,
              description: "Detailed, constructive feedback outlining accomplishments and missing architectural details."
            },
            modelAnswer: {
              type: Type.STRING,
              description: "A comprehensive, impressive expert sample response outlining best industrial developer standards."
            }
          },
          required: ["score", "review", "modelAnswer"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      score: parsed.score || 70,
      review: parsed.review || "Strong effort! Keep optimizing architectural explanations.",
      modelAnswer: parsed.modelAnswer || "An expert model answer incorporates proper design patterns and error-resilient guidelines."
    });
  } catch (err: any) {
    console.error("Evaluation pipeline failed:", err);
    res.status(500).json({ error: "Failed to compile grading criteria", details: err.message });
  }
});

// Skill-Aligned Job Recommendations Generator
app.post("/api/jobs/recommend", async (req, res) => {
  const { skills } = req.body;
  const matchSkills = skills || [];

  if (!ai) {
    const fallbackJobs = [
      {
        id: "job1",
        title: "Full Stack Engineer",
        company: "InnovateTech Global",
        location: "Remote (India)",
        salary: "₹12,00,000 - ₹18,00,000 / year",
        matchScore: 92,
        matchingSkills: matchSkills.slice(0, 4),
        missingSkills: ["TypeScript", "Docker"],
        description: "Join an agile squad designing top-tier client dashboards, modular web servers, and distributed transactional datasets. Excellent growth prospects.",
        applyLink: "#apply"
      },
      {
        id: "job2",
        title: "React Web Architect",
        company: "StellarFlow Labs",
        location: "Hybrid (Bengaluru)",
        salary: "₹14,00,000 - ₹22,00,000 / year",
        matchScore: 88,
        matchingSkills: matchSkills.slice(0, 3).concat(["React"]),
        missingSkills: ["GraphQL", "Redux"],
        description: "Focus on UI/UX excellence, modular Tailwind-styling components, state container structures, and dynamic transition animations.",
        applyLink: "#apply"
      },
      {
        id: "job3",
        title: "Backend API Specialist",
        company: "DataEngine.io",
        location: "Remote (Global)",
        salary: "$70,000 - $95,000 / year",
        matchScore: 82,
        matchingSkills: matchSkills.filter((sk: string) => ["node", "express"].includes(sk.toLowerCase())),
        missingSkills: ["Redis", "AWS CloudRun"],
        description: "Own the development of high-speed servers, robust REST endpoints, telemetry streams, and database models.",
        applyLink: "#apply"
      }
    ];

    return res.json({ jobs: fallbackJobs });
  }

  try {
    const prompt = `Based on the following extracted technical skills from the user's career pilot analysis: [${matchSkills.join(", ")}], 
      generate 3 highly appropriate, standard, and realistic open engineering job recommendations featuring real-world description standards. 
      Estimate high-match scores, salary expectations, standard locations, and highlight exact matches and typical missing skills.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional corporate talent matcher. Generate real-to-life job summaries matching the customer's structural skill indicators. Include realistic companies. Use standard regions or remote labels. Return structured JSON exactly matching properties.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            jobs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  company: { type: Type.STRING },
                  location: { type: Type.STRING },
                  salary: { type: Type.STRING },
                  matchScore: { type: Type.INTEGER },
                  matchingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  description: { type: Type.STRING },
                  applyLink: { type: Type.STRING }
                },
                required: ["id", "title", "company", "location", "matchScore", "matchingSkills", "missingSkills", "description"]
              }
            }
          },
          required: ["jobs"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    const jobs = (parsed.jobs || []).map((j: any, idx: number) => ({
      id: j.id || "job-" + idx + "-" + Date.now(),
      title: j.title || "Software Engineer",
      company: j.company || "Global Tech Inc",
      location: j.location || "Remote",
      salary: j.salary || "Competitive Market Rate",
      matchScore: j.matchScore || 80,
      matchingSkills: j.matchingSkills || [],
      missingSkills: j.missingSkills || [],
      description: j.description || "Excellent career opportunity to apply full-stack tools in lightweight frameworks.",
      applyLink: "#apply"
    }));

    res.json({ jobs });
  } catch (err: any) {
    console.error("Job compiler algorithm failed:", err);
    res.status(500).json({ error: "Failed to compute job matching pipeline", details: err.message });
  }
});

// Cover Letter Generator
app.post("/api/cover-letter/create", async (req, res) => {
  const { jobTitle, company, skills, careerObjectives } = req.body;
  if (!jobTitle) {
    return res.status(400).json({ error: "Job title and description target are required for letter matching." });
  }

  if (!ai) {
    const sampleCoverStr = `Dear Hiring Manager at ${company || "Target Tech Organization"},\n\nI am writing to express my eager interest in the open ${jobTitle} opportunity. With direct, hands-on capabilities building responsive components using React, coding Node/Express web services, and styling systems using utility frameworks like Tailwind CSS, I am fully equipped to drive high-quality iterations in your engineering unit.\n\nOver my development milestones, I have prioritized modular code architecture, type safety, and direct user satisfaction. Connecting my skills in [${(skills || []).join(", ")}] with your team’s focus, I am confident we can raise development velocities. Thank you for your review.\n\nSincerely,\nYour CareerPilot Candidate`;
    return res.json({ coverLetter: sampleCoverStr });
  }

  try {
    const prompt = `Generate a high-impact, polished, and beautifully written cover letter for an applicant applying to the "${jobTitle}" position at "${company || "Target Tech Inc."}".
      Highlight these technical skills: [${(skills || []).join(", ")}]. 
      Incorporate these brief career objectives or notes: "${careerObjectives || "Deliver scalable modules, learn progressive fullstack design patterns, and maximize code craft"}".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional resume writer and recruitment career counselor. Generate a focused, tailored, single-page, professional cover letter that stays human, direct, highly persuasive, and clearly emphasizes structural engineering skills without unnecessary fluff. Return plain string text in your response.",
      }
    });

    res.json({ coverLetter: response.text || "Failed to generate professional career cover letter details." });
  } catch (err: any) {
    console.error("Error creating custom cover letter:", err);
    res.status(500).json({ error: "Failed to generate cover letter", details: err.message });
  }
});

// Configure Vite middleware in development mode
let viteServerPromise: any = null;
if (process.env.NODE_ENV !== "production") {
  viteServerPromise = createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await viteServerPromise;
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerPilot API & Web Server running on http://localhost:${PORT}`);
  });
}

startServer();
