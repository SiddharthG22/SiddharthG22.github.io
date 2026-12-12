// Facts about Sid used across the site. Edit here, not in the templates.

export const site = {
  name: "Siddharth Ganapathy",
  short: "Sid",
  url: "https://siddharthg22.github.io",
  repo: "https://github.com/SiddharthG22/SiddharthG22.github.io",
  email: "siddharthg26@berkeley.edu",
  github: "https://github.com/siddharthg22",
  linkedin: "https://www.linkedin.com/in/siddharth-rg",
  resume: "/files/Siddharth-Ganapathy-Resume.pdf",
  location: "Berkeley, CA",
  tagline: "CS + Linguistics at UC Berkeley. I work on AI security and the systems underneath it.",
  description:
    "Siddharth Ganapathy studies Computer Science and Linguistics at UC Berkeley and works on AI security: identity, access, and evaluation for AI agents, and the systems underneath them.",
  nowUpdated: "December 2026",

  // Home page experience list, newest first. `project` links to the write-up.
  experience: [
    {
      period: "2026",
      dates: "May – Aug 2026",
      role: "Software Engineer Intern",
      org: "Saviynt",
      href: "https://saviynt.com/",
      project: "agent-identity",
      blurb:
        "Workload identity and authentication for an AI agent security SDK, using SPIFFE/SPIRE and X.509/mTLS, with token lifecycle and certificate rotation that re-authenticates automatically. Named co-inventor on a filed patent application.",
      tags: ["Identity Security", "Access Management"],
    },
    {
      period: "2025",
      dates: "May – Aug 2025",
      role: "Software Engineer Intern",
      org: "ada CX",
      href: "https://www.ada.cx/",
      project: "ada-agent-evaluation",
      blurb:
        "Evaluation and observability tooling for customer-service AI agents in LangSmith, hardened red-teaming and QA tools, and API support in Python and TypeScript used in 5+ client launches.",
      tags: ["Conversational AI", "Agentic CX"],
    },
    {
      period: "2024 – 2025",
      dates: "May 2024 – Aug 2025",
      role: "Research Intern",
      org: "Lawrence Berkeley National Laboratory",
      href: "https://bqskit.lbl.gov/",
      project: "bqskit",
      blurb:
        "Extended BQSKit, an open-source quantum compiler, with a recursive Block-ZXZ decomposition pass. It produced about 17% fewer CNOT gates than Qiskit on the circuits I benchmarked.",
      tags: ["Quantum Computing", "Quantum Compilation"],
    },
    {
      period: "2023 – now",
      dates: "Sep 2023 – Present",
      role: "Computational Game Theory Researcher",
      org: "GamesCrafters, UC Berkeley",
      href: "https://gamescrafters.berkeley.edu/",
      project: "gamescrafters",
      blurb:
        "Solvers that classify every position in a game, GamesmanAR (an iOS app that overlays solver analysis on physical boards), and a real-time multiplayer service in progress.",
      tags: ["Computational Game Theory", "Augmented Reality"],
    },
    {
      period: "2025 – now",
      dates: "2025 – Present",
      role: "Undergraduate Research Assistant",
      org: "Language and Cognition Lab, UC Berkeley",
      href: "https://terry-regier.github.io/lclab/research.html",
      project: "color-naming-pipeline",
      blurb:
        "Built a pipeline to compare color-naming data across languages, for research on how languages divide up meaning and why.",
      tags: ["Computational Linguistics", "Cross-Linguistic Data"],
    },
  ],

  topics: {
    security: "Security",
    quantum: "Quantum",
    systems: "Systems",
    language: "Language",
    minds: "Minds",
    games: "Games",
  },

  // AI security, top of the stack to the bottom. `mine` marks layers Sid has worked on.
  aiLayers: [
    {
      name: "Application",
      risks: "Direct and indirect prompt injection, unsafe handling of model output, system prompt leakage.",
      defenses: "Treat model output as untrusted, red-team continuously, evaluate before every release.",
      mine: { label: "Worked on at ada", href: "/projects/ada-agent-evaluation/" },
    },
    {
      name: "Runtime & agents",
      risks: "Excessive agency: agents with more tools, permissions, or autonomy than the task needs. Poisoned tools.",
      defenses: "Sandboxing, authorization on every tool call, human approval for irreversible actions, audit logs.",
      mine: { label: "Runtime authorization at Saviynt", href: "/projects/agent-identity/" },
    },
    {
      name: "Identity & access",
      risks: "Agents holding broad, long-lived credentials; no way to tell an agent from the person it acts for.",
      defenses: "Workload identity, mTLS, short-lived scoped tokens, visible delegation, fast revocation.",
      mine: { label: "Worked on at Saviynt", href: "/projects/agent-identity/" },
    },
    {
      name: "Model",
      risks: "Jailbreaks and evasion, extraction of weights or hidden instructions. No hard line between instructions and data.",
      defenses: "Robustness training and filtering help, but every layer above should assume the model can be manipulated.",
      mine: null,
    },
    {
      name: "Data",
      risks: "Poisoned training data, memorized and leaked training examples, exposed vector stores.",
      defenses: "Data provenance and integrity checks, privacy-preserving training, access control on retrieval.",
      mine: null,
    },
    {
      name: "Infrastructure",
      risks: "Model files that execute code when loaded, supply chain compromise, weak tenant isolation, cryptography under pressure.",
      defenses: "Safe model formats, signed artifacts, isolation, crypto agility.",
      mine: { label: "Coursework" },
    },
  ],

  // Skills by category: single names only. A category has either `items`, or `groups` of labeled items.
  skills: [
    { category: "Languages", items: ["Python", "Go", "C", "C++", "Java", "TypeScript", "JavaScript", "Swift", "SQL"] },
    {
      category: "Frameworks",
      groups: [
        { label: "Cloud", items: ["AWS (EC2, EKS, S3)", "GCP"] },
        { label: "Containers", items: ["Docker", "Kubernetes"] },
        { label: "Backend", items: ["Django", "FastAPI", "Node.js", "Express.js"] },
        { label: "Apple", items: ["SwiftUI", "ARKit", "SceneKit"] },
        { label: "Testing", items: ["pytest", "Jest"] },
        { label: "Quantum", items: ["BQSKit", "Qiskit"] },
      ],
    },
    { category: "Networking", items: ["TCP/IP", "UDP", "TLS", "DNS", "HTTP", "BGP", "Ethernet", "ns-3"] },
    { category: "Security", items: ["SPIFFE/SPIRE", "X.509", "mTLS", "OAuth 2.0", "AES", "RSA", "HMAC", "Argon2"] },
    { category: "AI/ML", items: ["PyTorch", "scikit-learn", "NumPy", "pandas", "Matplotlib", "BERT", "LangChain/LangSmith"] },
    { category: "Systems", items: ["Linux", "Git", "GDB", "GCC", "RISC-V"] },
    { category: "Data", items: ["PostgreSQL", "SQLite", "MongoDB", "CloudKit"] },
  ],
};
