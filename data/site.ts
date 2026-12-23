// All visible content lives here. Roles, projects, metrics and links are the owner's; the short
// `line` and `proof` fields only restate what the longer entries already say.

export const site = {
  name: "Ritvik Reddy Gangula",
  shortName: "Ritvik",
  role: "Software engineer",
  url: "https://ritvikreddy.dev",
  description:
    "Software engineer and computer science student at Arizona State University, building backend systems that survive failure and the AI agents that run on them.",
  email: "ritvikreddygangula@gmail.com",
  resume: "https://drive.google.com/file/d/1JuIrxl8zct-VAnUCb-l6xK6gLTqSO3do/view?usp=sharing",
  github: { href: "https://github.com/ritvikreddygangula" },
  linkedin: { href: "https://linkedin.com/in/gritvik" },
  x: { href: "https://x.com/ritvikreddyg" },
  formEndpoint: "https://formspree.io/f/mvgrqndk",
};

export const nav = [
  { name: "Projects", id: "work" },
  { name: "Experience", id: "experience" },
  { name: "About", id: "about" },
  { name: "Contact", id: "contact" },
];

export const hero = {
  line: "I build backend systems that hold up, and AI agents that help people.",
  who: "Software engineer. Computer science at Arizona State, graduating May 2027.",
};

export const about = {
  statement: "I like the layer underneath the product: queues, retries, and the data paths that decide whether a system holds up.",
  facts: [
    { term: "School", detail: "Arizona State, B.S. Computer Science" },
    { term: "GPA", detail: "4.0, Dean’s List seven times" },
    { term: "Certified", detail: "AWS Cloud Practitioner" },
  ],
  // What the picture says about him that the words do not.
  signs: "The cacti are for Arizona. The four-tower gate by the boats is for Hyderabad, where I first interned.",
  now: {
    line: "Lately: evaluating LLM systems, and making retrieval better.",
    hello: { label: "Same here? Say hi", href: "mailto:ritvikreddygangula@gmail.com?subject=Evals%20and%20RAG" },
  },
};

export type Experience = {
  title: string;
  company: string;
  url?: string;
  // Company mark, shown beside the name.
  logo?: string;
  location: string;
  period: string;
  // The one result worth reading first.
  proof: { value: string; label: string };
  summary: string;
  // Wrap a result in **double asterisks** to set it in the strong ink.
  achievements: string[];
  stack: string[];
};

// Confirmed upcoming role; work details will be added after the internship begins.
export const incomingExperience = {
  company: "Clipboard Health",
  yc: { label: "YC 17", href: "https://www.ycombinator.com/companies/clipboard" },
  logo: "/logos/clipboard-health.png",
  title: "Software Engineering Intern",
  period: "Jan 2027",
  url: "https://www.clipboard.com/",
};

export const experiences: Experience[] = [
  {
    title: "Software Engineering Intern",
    company: "GCM Grosvenor",
    url: "https://gcmgrosvenor.com/",
    logo: "/logos/gcm-grosvenor.png",
    location: "Chicago, IL",
    period: "Jun to Aug 2026",
    proof: { value: "560+ hours", label: "of team time saved every quarter" },
    summary: "A $96B AUM investment firm. I built a RAG service on Azure OpenAI and backend services for client-facing platforms.",
    achievements: [
      "Engineered a RAG service in C#/.NET on Azure OpenAI (GPT-4o) that drafts client reports grounded in research documents via hybrid retrieval (Azure AI Search, **1.5s** median retrieval latency), covering **500+ portfolios** and saving **560+ team hours per quarter**",
      "Built production backend services for an in-house document portal replacing a third-party platform, using ASP.NET Core Web API, EF Core, and SQL Server, with client-scoped RBAC and SAS-based downloads from Azure Blob Storage, serving **730+ clients** and **500K+ migrated documents**, tested with xUnit and Cypress E2E",
      "Implemented distributed tracing, log correlation, and production dashboards across 6+ .NET web apps and Azure Functions with Datadog APM and Sumo Logic (Serilog trace IDs), cutting diagnosis of a production Azure Function timeout from hours to **under 30 minutes**",
    ],
    stack: ["C#/.NET", "ASP.NET Core", "EF Core", "SQL Server", "Azure OpenAI", "Azure AI Search", "Azure Functions", "Datadog", "xUnit", "Cypress"],
  },
  {
    title: "Jr. Data Analyst",
    company: "Food Forest AI",
    url: "https://www.foodforest.ai/",
    logo: "/logos/food-forest-ai.png",
    location: "Philadelphia, PA",
    period: "May to Jul 2025",
    proof: { value: "25+ hours", label: "saved every week" },
    summary:
      "Automated data enrichment and quality validation pipelines using Python and GPT, improving dataset reliability across analytics workflows.",
    achievements: [
      "Improved dataset accuracy by **~40%** through automated validation and consistency checks",
      "Reduced manual data processing by **35%+** by streamlining Google Sheets-based workflows",
      "Implemented anomaly detection to identify data inconsistencies across production datasets",
      "Strengthened downstream ML and analytics reliability with preventative data checks",
    ],
    stack: ["Python", "OpenAI API", "Google Sheets API", "Data analysis"],
  },
  {
    title: "Software Engineering Intern",
    company: "Greater Hyderabad Municipal Corporation",
    location: "Hyderabad, India",
    period: "May to Aug 2024",
    proof: { value: "3.4 → 0.8 s", label: "first render of a 5,000-record permit history" },
    summary: "Backend APIs and a fast React frontend for a civic permit portal used by 15,000+ citizens and officers.",
    achievements: [
      "Built cursor-based pagination on DynamoDB (LastEvaluatedKey) and a React frontend with debounced search and react-window virtualization, cutting search API calls by **65%** and initial render of 5K+ record permit histories from **3.4s to 0.8s**",
      "Replaced full-table scans on a 50K+ record permit table with key-based queries by redesigning the DynamoDB partition and sort keys and adding a status GSI, cutting average read latency **75%** (400ms to 100ms, CloudWatch)",
      "Built **15+ REST APIs** in Node.js/Express (TypeScript) with Joi request validation and Okta-based authentication and RBAC, enforcing 6 permission tiers through authorization middleware and role-based guards",
    ],
    stack: ["Node.js", "Express", "TypeScript", "React", "DynamoDB", "AWS", "Okta", "Joi"],
  },
];

