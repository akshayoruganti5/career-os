import {
  CareerPathOption,
  CareerRoadmap,
  OpportunityItem,
  ProjectPlan,
  StudentProfile,
} from "../types/career";

export const STUDENT_AVATAR_URL =
  "/src/assets/images/avatar_student_companion_1796288970102.jpg";
export const WORKSPACE_BANNER_URL =
  "/src/assets/images/career_studio_workspace_1796288969659.jpg";

export const EDUCATION_STAGES = [
  "Class 10",
  "Class 11–12",
  "Undergraduate",
  "Final Year / Grad",
] as const;

export const SUGGESTED_INTERESTS = [
  "AI & Software Systems",
  "Visual & Product Design",
  "Data & Economics",
  "Biotech & Medicine",
  "Climate & Energy",
  "Robotics & Hardware",
  "Media & Storytelling",
  "Finance & Markets",
];

export const DEFAULT_PROFILE: StudentProfile = {
  name: "Ananya Verma",
  stage: "Class 11–12",
  stream: "Science (PCM + Computer Science)",
  interests: ["AI & Software Systems", "Visual & Product Design", "Data & Economics"],
  skills: [
    { id: "sk-1", name: "Python Fundamentals", level: "Intermediate", hoursLogged: 28, targetHours: 40 },
    { id: "sk-2", name: "HTML, CSS & JavaScript", level: "Beginner", hoursLogged: 14, targetHours: 35 },
    { id: "sk-3", name: "Problem Solving & Logic", level: "Intermediate", hoursLogged: 22, targetHours: 30 },
    { id: "sk-4", name: "Technical Writing", level: "Beginner", hoursLogged: 8, targetHours: 20 },
  ],
  goal: "Choose the right college degree, build 2 standout projects, and prepare for a first tech internship.",
  hoursPerWeek: 10,
  locationPreference: "Global / Remote & Hybrid",
  targetCareer: "Full-Stack & AI Product Engineer",
};

export const STARTER_PRESETS: { label: string; profile: StudentProfile }[] = [
  {
    label: "Class 10 Explorer",
    profile: {
      name: "Rohan Nair",
      stage: "Class 10",
      stream: "General Secondary (Choosing Class 11 Stream)",
      interests: ["Visual & Product Design", "AI & Software Systems", "Media & Storytelling"],
      skills: [
        { id: "sk-c10-1", name: "Scratch & Logic Puzzles", level: "Intermediate", hoursLogged: 16, targetHours: 25 },
        { id: "sk-c10-2", name: "Figma & Wireframing", level: "Beginner", hoursLogged: 6, targetHours: 20 },
        { id: "sk-c10-3", name: "Public Speaking", level: "Beginner", hoursLogged: 10, targetHours: 20 },
      ],
      goal: "Decide between Science, Commerce, or Design-focused streams for Class 11 and explore real careers early.",
      hoursPerWeek: 6,
      locationPreference: "India & Global Universities",
      targetCareer: "Product Designer & UX Technologist",
    },
  },
  {
    label: "Class 12 Builder",
    profile: DEFAULT_PROFILE,
  },
  {
    label: "Undergrad Internship Seeker",
    profile: {
      name: "Meera Kapoor",
      stage: "Undergraduate",
      stream: "B.Tech / B.S. Computer Science (Year 2)",
      interests: ["AI & Software Systems", "Data & Economics", "Climate & Energy"],
      skills: [
        { id: "sk-ug-1", name: "TypeScript & React", level: "Intermediate", hoursLogged: 42, targetHours: 60 },
        { id: "sk-ug-2", name: "Data Structures & Algorithms", level: "Intermediate", hoursLogged: 35, targetHours: 70 },
        { id: "sk-ug-3", name: "SQL & API Design", level: "Beginner", hoursLogged: 18, targetHours: 40 },
        { id: "sk-ug-4", name: "Git & Linux Workflow", level: "Intermediate", hoursLogged: 20, targetHours: 30 },
      ],
      goal: "Build 2 production-grade portfolio projects and land a paid summer software engineering internship.",
      hoursPerWeek: 14,
      locationPreference: "Remote & Major Tech Hubs",
      targetCareer: "Full-Stack & AI Product Engineer",
    },
  },
];

