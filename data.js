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
        repo: "https://github.com/Kansal26/Table_Mind",
        summary: "Real-time QR ordering and dining management platform.",
        overview: "TableMind is a full-stack, real-time QR ordering and dining management platform built with TanStack Start, React 19, Supabase (PostgreSQL), and Tailwind CSS—designed for fast table-side ordering and live kitchen coordination.",
        highlights: [
          "Built with TanStack Start, React 19, TypeScript (strict), and Tailwind CSS",
          "Real-time order state and dining management backed by Supabase PostgreSQL",
          "Automated CI pipeline with 74 passing tests"
        ]
      },
      {
        id: "vartalaap-banking",
        title: "Vartalaap Banking",
        tag: "Spring Boot · FinTech",
        year: "2025",
        accent: "#2c5838",
        bg: "#f2f4ea",
        repo: "https://github.com/Kansal26/Vartalaap_Banking",
        summary: "Digital portal & BI system for social security bank schemes.",
        overview: "A Spring Boot web application and business intelligence portal for digitizing, processing, and auditing central government social security scheme applications (APY, PMJJBY, PMSBY, KVP, and PMMY) across bank branches.",
        highlights: [
          "Built with Java 17/21 and Spring Boot 3.2.3 for branch-level scheme workflows",
          "Digitizes and audits APY, PMJJBY, PMSBY, KVP, and PMMY applications",
          "Includes business intelligence tracking and automated build/test checks"
        ]
      },
      {
        id: "parakh",
        title: "Parakh",
        tag: "AI · DuckDB · MCP",
        year: "2026",
        accent: "#8b3363",
        bg: "#f8eff3",
        repo: "https://github.com/Kansal26/Parakh",
        summary: "Conversational BI & governed data cleaning platform.",
        overview: "Parakh combines conversational business intelligence with governed data cleaning in Python, leveraging DuckDB in-process OLAP, Model Context Protocol (FastMCP), and an interactive Streamlit interface.",
        highlights: [
          "In-process analytical queries powered by DuckDB OLAP",
          "Model Context Protocol (FastMCP v1.3) integration for structured AI workflows",
          "Interactive Streamlit UI with governed data cleaning and Ruff code quality"
        ]
      },
      {
        id: "nifty-risk-lab",
        title: "Nifty Risk Lab",
        tag: "Quant · Python",
        year: "2026",
        accent: "#2c557a",
        bg: "#eef3f8",
        repo: "https://github.com/Kansal26/Nifty-Risk-Lab",
        summary: "NIFTY 50 & India VIX market risk analytics lab.",
        overview: "A disciplined, reproducible finance analytics and market risk laboratory in Python focusing on the NIFTY 50 index and India VIX—built for rigorous equity risk measurement, volatility dynamics, and market regime analysis without look-ahead bias.",
        highlights: [
          "Reproducible equity risk measurement and volatility dynamics on NIFTY 50",
          "India VIX analysis and market regime detection without synthetic data",
          "Strict anti-look-ahead-bias methodology in Python"
        ]
      },
      {
        id: "faculty-appraisal",
        title: "Faculty Appraisal",
        tag: "Full-Stack · LNMIIT",
        year: "2026",
        accent: "#a63a2a",
        bg: "#f9f0ec",
        repo: "https://github.com/Sanskriti0805/Faculty_appraisal_system",
        summary: "End-to-end annual faculty performance appraisal system.",
        overview: "A full-stack web application built for LNMIIT to manage end-to-end annual faculty performance appraisals, replacing manual paperwork with structured submission, review, and evaluation workflows.",
        highlights: [
          "End-to-end digital workflow for annual faculty appraisal submissions and reviews",
          "Built for LNMIIT institutional evaluation criteria and role-based access",
          "Full-stack JavaScript architecture with clean modular system design"
        ]
      }
    ]
  };
})();