export type Project = {
  slug: string;
  title: string;
  // The building that stands for it in the town, and what happens there.
  place: string;
  // A shorter name for the sign over the building.
  pin?: string;
  scene: string;
  // One plain sentence. If it needs a second one, it is not finished.
  line: string;
  proof?: { value: string; label: string };
  date: string;
  description: string;
  technologies: string[];
  achievements: string[];
  github?: string;
  demo?: string;
  // A recorded walkthrough.
  video?: string;
  // A YouTube video played inside the detail view.
  youtube?: { id: string; poster: string };
  // A short clip shown in the detail view.
  clip?: { src: string; poster: string };
};

export const projects: Project[] = [
  {
    slug: "veto",
    title: "Veto",
    place: "The gatehouse",
    scene: "Every cart stops at the gate. Some go through, some wait for a person, some are turned back.",
    line: "A firewall for AI agents. It checks every tool call before it runs.",
    proof: { value: "4.4 ms", label: "or less for 99% of checks, on one laptop" },
    date: "December 2026",
    description:
      "A firewall for AI agent tool calls. Before a tool runs, Veto checks the call against rules you write and answers allow, ask a person, or block, with every reason.",
    technologies: ["Python", "FastAPI", "CEL", "PostgreSQL", "MCP", "Docker", "Astro"],
    achievements: [
      "Policies are CEL expressions in YAML that can read the whole run: block a refund unless the same order was looked up first, or stop the third identical call",
      "A one-decorator Python SDK (veto-guard on PyPI) checks each guarded tool before it runs and reports the result after, so later rules can use it",
      "Deterministic: no AI model makes the decision, so the same call in the same run state always gets the same answer",
      "Fails closed on policy errors and when the server can't be reached; retries reuse an idempotency key so no call is recorded twice",
      "veto test replays 488 labeled calls and reports precision and recall on every push; CI fails on any regression",
      "Serves about 1,500 requests a second with 99% of checks under 4.4 ms on one laptop; runs in memory or Postgres, with per-run row locks across servers",
      "Guards MCP tools too: a blocked call comes back as a tool error with the reasons, so the model can correct itself",
    ],
    github: "https://github.com/ritvikreddygangula/veto",
    demo: "https://veto.ritvikreddy.dev/",
  },
  {
    slug: "stencil",
    title: "Stencil",
    place: "The print shop",
    scene: "A stencil is cut once. After that the roller prints it alone.",
    line: "Turns a task on a website into a small program. An AI agent builds it once, and then it runs without AI.",
    proof: { value: "2.0 s", label: "for a saved tool to answer, with 0 tokens" },
    date: "December 2026",
    description:
      "Turns a task on a website into a tool that runs without AI. Your coding agent builds it once through MCP; after that it answers in about two seconds, with no tokens used.",
    technologies: ["TypeScript", "Node.js", "MCP", "Playwright", "Zod", "Docker", "Astro"],
    achievements: [
      "Your own coding agent works out the site and writes the program, so Stencil needs no API key and makes no model calls",
      "Every tool has to match the real page three times in a row before it is saved",
      "In a benchmark on practice websites, the saved tools were right in 250 of 250 runs, at 2.0 seconds and 0 tokens each. The same model driving a browser was right in 38 of 40, at 10.1 seconds and 59.8k tokens",
      "25 of 30 builds in that benchmark produced a tool. One of the ten tasks never got one, so the 250 runs cover the other nine",
      "Nothing is submitted while a tool is being built unless you click, and passwords never go through the chat",
      "Each run gets its own process, and a proxy with request rules limits which addresses it can reach",
      "On npm as stencil-mcp, for Claude Code and other MCP clients",
    ],
    github: "https://github.com/ritvikreddygangula/Stencil",
    demo: "https://stencil.ritvikreddy.dev/",
  },
  {
    slug: "tagalong",
    title: "TagAlong",
    place: "The schoolroom",
    scene: "Pick a term on the board. The student hears it.",
    line: "A teacher points and says “this”. A student who can’t see the board hears what it was.",
    proof: { value: "12 → 2 s", label: "to read new writing on the board" },
    date: "November 2026",
    description: 'When a teacher points at the board and says "this", a visually impaired student hears the exact term in their earbud.',
    technologies: ["TypeScript", "React", "Express", "WebSockets", "MediaPipe", "Claude", "ElevenLabs", "Amazon Transcribe", "Amazon Polly"],
    achievements: [
      "Cut the time for new writing on the board to appear as readable terms from 12 seconds to 2 seconds",
      "Near-zero latency between the teacher pointing and the student hearing the term, because no AI runs while the teacher is pointing",
      "When new writing appears and the board stays still for a second, Claude reads it and returns each term with its position",
      "The camera tracks the teacher's finger, a pointer stick or a laser dot, in the browser",
      'Speech recognition picks up "this", "that", "these" and "those"; the pointed term is spoken from the left or right, depending on where it is on the board',
      "One camera device at the front; every student listens on their own phone, and each phrase is voiced once on the server and shared",
    ],
    github: "https://github.com/ritvikreddygangula/TagAlong",
    video: "https://www.youtube.com/watch?v=FgkwKn3QVdE",
    youtube: { id: "FgkwKn3QVdE", poster: "/videos/tagalong.jpg" },
  },
  {
    slug: "deltaledger",
    title: "DeltaLedger MCP",
    place: "The archive",
    pin: "DeltaLedger",
    scene: "Two filings lie open. Only changes that can be cited are kept.",
    line: "Reads SEC filings and reports what changed, with citations.",
    proof: { value: "90%", label: "accuracy required before CI lets a change through" },
    date: "August 2026",
    description:
      "A three-agent LangGraph pipeline that turns SEC EDGAR filings into classified, cited findings, served as an MCP server and REST API on AWS.",
    technologies: ["Python", "LangGraph", "MCP", "AWS Lambda", "API Gateway", "SQS", "Step Functions", "Terraform"],
    achievements: [
      "Aligner, Classifier, and Verifier agents; the Verifier retries retrieval once and drops unsupported findings",
      "Gated in CI by a 30-pair hand-labeled eval set at a 90% accuracy threshold",
      "Deployed as an MCP server and REST API with SQS-queued async requests, response caching, and Step Functions orchestration",
      "All infrastructure provisioned with Terraform",
    ],
    github: "https://github.com/ritvikreddygangula/DeltaLedger-MCP",
    demo: "https://deltaledger.ritvikreddy.dev/",
    clip: { src: "/videos/deltaledger.mp4", poster: "/videos/deltaledger.jpg" },
  },
  {
    slug: "forge",
    title: "Forge",
    place: "The foundry",
    scene: "One tower is lit and hands out the work. Put it out and the next one lights.",
    line: "Runs jobs across a group of workers. When the leader dies, another takes over. No accepted job was lost in testing.",
    proof: { value: "145 ms", label: "median leader failover, 0 acknowledged jobs lost" },
    date: "January 2026",
    description: "A distributed job orchestrator in Go with Raft-replicated coordinators, gRPC workers, and a Kafka-backed event log.",
    technologies: ["Go", "gRPC", "Kafka", "Raft", "k3s", "Prometheus", "Grafana"],
    achievements: [
      "3 Raft-replicated coordinators and 25 gRPC workers sustaining 16.7 jobs/s across 1,000 real job submissions",
      "Recovered every acknowledged job across 5 process-kill trials, with a 145 ms median leader failover",
      "Followers forward writes to the leader; job state is durably replicated via Kafka",
      "Prometheus/Grafana dashboards plus automated crash and partition fault-injection tests",
    ],
    github: "https://github.com/ritvikreddygangula/Forge",
    clip: { src: "/videos/forge.mp4", poster: "/videos/forge.jpg" },
  },
  {
    slug: "deep-research",
    title: "Deep Research Multi‑Agent System",
    place: "The observatory",
    pin: "Deep Research",
    scene: "One question goes out to three telescopes and comes back as one answer.",
    line: "Splits a question into parts, researches them in parallel, and writes one sourced report.",
    date: "June 2025",
    description:
      "A full-stack AI system that decomposes topics into parallel sub-questions and synthesizes source-backed research reports using a stateful agent workflow.",
    technologies: ["Gradio", "CrewAI", "LangGraph", "Python", "AI Agents"],
    achievements: [
      "A planner splits the question, researchers work at the same time, and a critic checks the result before it is written up",
      "You watch each LangGraph agent work, live, on a graph in the browser",
      "Past research is kept in Pinecone, so later questions can build on it",
    ],
    github: "https://github.com/ritvikreddygangula/multi-agent-research-",
    demo: "https://multi-agent-research-v773.onrender.com/",
  },
  {
    slug: "meeting-intelligence",
    title: "Meeting Intelligence Platform",
    place: "The round table",
    pin: "Meeting Intelligence",
    scene: "Pages of talk leave the table as one short stack.",
    line: "Turns a meeting transcript into a summary and a to-do list.",
    date: "March 2026",
    description: "AI-powered platform for intelligent meeting transcript analysis with hierarchical NLP summarization and action item extraction.",
    technologies: ["FastAPI", "Next.js", "Python", "SQLAlchemy", "BERT", "Hugging Face", "JWT", "TypeScript"],
    achievements: [
      "Splits the transcript by meaning with BERT, and overlaps the pieces so nothing is cut mid-thought",
      "Summarizes each piece first, then the whole meeting",
      "Finds the tasks, who has each one, and when it is due",
      "Sign-in uses JWT and bcrypt, and each person sees only their own meetings",
    ],
    github: "https://github.com/ritvikreddygangula/meeting-intelligence",
  },
  {
    slug: "chatify",
    title: "Chatify",
    place: "The two towers",
    scene: "Notes travel the line between two people.",
    line: "Real-time direct messages, with images and who is online.",
    date: "December 2024",
    description: "Real-time one-to-one chat with text, images and an online indicator.",
    technologies: ["Node.js", "Express", "Socket.IO", "React", "MongoDB", "JWT", "Cloudinary", "Arcjet"],
    achievements: [
      "Each message is saved to MongoDB first, then pushed to the other person if they are online",
      "The server checks who you are before it opens a socket",
      "Images are uploaded to Cloudinary, and the message keeps only the link",
    ],
    github: "https://github.com/ritvikreddygangula/chatify",
  },
  {
    slug: "stock-forecasting",
    title: "Stock Picker",
    place: "The market",
    scene: "Three stalls are looked over. One gets the flag.",
    line: "A team of AI agents that reads the news and picks one stock.",
    date: "December 2024",
    description: "A team of AI agents that finds companies in the news, researches them and picks one stock.",
    technologies: ["Python", "CrewAI", "OpenAI API", "Serper", "Pydantic", "Pushover"],
    achievements: [
      "One agent finds trending companies, a second researches them, and a third picks one",
      "A manager agent hands out the work",
      "The pick is sent to your phone, and a report explains why the others lost",
    ],
    github: "https://github.com/ritvikreddygangula/stock-forecasting",
  },
];