export const CAREER_CATALOG: CareerPathOption[] = [
  {
    id: "career-swe-ai",
    title: "Full-Stack & AI Product Engineer",
    domain: "Software & Artificial Intelligence",
    summary:
      "Design and ship end-to-end web products, backend APIs, and applied AI workflows that solve real user problems.",
    entryPathFromCurrentStage:
      "Focus on math, logic, and one programming language now; build 3 real deployed apps during college to secure a summer internship.",
    salaryOutlook: "$75k–$145k entry global · ₹10L–₹28L India",
    demandLevel: "High Growth",
    recommendedSubjects: ["Mathematics", "Computer Science", "Physics / Logic"],
    coreSkills: ["TypeScript & React", "Python & APIs", "SQL Databases", "System Design"],
    firstActionThisWeek:
      "Build and deploy a single-page utility app that solves a real annoyance in your daily school or college routine.",
    stages: {
      class10: "Pick Mathematics + Computer Science/IT if available; learn Python basics and build small CLI or web experiments.",
      class12: "Master problem-solving fundamentals, ship 2 hosted web projects on GitHub, and prepare for engineering or CS entrance.",
      college: "Deepen Data Structures, backend APIs, and databases; contribute to hackathons and secure a Year 2–3 internship.",
      firstJob: "Target Junior Software Engineer or Product Engineer roles with a live portfolio of 3 documented projects.",
    },
  },
  {
    id: "career-ux-product",
    title: "Product Designer & UX Technologist",
    domain: "Design & Human-Computer Interaction",
    summary:
      "Bridge user research, visual systems, and interactive prototyping to make complex software intuitive and accessible.",
    entryPathFromCurrentStage:
      "Any stream (Arts, Commerce, or Science) works. Start redesigning everyday apps in Figma and learning basic HTML/CSS.",
    salaryOutlook: "$65k–$125k entry global · ₹8L–₹20L India",
    demandLevel: "Steady Demand",
    recommendedSubjects: ["Visual Arts / Design", "Psychology", "Computer Applications"],
    coreSkills: ["Figma Systems", "User Research", "Interaction Prototyping", "HTML & CSS"],
    firstActionThisWeek:
      "Pick one confusing mobile app you use, sketch 3 usability improvements on paper, and recreate them in Figma.",
    stages: {
      class10: "Study visual composition, observe how people use everyday tools, and start a sketchbook or Figma playground.",
      class12: "Build 2 case studies showing problem -> research -> prototype; explore B.Des, HCI, or CS+Design degrees.",
      college: "Intern with early-stage startups, learn design systems and frontend code, and polish a narrative portfolio site.",
      firstJob: "Apply for Associate Product Designer or Design Engineer roles with 3 end-to-end case studies.",
    },
  },
  {
    id: "career-data-analytics",
    title: "Data Scientist & Decision Analyst",
    domain: "Data, Statistics & Economics",
    summary:
      "Turn messy operational, scientific, or financial datasets into forecasts, experiments, and clear strategic decisions.",
    entryPathFromCurrentStage:
      "Strong Statistics and Mathematics are your superpower. Pair Excel/SQL literacy with Python data notebooks.",
    salaryOutlook: "$70k–$130k entry global · ₹9L–₹22L India",
    demandLevel: "High Growth",
    recommendedSubjects: ["Mathematics & Statistics", "Economics", "Computer Science"],
    coreSkills: ["Python (Pandas)", "SQL Querying", "Probability & Stats", "Data Storytelling"],
    firstActionThisWeek:
      "Download a public dataset (sports, weather, or city transit) and write a 1-page visual summary of 3 surprising patterns.",
    stages: {
      class10: "Build intuition for percentages, charts, and probability; explore spreadsheets on real hobbies or sports stats.",
      class12: "Strengthen calculus and statistics; learn Python notebooks and SQL basics using public datasets.",
      college: "Run A/B testing case studies, master SQL + visualization, and intern on a product analytics or research team.",
      firstJob: "Apply for Junior Data Analyst, Business Intelligence, or Associate Data Scientist positions.",
    },
  },
  {
    id: "career-fintech-quant",
    title: "FinTech & Financial Analyst",
    domain: "Finance, Markets & Strategy",
    summary:
      "Evaluate business models, build financial forecasts, and modernize payment, lending, or investment platforms.",
    entryPathFromCurrentStage:
      "Commerce with Maths or Science (PCM) both keep this path wide open. Combine accounting literacy with Python/SQL.",
    salaryOutlook: "$70k–$135k entry global · ₹8L–₹24L India",
    demandLevel: "Consistent Demand",
    recommendedSubjects: ["Applied Mathematics", "Economics", "Accountancy / Business"],
    coreSkills: ["Financial Modeling", "SQL & Excel", "Corporate Valuation", "Risk Analysis"],
    firstActionThisWeek:
      "Read one public company's annual report summary and map out how they earn revenue and control costs.",
    stages: {
      class10: "Understand budgeting, compounding, and how everyday businesses make money; keep Mathematics strong.",
      class12: "Choose Commerce+Maths or PCM; explore Economics/Finance degrees and build spreadsheet fluency.",
      college: "Analyze real companies, complete equity or fintech product internships, and learn SQL + Python automation.",
      firstJob: "Step into Analyst roles at fintech startups, corporate finance teams, or investment research firms.",
    },
  },
  {
    id: "career-biotech-health",
    title: "Bioinformatics & HealthTech Specialist",
    domain: "Biotechnology & Computational Biology",
    summary:
      "Combine molecular biology with computation to accelerate diagnostics, genomics, and digital healthcare systems.",
    entryPathFromCurrentStage:
      "Keep Biology and Mathematics/CS paired if possible in Class 11–12; computational skills multiply bio career options.",
    salaryOutlook: "$68k–$120k entry global · ₹7L–₹18L India",
    demandLevel: "Emerging Growth",
    recommendedSubjects: ["Biology", "Chemistry", "Mathematics / Computer Science"],
    coreSkills: ["Genomic Data Tools", "Python / R", "Biostatistics", "Lab & Clinical Literacy"],
    firstActionThisWeek:
      "Explore an open biological database like NCBI and trace how sequence data connects to real medical diagnostics.",
    stages: {
      class10: "Pair curiosity in life sciences with strong quantitative and computing habits.",
      class12: "Take PCB with Math or Computer Science; look at Biotech, Biomedical Engineering, or Bioinformatics degrees.",
      college: "Join a faculty research lab early, analyze real biological datasets in Python/R, and publish a mini-paper.",
      firstJob: "Join biotech R&D teams, clinical data platforms, or health-tech product engineering groups.",
    },
  },
];

