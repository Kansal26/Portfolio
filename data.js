(() => {
  window.PortfolioData = {
    name: "Aditya Kansal",
    role: "Product Designer & Builder",
    experience: "Fresher · 1 Internship · Open to Work",
    subtitle: "Designing and building interactive digital products. Open to work.",
    bio: "A product designer & builder. Fresh out of college with hands-on internship experience shipping real interfaces. I love turning ideas into fast, tactile web products—combining design craft with code and AI to ship what I imagine. Next, I want a team where I can learn fast, own my work, and build things people love.",
    email: "adikansal2608@gmail.com",
    location: "India",
    stickers: [
      { label: "INTERNSHIP", bg: "#ffffff", fg: "#d93b2b", style: "bold" },
      { label: "FIGMA", bg: "#1a1815", fg: "#ffffff", style: "pill" },
      { label: "REACT", bg: "#e8f4fd", fg: "#1b6ca8", style: "bold" },
      { label: "WEBGL", bg: "#228b3c", fg: "#ffffff", style: "tag" },
      { label: "AI + CODE", bg: "#2449a8", fg: "#ffffff", style: "pill" },
      { label: "UI / UX", bg: "#ffffff", fg: "#1a1815", style: "bold" },
      { label: "PROTOTYPING", bg: "#ff6b35", fg: "#ffffff", style: "tag" },
      { label: "SHIPPING FAST", bg: "#1a1815", fg: "#f5be18", style: "pill" }
    ],
    gallery: [
      {
        id: "photo-1",
        caption: "Always building something",
        note: "Late nights, fresh tabs, and shipping ideas.",
        date: "01 · ME",
        accent: "#d94f3d",
        image: ""
      },
      {
        id: "photo-2",
        caption: "Coffee & messy sketches",
        note: "Every product starts on paper first.",
        date: "02 · CRAFT",
        accent: "#2d6a4f",
        image: ""
      },
      {
        id: "photo-3",
        caption: "Curious by default",
        note: "Taking things apart to see how they tick.",
        date: "03 · LIFE",
        accent: "#3b5998",
        image: ""
      },
      {
        id: "photo-4",
        caption: "Outside the screen",
        note: "Sunsets, music, and good conversations.",
        date: "04 · VIBE",
        accent: "#c87d28",
        image: ""
      },
      {
        id: "photo-5",
        caption: "Weekend wanders",
        note: "Finding inspiration in everyday details.",
        date: "05 · WALK",
        accent: "#7a4988",
        image: ""
      },
      {
        id: "photo-6",
        caption: "Desk chaos",
        note: "Sticky notes, cables, and half-finished prototypes.",
        date: "06 · DESK",
        accent: "#b55239",
        image: ""
      },
      {
        id: "photo-7",
        caption: "Good playlists only",
        note: "Lo-fi beats and indie tracks on repeat.",
        date: "07 · SOUND",
        accent: "#2a6f97",
        image: ""
      },
      {
        id: "photo-8",
        caption: "Say hi anytime",
        note: "Click to sweep these aside and meet me.",
        date: "08 · HI",
        accent: "#bc4749",
        image: ""
      }
    ],
    links: [
      { label: "Email", href: "mailto:adikansal2608@gmail.com", text: "adikansal2608@gmail.com" },
      { label: "GitHub", href: "https://github.com/Kansal26", text: "GitHub" },
      { label: "LinkedIn", href: "https://linkedin.com", text: "LinkedIn" },
      { label: "X", href: "https://x.com", text: "X" },
      { label: "Resume", href: "/minimal/#resume", text: "Resume" }
    ],
    projects: [
      {
        id: "table-mind",
        title: "TableMind",
        tag: "Full-Stack · React 19",
        year: "2026",
        accent: "#c47d24",
        bg: "#f8f2e4",
        art: "assets/stamps/venus.jpg",
        repo: "https://github.com/Kansal26/Table_Mind",
        stack: ["TanStack Start", "React 19", "TypeScript", "Supabase PostgreSQL", "Razorpay", "PostHog"],
        summary: "Real-time QR ordering, shared table cart, and restaurant analytics platform.",
        problem: "Traditional dine-in ordering causes 10–15 minute wait times just to flag down a waiter, frequent miscommunication during peak rushes, checkout friction, and zero live visibility into kitchen load or table-level demand.",
        overview: "TableMind turns any smartphone into a synchronized table portal. Diners scan a high-entropy Base64URL QR token (no login required), browse a dietary/allergen-aware menu, order via tap or voice on a real-time shared cart, and pay directly via Razorpay while staff manage live kitchen tickets and service calls.",
        milestones: [
          "Synchronized multi-diner shared cart over Supabase Realtime with atomic PostgreSQL updates to resolve concurrent edits",
          "Integrated Razorpay server-side order creation with HMAC-SHA256 signature verification and atomic payment finalization",
          "Built a deterministic SHA-256 50/50 Cart Pairing A/B experiment with SQL funnel/cohort queries and Python SRM/Mann-Whitney statistical readout",
          "Shipped typed PostHog + PostgreSQL product event telemetry, dynamic overnight coupon engine, loyalty wallet, and 6-digit OTP owner security",
          "Achieved 74 passing automated tests in GitHub Actions CI under strict TypeScript"
        ]
      },
      {
        id: "vartalaap-banking",
        title: "Vartalaap Banking",
        tag: "Spring Boot · FinTech",
        year: "2025",
        accent: "#2c5838",
        bg: "#f2f4ea",
        art: "assets/stamps/galatea.jpg",
        repo: "https://github.com/Kansal26/Vartalaap_Banking",
        stack: ["Java 17/21", "Spring Boot 3.2.3", "REST API", "Business Intelligence", "Audit Workflows"],
        summary: "Digital portal & BI system for central government social security bank schemes.",
        problem: "Bank branches processing central government social security schemes face heavy manual paperwork, fragmented tracking across schemes, and slow audit reconciliation.",
        overview: "Vartalaap Banking Portal is a Spring Boot web application and business intelligence system built to digitize, process, and audit five major central government social security schemes—APY, PMJJBY, PMSBY, KVP, and PMMY—across bank branches.",
        milestones: [
          "Unified 5 distinct government social security schemes (APY, PMJJBY, PMSBY, KVP, PMMY) into a single structured digital workflow",
          "Architected clean Spring Boot 3.2.3 backend services on Java 17/21 for application intake, verification, and branch-level auditing",
          "Added business intelligence reporting views to give branch managers real-time visibility into scheme enrollments and processing status",
          "Established automated build and test verification to ensure reliable transaction and audit integrity"
        ]
      },
      {
        id: "parakh",
        title: "Parakh",
        tag: "AI · DuckDB · MCP",
        year: "2026",
        accent: "#8b3363",
        bg: "#f8eff3",
        art: "assets/stamps/narcissus.jpg",
        repo: "https://github.com/Kansal26/Parakh",
        stack: ["Python 3.11", "DuckDB OLAP", "FastMCP v1.3", "Streamlit 1.40+", "Ruff"],
        summary: "Conversational business intelligence & governed data cleaning platform.",
        problem: "Raw operational datasets are messy and hard for non-technical teams to query safely, while ad-hoc AI data tools often hallucinate or mutate data without governance.",
        overview: "Parakh brings together conversational business intelligence and governed data cleaning in Python—combining blazing-fast DuckDB in-process OLAP queries with Model Context Protocol (FastMCP) tooling and an interactive Streamlit interface.",
        milestones: [
          "Integrated DuckDB in-process OLAP for fast analytical SQL queries directly over local datasets without external warehouse overhead",
          "Built structured AI tool execution via Model Context Protocol (FastMCP v1.3) for repeatable, governed data operations",
          "Designed an interactive Streamlit 1.40+ workspace for conversational exploration, data profiling, and auditable cleaning steps",
          "Enforced strict Python 3.11 code quality and formatting standards with Ruff"
        ]
      },
      {
        id: "nifty-risk-lab",
        title: "Nifty Risk Lab",
        tag: "Quant · Python",
        year: "2026",
        accent: "#2c557a",
        bg: "#eef3f8",
        art: "assets/stamps/phaeton.jpg",
        repo: "https://github.com/Kansal26/Nifty-Risk-Lab",
        stack: ["Python", "Quantitative Finance", "Black-Scholes", "VaR Backtesting", "Power BI DAX"],
        summary: "Reproducible NIFTY 50 & India VIX market risk and volatility laboratory.",
        problem: "Many retail market risk analyses suffer from look-ahead bias, synthetic assumptions, or disconnected scripts that can't be audited or reproduced.",
        overview: "Nifty Risk Lab is a disciplined, reproducible finance analytics and market risk laboratory in Python focused on the NIFTY 50 index and India VIX—delivering empirical tail-risk measurement, volatility dynamics, option Greeks, and Union Budget event studies.",
        milestones: [
          "Implemented 95% and 99% Value-at-Risk (VaR) models validated with Kupiec Proportion of Failures (POF) backtesting",
          "Quantified Volatility Risk Premium (VRP) comparing India VIX against trailing and forward realized volatility",
          "Built an ATM NIFTY option pricing & Black-Scholes Greeks surface notebook plus Union Budget Cumulative Abnormal Return (CAR) event study",
          "Produced a complete data quality audit (missing/stale/5-sigma moves), rolling 60-day global correlations, and a Power BI DAX executive KPI model"
        ]
      },
      {
        id: "faculty-appraisal",
        title: "Faculty Appraisal",
        tag: "Full-Stack · LNMIIT",
        year: "2026",
        accent: "#a63a2a",
        bg: "#f9f0ec",
        art: "assets/stamps/oedipus.jpg",
        repo: "https://github.com/Sanskriti0805/Faculty_appraisal_system",
        stack: ["React 18", "Vite 5", "Node.js", "Express 5", "MySQL", "JWT", "Nodemailer"],
        summary: "End-to-end annual faculty performance appraisal platform for LNMIIT Jaipur.",
        problem: "Annual faculty appraisals at LNMIIT were previously managed through manual paper forms and spreadsheets, making scoring, multi-stage reviews, and record archival slow and error-prone.",
        overview: "A purpose-built full-stack web application for LNMIIT Jaipur that digitizes the entire annual faculty appraisal lifecycle across four distinct roles—Faculty, HOD, Dofa Reviewer, and Dofa Office—with automated scoring and print-ready PDF generation.",
        milestones: [
          "Built role-based dashboards and JWT/Bcrypt access control for Faculty, HOD, Dofa Reviewer, and Dofa Office workflows",
          "Engineered a no-code Dynamic Form Builder so administrators can add or modify appraisal sections without writing code",
          "Automated rubric-based scoring that calculates and assigns marks immediately upon submission, paired with auto-save persistence",
          "Added LNMIIT-branded A4 PDF export for every submission and automated Nodemailer email notifications across the lifecycle"
        ]
      }
    ]
  };
})();