export const featured = ["veto", "stencil", "forge"];
// Buildings that answer when you ask them to do something.
export const playable = [...featured, "tagalong"];

export const skillCategories = [
  { title: "Languages", skills: ["Go", "Python", "Java", "C#", "TypeScript", "JavaScript", "SQL"] },
  {
    title: "Backend & frameworks",
    skills: [".NET / ASP.NET Core", "EF Core", "Node.js / Express", "React", "Angular", "REST APIs", "gRPC", "JWT / Okta"],
  },
  {
    title: "Cloud & DevOps",
    skills: ["AWS Lambda, SQS, Step Functions", "Azure OpenAI, AI Search, Functions", "Terraform", "Docker", "Kubernetes (k3s)", "GitHub Actions"],
  },
  {
    title: "Distributed systems & data",
    skills: ["Kafka", "Raft (hashicorp/raft)", "SQL Server", "DynamoDB", "MongoDB", "Redis"],
  },
  {
    title: "Agentic AI & ML",
    skills: ["LangGraph", "MCP", "RAG", "LangChain", "CrewAI", "TensorFlow", "Hugging Face"],
  },
  {
    title: "Observability & testing",
    skills: ["Datadog APM", "Prometheus", "Grafana", "Sumo Logic", "xUnit", "Cypress"],
  },
];

export const contact = {
  heading: "Let’s talk.",
  line: "About backend systems, AI agents, or your next project.",
};