export const DEFAULT_ROADMAP: CareerRoadmap = {
  careerTitle: "Full-Stack & AI Product Engineer",
  overview:
    "A structured 4-phase progression tailored for a Class 11–12 student with Python fundamentals, taking you from foundational computing habits through university internships to your first full-time engineering role.",
  estimatedTimeline: "3.5 – 4 Years (Step-by-Step from Class 11–12 to First Offer)",
  phases: [
    {
      id: "phase-1",
      phaseNumber: 1,
      title: "Foundations & Academic Alignment",
      stageLabel: "Class 11–12 (Current Stage)",
      timeframe: "Months 1 – 6",
      summary:
        "Lock in core Mathematics and computing fluency while shipping your first two small, real web utilities.",
      milestones: [
        {
          id: "m-1",
          title: "Complete HTML, CSS & Modern JavaScript Core",
          description:
            "Move beyond syntax tutorials by building interactive DOM widgets, responsive layouts, and clean forms without frameworks first.",
          category: "Core Skill",
          estimatedHours: 24,
          resourceHint: "MDN Web Docs · JavaScript.info",
          completed: true,
        },
        {
          id: "m-2",
          title: "Version Control with Git & Public GitHub Profile",
          description:
            "Learn branching, commits, and README writing. Host every small experiment cleanly on GitHub.",
          category: "Tooling",
          estimatedHours: 8,
          resourceHint: "GitHub Skills Interactive Courses",
          completed: true,
        },
        {
          id: "m-3",
          title: "Build & Deploy Study Focus & Exam Tracker",
          description:
            "Create a practical web tool for your own Class 12 board/entrance prep and deploy it to a live URL.",
          category: "Project",
          estimatedHours: 18,
          resourceHint: "React + Tailwind CSS Starter",
          completed: false,
        },
      ],
    },
    {
      id: "phase-2",
      phaseNumber: 2,
      title: "Full-Stack Depth & Problem Solving",
      stageLabel: "Undergraduate Year 1 – 2",
      timeframe: "Months 7 – 18",
      summary:
        "Develop backend, database, and algorithmic fundamentals so you can architect complete software products.",
      milestones: [
        {
          id: "m-4",
          title: "Master TypeScript, React & REST APIs",
          description:
            "Build type-safe client interfaces backed by Express or Node.js servers and real PostgreSQL/SQL schemas.",
          category: "Core Skill",
          estimatedHours: 45,
          resourceHint: "Full Stack Open · TypeScript Handbook",
          completed: false,
        },
        {
          id: "m-5",
          title: "Data Structures & Algorithms Rhythm",
          description:
            "Solve 120 curated problems across arrays, trees, graphs, and dynamic programming at a steady 3 problems/week pace.",
          category: "Interview Prep",
          estimatedHours: 60,
          resourceHint: "NeetCode 150 · Visualgo",
          completed: false,
        },
        {
          id: "m-6",
          title: "Participate in 2 Student Hackathons",
          description:
            "Collaborate in a 3-person team under a 48-hour deadline to practice rapid scoping, API integration, and pitching.",
          category: "Experience",
          estimatedHours: 36,
          resourceHint: "MLH Seasons · Devpost",
          completed: false,
        },
      ],
    },
    {
      id: "phase-3",
      phaseNumber: 3,
      title: "Portfolio Projects & First Internship",
      stageLabel: "Undergraduate Year 2 – 3",
      timeframe: "Months 19 – 30",
      summary:
        "Stand out from generic resumes with documented production projects and land your first paid engineering internship.",
      milestones: [
        {
          id: "m-7",
          title: "Ship Capstone Applied-AI Web Application",
          description:
            "Build an end-to-end tool using structured LLM outputs, user persistence, and clear architectural documentation.",
          category: "Project",
          estimatedHours: 40,
          resourceHint: "Google Gemini API · Cloud Run / Vercel",
          completed: false,
        },
        {
          id: "m-8",
          title: "Write 1-Page ATS-Ready Resume & Cold Outreach",
          description:
            "Quantify impact in every bullet point and apply to 25 targeted summer internships, research labs, and open-source fellowships.",
          category: "Applications",
          estimatedHours: 14,
          resourceHint: "Tech Interview Handbook Resume Guide",
          completed: false,
        },
        {
          id: "m-9",
          title: "Complete 8–12 Week Summer Internship",
          description:
            "Ship production pull requests, participate in code reviews, and document measurable engineering outcomes.",
          category: "Internship",
          estimatedHours: 320,
          resourceHint: "Campus Career Cell · Startup Job Boards",
          completed: false,
        },
      ],
    },
    {
      id: "phase-4",
      phaseNumber: 4,
      title: "First Full-Time Role Launch",
      stageLabel: "Final Year & Graduation",
      timeframe: "Months 31 – 42",
      summary:
        "Convert internship momentum or target full-time graduate engineering roles with crisp system design and behavioral storytelling.",
      milestones: [
        {
          id: "m-10",
          title: "Practice System Design & Architecture Tradeoffs",
          description:
            "Learn caching, rate limiting, queues, and database indexing for junior engineering interviews.",
          category: "Interview Prep",
          estimatedHours: 25,
          resourceHint: "System Design Primer",
          completed: false,
        },
        {
          id: "m-11",
          title: "Run 6 Mock Technical & Behavioral Interviews",
          description:
            "Practice explaining past project tradeoffs using the STAR method and live coding clarity.",
          category: "Interview Prep",
          estimatedHours: 12,
          resourceHint: "CareerOS Interview Coach · Peer Mocks",
          completed: false,
        },
      ],
    },
  ],
};

export const DEFAULT_PROJECTS: ProjectPlan[] = [
  {
    id: "proj-1",
    title: "Campus & Board Exam Revision Planner",
    difficulty: "Beginner–Intermediate",
    estimatedHours: 20,
    problemStatement:
      "High school students struggle to balance daily school homework with long-term competitive exam revision across Physics, Chemistry, and Math.",
    whyRecruitersLikeIt:
      "Demonstrates you can identify a real user problem, design clean state management, and ship a usable web product with persistent data.",
    toolsAndSkills: ["React", "TypeScript", "Tailwind CSS", "LocalStorage Persistence"],
    tasks: [
      { id: "t-1", text: "Map subject syllabus topics and difficulty ratings into JSON data", done: true },
      { id: "t-2", text: "Build spaced-repetition due-date scheduler logic", done: true },
      { id: "t-3", text: "Design clean weekly calendar & daily focus queue UI", done: false },
      { id: "t-4", text: "Write a clear README with screenshots and deploy live", done: false },
    ],
  },
  {
    id: "proj-2",
    title: "Local Transit & Fare Estimator CLI + Web Map",
    difficulty: "Intermediate",
    estimatedHours: 28,
    problemStatement:
      "Commuters and students often don't know the fastest multi-leg route combining metro, bus, and walking with transparent cost estimates.",
    whyRecruitersLikeIt:
      "Shows practical graph algorithm usage (Dijkstra/BFS) applied outside textbook exercises, plus clean API structure.",
    toolsAndSkills: ["Python", "FastAPI / Express", "Graph Algorithms", "REST APIs"],
    tasks: [
      { id: "t-5", text: "Model 25 city transit stops and transfer edges as a weighted graph", done: false },
      { id: "t-6", text: "Implement shortest-time vs lowest-cost pathfinding endpoint", done: false },
      { id: "t-7", text: "Add unit tests for edge cases and peak-hour weights", done: false },
    ],
  },
];

export const OPPORTUNITIES_CATALOG: OpportunityItem[] = [
  {
    id: "opp-1",
    title: "INSPIRE & Junior Science Innovation Fellowship",
    organization: "Department of Science & Technology",
    type: "Scholarship",
    stage: "School (Class 10–12)",
    domain: "STEM & Research",
    location: "National / Online Submission",
    deadlineLabel: "Opens August Annually",
    compensationOrAward: "Mentorship + Research Grant",
    summary:
      "Supports Class 10–12 students with original science or computing project ideas through mentorship and regional showcases.",
    requirements: ["Enrolled in Class 10–12", "1-page innovation proposal", "School teacher endorsement"],
  },
  {
    id: "opp-2",
    title: "Congressional & Youth App Design Challenge",
    organization: "Global Youth Computing Initiative",
    type: "Competition",
    stage: "School (Class 10–12)",
    domain: "Software & Design",
    location: "Remote / Regional",
    deadlineLabel: "Submissions Due Oct 31",
    compensationOrAward: "National Showcase + Tech Hardware",
    summary:
      "Design and code a working web or mobile application addressing a community, accessibility, or education challenge.",
    requirements: ["Individual or team of up to 4", "2-minute demo video", "Working prototype or code repo"],
  },
  {
    id: "opp-3",
    title: "Young Founders Product Design Sprint",
    organization: "OpenDesign Academy",
    type: "Competition",
    stage: "School (Class 10–12)",
    domain: "Product Design & UX",
    location: "Remote",
    deadlineLabel: "Rolling Quarterly Cohorts",
    compensationOrAward: "Portfolio Review + $1,000 Scholarship",
    summary:
      "Two-week guided product design sprint pairing high schoolers with working product designers to ship an interactive Figma case study.",
    requirements: ["High school student (Class 10–12)", "Short statement of interest", "Figma starter exercise"],
  },
  {
    id: "opp-4",
    title: "STEP / Early Undergrad Software Engineering Intern",
    organization: "Major Cloud & Product Companies",
    type: "Internship",
    stage: "College / Internship",
    domain: "Software & AI",
    location: "Hybrid · Multiple Cities",
    deadlineLabel: "Applications Open Sept–Nov",
    compensationOrAward: "$6,500–$8,500/mo · ₹80k–₹1.2L/mo",
    summary:
      "10–12 week developmental software internship specifically designed for first- and second-year undergraduate students.",
    requirements: ["Enrolled in Year 1–2 CS or related degree", "Fluency in Python, Java, C++, or TypeScript", "2 hosted coding projects"],
  },
  {
    id: "opp-5",
    title: "Summer of Open Source Fellowship",
    organization: "Global Open Source Maintainers",
    type: "Internship",
    stage: "College / Internship",
    domain: "Full-Stack & Systems",
    location: "100% Remote",
    deadlineLabel: "Proposal Window Feb–Mar",
    compensationOrAward: "$1,500 – $3,000 Stipend",
    summary:
      "Work directly with real-world open-source maintainers for 12 weeks shipping documented features and bug fixes.",
    requirements: ["At least 2 merged starter PRs", "Technical project proposal", "15–20 hrs/week availability"],
  },
  {
    id: "opp-6",
    title: "Associate Product & Data Analyst Intern",
    organization: "FinTech & Analytics Startups",
    type: "Internship",
    stage: "College / Internship",
    domain: "Data & Finance",
    location: "Remote / Hybrid",
    deadlineLabel: "Hiring Year-Round",
    compensationOrAward: "$25–$35/hr · ₹35k–₹60k/mo",
    summary:
      "Analyze user funnels in SQL, build cohort dashboards, and partner with product managers on growth experiments.",
    requirements: ["Strong SQL and spreadsheet modeling", "1 data storytelling case study", "Clear written communication"],
  },
  {
    id: "opp-7",
    title: "Junior Full-Stack Software Engineer (New Grad)",
    organization: "Growth-Stage SaaS Teams",
    type: "Entry Role",
    stage: "Fresh Grad / Entry Job",
    domain: "Software & AI",
    location: "Hybrid / Remote Friendly",
    deadlineLabel: "New Grad Cohorts Open",
    compensationOrAward: "$85k–$115k base · ₹12L–₹20L",
    summary:
      "Build customer-facing React/TypeScript applications, design REST APIs, and collaborate in agile product squads.",
    requirements: ["0–1 year experience or 1 prior internship", "Deployed full-stack portfolio", "Strong debugging & testing fundamentals"],
  },
  {
    id: "opp-8",
    title: "Associate UX / Product Designer",
    organization: "Digital Product Studios",
    type: "Entry Role",
    stage: "Fresh Grad / Entry Job",
    domain: "Product Design & UX",
    location: "Hybrid",
    deadlineLabel: "Rolling Applications",
    compensationOrAward: "$72k–$95k base · ₹9L–₹15L",
    summary:
      "Own end-to-end user flows, conduct usability interviews, and maintain accessible Figma component libraries.",
    requirements: ["3 documented UX case studies", "Proficiency in Figma auto-layout & prototyping", "Strong user-research rationale"],
  },
];
