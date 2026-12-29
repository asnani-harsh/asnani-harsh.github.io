import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  Cloud,
  Code,
  Database,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Moon,
  Send,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Sun,
  Wind,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Snowfall from "react-snowfall";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

type Theme = "light" | "dark";
type ConnectionStatus = "checking" | "online" | "offline";
type ChatMessage = {
  id: number;
  role: "assistant" | "user";
  text: string;
};
type SnowGust = {
  id: number;
  x: number;
  y: number;
  direction: -1 | 1;
};
type Project = {
  label: string;
  title: string;
  description: string;
  highlight: string;
  tags: string[];
  icon: LucideIcon;
  link?: string;
  personal?: boolean;
};
type SkillGroup = {
  title: string;
  skills: string[];
};

const API_BASE_URL =
  import.meta.env.VITE_PORTFOLIO_API_URL ??
  "https://harsh-asnani-portfolio-backend.onrender.com";
const DEFAULT_SNOW_WIND: [number, number] = [-0.45, 0.75];

const experiences = [
  {
    date: "NOV 2026 — PRESENT",
    role: "Senior Software Engineer",
    company: "UKG",
    description:
      "Promoted in November 2026. Continuing to build internal developer platforms, distributed services, AI-powered developer tools, and safer operational automation.",
  },
  {
    date: "NOV 2024 — NOV 2026",
    role: "Software Engineer",
    company: "UKG",
    description:
      "Re-architected the Self-Service Portal for 80+ teams, reduced deployment time by 90%, and delivered MCP, AI code-review, incident-automation, and database-reliability initiatives.",
  },
  {
    date: "FEB 2024 — OCT 2024",
    role: "Analyst Intern",
    company: "Info Edge",
    description:
      "Analyzed product behavior for 100K+ daily users, built graph-based user-intent visualizations, and supported experiment analysis with SQL and PostgreSQL.",
  },
];

const projects: Project[] = [
  {
    label: "AI DEVELOPER TOOLING · UKG",
    title: "MCP & AI-powered code review",
    description:
      "Connected Claude Code and LLM agents to platform operations through a centralized MCP server, reducing operational overhead by 80%.",
    highlight:
      "Built an LLM-powered PR review workflow with static-analysis and engineering best-practice checks.",
    tags: ["MCP", "Claude Code", "LLM workflows"],
    icon: Workflow,
  },
  {
    label: "AI OPERATIONS · UKG",
    title: "Incident automation",
    description:
      "Created a guarded PagerDuty workflow using GitHub Actions, Teams, and AI-generated incident summaries.",
    highlight:
      "Automatically resolved 90% of alerts across services and escalated actionable incidents to on-call engineers.",
    tags: ["PagerDuty", "GitHub Actions", "AI agents"],
    icon: Zap,
  },
  {
    label: "RELIABILITY ENGINEERING · UKG",
    title: "Database recovery & observability",
    description:
      "Designed point-in-time and incremental backup strategies for MySQL and MongoDB, reducing backup costs by 70%.",
    highlight:
      "Built a Grafana dashboard on Prometheus metrics to monitor backup health.",
    tags: ["MySQL", "MongoDB", "Prometheus", "Grafana"],
    icon: Database,
  },
  {
    label: "PRODUCT ANALYTICS · INFO EDGE",
    title: "User intent insights",
    description:
      "Analyzed behavioral data for 100K+ daily users with PostgreSQL to support product experiments.",
    highlight:
      "Mapped user-intent signals across categories and helped identify tracking inconsistencies.",
    tags: ["PostgreSQL", "SQL", "Analytics"],
    icon: Code,
  },
  {
    label: "PERSONAL PROJECT · AI DEVELOPER TOOLING",
    title: "AI-Powered PR Reviewer",
    description:
      "A Java 17 and Spring Boot 3 microservice that reviews GitHub pull requests with context-aware, Claude-based AI feedback.",
    highlight:
      "Supports manual REST API reviews and automated GitHub webhook reviews, with asynchronous processing.",
    tags: ["Java 17", "Spring Boot 3", "GitHub API", "Claude AI"],
    icon: ShieldCheck,
    link: "https://github.com/asnani-harsh/AI-Powered-PR-Reviewer",
    personal: true,
  },
  {
    label: "PERSONAL PROJECT · AI",
    title: "Profile Assistant",
    description:
      "Built a conversational AI that parses a PDF profile and gives grounded, context-aware answers.",
    highlight:
      "Created the FastAPI chat endpoint and responsive portfolio interface.",
    tags: ["Python", "FastAPI", "Groq"],
    icon: Bot,
    personal: true,
  },
];

const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    skills: ["Java", "Python", "C++", "Go", "SQL", "JavaScript", "TypeScript"],
  },
  {
    title: "Backend & systems",
    skills: [
      "Spring Boot",
      "FastAPI",
      "Microservices",
      "REST APIs",
      "Node.js",
      "Express.js",
      "Distributed systems",
    ],
  },
  {
    title: "Cloud & DevOps",
    skills: [
      "GCP",
      "Vertex AI",
      "Kubernetes",
      "Docker",
      "Terraform",
      "CI/CD",
      "GitHub Actions",
      "Jenkins",
      "Linux",
    ],
  },
  {
    title: "AI & LLM systems",
    skills: [
      "RAG",
      "LangChain",
      "LangGraph",
      "Groq",
      "MCP",
      "AI Agents",
      "LLM workflows",
      "Evaluation workflows",
      "Claude Code",
      "AI developer tooling",
    ],
  },
  {
    title: "Data & observability",
    skills: ["PostgreSQL", "MySQL", "MongoDB", "Prometheus", "Grafana", "PagerDuty"],
  },
  {
    title: "Engineering",
    skills: [
      "System Design",
      "Concurrency",
      "Production debugging",
      "DSA",
      "OOP",
      "OS",
      "DBMS",
      "Testing",
      "Observability",
      "Agile / SDLC",
    ],
  },
];

const suggestedQuestions = [
  "How has Harsh used MCP and AI agents?",
  "Tell me about Harsh's experience at UKG",
];

function readSavedTheme(): Theme {
  try {
    return localStorage.getItem("portfolio-theme") === "dark" ? "dark" : "light";
  } catch (error) {
    console.warn("Could not read the saved theme preference:", error);
    return "light";
  }
}

function isChatResponse(value: unknown): value is { answer: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "answer" in value &&
    typeof value.answer === "string" &&
    value.answer.trim().length > 0
  );
}

function InteractiveSnowfall({
  theme,
  reduceMotion,
}: {
  theme: Theme;
  reduceMotion: boolean;
}) {
  const [wind, setWind] = useState<[number, number]>(DEFAULT_SNOW_WIND);
  const [gusts, setGusts] = useState<SnowGust[]>([]);
  const lastPointerX = useRef<number | null>(null);
  const lastWindUpdate = useRef(0);
  const nextGustId = useRef(0);
  const windResetTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (reduceMotion) {
      setWind(DEFAULT_SNOW_WIND);
      return;
    }

    function handlePointerMove(event: PointerEvent) {
      const previousX = lastPointerX.current;
      lastPointerX.current = event.clientX;
      if (previousX === null) return;

      const deltaX = event.clientX - previousX;
      const now = performance.now();
      if (Math.abs(deltaX) < 2 || now - lastWindUpdate.current < 75) return;

      lastWindUpdate.current = now;
      const gust = Math.max(-3.5, Math.min(3.5, deltaX * 0.16));
      setWind([DEFAULT_SNOW_WIND[0] + gust, DEFAULT_SNOW_WIND[1] + gust]);
      setGusts((current) => [
        ...current.slice(-7),
        {
          id: nextGustId.current++,
          x: event.clientX,
          y: event.clientY,
          direction: deltaX > 0 ? 1 : -1,
        },
      ]);

      if (windResetTimeout.current !== null) {
        clearTimeout(windResetTimeout.current);
      }
      windResetTimeout.current = setTimeout(() => {
        setWind(DEFAULT_SNOW_WIND);
        windResetTimeout.current = null;
      }, 1000);
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (windResetTimeout.current !== null) {
        clearTimeout(windResetTimeout.current);
        windResetTimeout.current = null;
      }
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <>
      <Snowfall
        color={theme === "dark" ? "#e4ece4" : "#748275"}
        snowflakeCount={gusts.length > 0 ? 55 : 38}
        speed={gusts.length > 0 ? [0.8, 2.4] : [0.45, 1.4]}
        wind={wind}
        changeFrequency={8}
        radius={[0.5, 1.5]}
        opacity={[0.18, 0.45]}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
        }}
      />
      <AnimatePresence>
        {gusts.map((gust) => (
          <motion.div
            key={gust.id}
            aria-hidden="true"
            className="pointer-events-none fixed z-20 flex items-center gap-1 text-[var(--snow)]"
            data-testid="snow-gust"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{
              opacity: [0, 0.8, 0],
              scale: [0.6, 1, 0.8],
              x: gust.direction * 90,
              y: -24,
              rotate: gust.direction * 160,
            }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            onAnimationComplete={() => {
              setGusts((current) => current.filter(({ id }) => id !== gust.id));
            }}
            style={{ left: gust.x, top: gust.y }}
          >
            <Snowflake size={11} aria-hidden="true" />
            <Snowflake size={17} aria-hidden="true" />
            <Snowflake size={9} aria-hidden="true" />
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>(readSavedTheme);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const themeColor = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (themeColor) {
      themeColor.content = theme === "dark" ? "#121814" : "#f4f3ef";
    }

    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (error) {
      console.warn("Could not save the theme preference:", error);
    }
  }, [theme]);

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden text-[var(--ink)]">
      <InteractiveSnowfall theme={theme} reduceMotion={reduceMotion === true} />
      <Header theme={theme} onThemeChange={setTheme} />
      <main className="relative z-10" id="top">
        <section
          className="mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-12 lg:pt-16"
          aria-label="Introduction and AI assistant"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.65 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold tracking-wide text-[var(--muted)]">
              <span className="h-2 w-2 rounded-full bg-lime-500" />
              SENIOR SOFTWARE ENGINEER <span className="text-lime-700 dark:text-lime-300">· UKG</span>
            </div>
            <h1 className="max-w-3xl text-6xl font-semibold leading-[0.92] tracking-[-0.08em] sm:text-7xl md:text-8xl">
              Harsh
              <br />
              <span className="font-serif font-normal italic text-[var(--muted)]">
                Asnani.
              </span>
            </h1>
            <p className="mt-8 max-w-xl font-serif text-2xl leading-snug tracking-tight sm:text-3xl">
              Building intelligent systems and dependable software.
            </p>
            <p className="mt-4 max-w-xl text-base leading-8 text-[var(--muted)] sm:text-lg">
              I work across distributed systems, cloud platforms, and AI/LLM
              engineering—turning developer and operational workflows into
              reliable, automated experiences.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <a
                className="inline-flex items-center gap-3 rounded-xl bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-[var(--page)] transition hover:-translate-y-0.5 hover:bg-lime-500 hover:text-[#19211f] dark:hover:bg-lime-300"
                href="#work"
              >
                Explore my work <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] transition hover:text-lime-700 dark:hover:text-lime-300"
                href="#chat-panel"
              >
                Talk to my AI <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="mt-10 flex items-center gap-3 text-sm text-[var(--muted)]">
              <span className="h-px w-8 bg-lime-600" />
              Platform engineering · AI systems · Cloud
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-[var(--muted)]">
              <Wind size={14} aria-hidden="true" />
              Move your cursor or swipe to stir the snow
            </div>

            <div className="mt-9 grid max-w-xl grid-cols-3 gap-4 border-t border-[var(--line)] pt-5">
              <Metric value="80+" label="engineering teams supported" />
              <Metric value="90%" label="deployment time reduced" />
              <Metric value="70%" label="backup costs reduced" />
            </div>
          </motion.div>

          <ChatPanel reduceMotion={reduceMotion === true} />
        </section>

        <section
          className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12"
          id="work"
          aria-labelledby="work-title"
        >
          <SectionHeading
            kicker="SELECTED WORK · 01 / 07"
            title="Making engineering workflows smarter and safer."
            id="work-title"
          />

          <motion.article
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: reduceMotion ? 0 : 0.5 }}
            className="mt-7 overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-sm"
          >
            <div className="relative overflow-hidden bg-[var(--surface-soft)] px-5 py-12 sm:px-10">
              <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full bg-lime-300/20 blur-3xl" />
              <p className="relative mb-8 text-[10px] font-bold tracking-[0.2em] text-[var(--muted)]">
                FROM REPETITIVE TASKS TO THOUGHTFUL AUTOMATION
              </p>
              <div className="relative grid gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
                <WorkflowStep number="01" title="Developer workflow" detail="PR · platform · incident" />
                <ArrowRight className="hidden text-lime-700 sm:block" size={18} aria-hidden="true" />
                <WorkflowStep number="✳" title="AI + MCP" detail="Context-aware agents" highlighted />
                <ArrowRight className="hidden text-lime-700 sm:block" size={18} aria-hidden="true" />
                <WorkflowStep number="✓" title="Safe action" detail="With human oversight" />
              </div>
            </div>
            <div className="grid gap-8 p-6 sm:p-9 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-lime-700 dark:text-lime-300">
                  PLATFORM ENGINEERING · UKG
                </p>
                <h3 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">
                  Self-Service Developer Portal
                </h3>
                <p className="mt-4 max-w-3xl leading-7 text-[var(--muted)]">
                  Re-architected an internal developer portal from a monolith
                  into Java and Spring Boot microservices, supporting 80+
                  engineering teams across multi-region deployments.
                </p>
              </div>
              <TagList tags={["Java", "Spring Boot", "REST APIs", "Microservices"]} />
            </div>
          </motion.article>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.title}
                project={project}
                index={index}
                reduceMotion={reduceMotion === true}
              />
            ))}
          </div>
        </section>

        <section
          className="mx-auto grid max-w-7xl gap-8 border-t border-[var(--line)] px-5 py-20 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:px-12"
          id="about"
          aria-labelledby="about-title"
        >
          <div className="flex items-start gap-3 text-xs font-bold tracking-[0.15em] text-[var(--muted)]">
            <span className="text-lime-700 dark:text-lime-300">01</span>
            THE SHORT VERSION
          </div>
          <div className="max-w-3xl">
            <h2 className="max-w-2xl font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
              I build for the people behind the systems.
            </h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-[var(--muted)] sm:text-lg">
              <p>
                I’m a software engineer focused on building distributed backend
                systems, cloud infrastructure, and AI-driven developer tooling
                using Java, Spring Boot, Python, Docker, Linux, and GCP.
              </p>
              <p>
                Over the past couple of years, I’ve worked on microservices
                architecture, CI/CD automation, database reliability,
                concurrency, REST APIs, and production debugging—helping cut
                deployment times by 90%, reduce backup costs by 70%, and
                automate incident resolution to handle most alerts without
                manual intervention. I’ve also worked with large-scale data
                pipelines and behavioral analytics using SQL and PostgreSQL.
              </p>
              <p>
                Outside of core backend work, I build practical GenAI and
                agentic systems using LLMs, RAG, LangChain, LangGraph, Model
                Context Protocol (MCP), and evaluation workflows—covering areas
                like AI-assisted code reviews, operational agents, and reliable
                context retrieval.
              </p>
              <p>
                I enjoy taking ambiguous, high-impact engineering problems from
                idea to production with strong system design, observability,
                and developer velocity.
              </p>
            </div>
          </div>
        </section>

        <section
          className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12"
          id="experience"
          aria-labelledby="experience-title"
        >
          <SectionHeading kicker="WHERE I’VE BEEN" title="Experience" id="experience-title" />
          <div className="mt-8 border-t border-[var(--line)]">
            {experiences.map((experience) => (
              <article
                className="grid gap-2 border-b border-[var(--line)] py-6 sm:grid-cols-[170px_1fr]"
                key={`${experience.company}-${experience.date}`}
              >
                <p className="pt-1 text-xs font-bold tracking-[0.12em] text-[var(--muted)]">
                  {experience.date}
                </p>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">
                    {experience.role}{" "}
                    <span className="font-normal text-[var(--muted)]">@ {experience.company}</span>
                  </h3>
                  <p className="mt-2 max-w-3xl leading-7 text-[var(--muted)]">
                    {experience.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12"
          aria-labelledby="skills-title"
        >
          <SectionHeading kicker="MY TOOLKIT" title="Core Skills" id="skills-title" />
          <div className="mt-8 grid overflow-hidden rounded-3xl border border-[var(--line)] sm:grid-cols-2">
            {skillGroups.map((group) => (
              <article
                className="border-b border-[var(--line)] p-6 odd:sm:border-r"
                key={group.title}
              >
                <h3 className="mb-4 font-semibold text-lime-800 dark:text-lime-300">
                  {group.title}
                </h3>
                <TagList tags={group.skills} />
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-4 px-5 py-12 sm:px-8 md:grid-cols-2 lg:px-12">
          <InfoCard
            icon={GraduationCap}
            kicker="EDUCATION"
            title="MNNIT Allahabad"
            detail="B.Tech, Electronics & Communication Engineering · CPI 7.59 · Class of 2024"
          />
          <InfoCard
            icon={Cloud}
            kicker="CERTIFICATIONS"
            title="Google Cloud & Red Hat"
            detail="Google Cloud Associate Cloud Engineer · Red Hat Certified System Administrator (RHCSA)"
          />
        </section>

        <section
          className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12"
          aria-labelledby="achievements-title"
        >
          <SectionHeading
            kicker="OUTSIDE THE DAY JOB"
            title="A few more things I’m proud of."
            id="achievements-title"
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Achievement value="08th" title="DevJam" description="Placed 8th in an inter-college development contest." />
            <Achievement value="1,000+" title="DSA problems" description="Solved across LeetCode, GeeksforGeeks, and InterviewBit." />
            <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
              <p className="font-serif text-3xl text-lime-800 dark:text-lime-300">VCAS ’23</p>
              <h3 className="mt-3 font-semibold">Conference website</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                Contributed to scalable website development with Dr. Arvind Kumar.
              </p>
              <a
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-lime-800 hover:underline dark:text-lime-300"
                href="https://asnani-harsh.github.io/VCAS-23/"
                rel="noreferrer"
                target="_blank"
              >
                Visit the live site <ExternalLink size={14} aria-hidden="true" />
              </a>
            </article>
          </div>
        </section>

        <section
          className="mx-auto mb-16 flex max-w-7xl flex-col justify-between gap-7 rounded-3xl bg-[var(--surface-soft)] px-6 py-8 sm:px-9 md:flex-row md:items-center lg:px-12"
          id="contact"
        >
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-lime-800 dark:text-lime-300">
              LET’S CONNECT
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-tight">
              Let’s build something meaningful.
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              For opportunities and collaboration, reach out or find me online.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <SocialLink href="mailto:asnani.harsh88@gmail.com" label="Email" icon={Mail} />
            <SocialLink href="https://www.linkedin.com/in/harshasnani/" label="LinkedIn" icon={Linkedin} />
            <SocialLink href="https://github.com/asnani-harsh" label="GitHub" icon={Github} />
            <SocialLink href="https://leetcode.com/u/asnani88/" label="LeetCode" icon={Code} />
          </div>
        </section>
      </main>

      <footer className="relative z-10 mx-auto flex max-w-7xl flex-col gap-3 border-t border-[var(--line)] px-5 py-6 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <a className="font-serif text-base text-[var(--ink)]" href="#top">
          Harsh Asnani<span className="text-lime-700 dark:text-lime-300">.</span>
        </a>
        <p>Senior Software Engineer · AI & Platform Systems</p>
        <a className="font-semibold hover:text-lime-700 dark:hover:text-lime-300" href="#top">
          Back to top ↑
        </a>
      </footer>
    </div>
  );
}

function Header({
  theme,
  onThemeChange,
}: {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--page)]/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-5 sm:px-8 lg:px-12" aria-label="Main navigation">
        <a className="flex shrink-0 items-center gap-3" href="#top" aria-label="Harsh Asnani home">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-300 font-serif text-xl italic text-[#19211f]">
            h.
          </span>
          <span className="hidden text-sm font-semibold sm:inline">Harsh Asnani</span>
        </a>
        <div className="hidden items-center gap-7 text-sm text-[var(--muted)] md:flex">
          <a className="transition hover:text-lime-700 dark:hover:text-lime-300" href="#work">Work</a>
          <a className="transition hover:text-lime-700 dark:hover:text-lime-300" href="#experience">Experience</a>
          <a className="transition hover:text-lime-700 dark:hover:text-lime-300" href="#about">About</a>
          <a className="transition hover:text-lime-700 dark:hover:text-lime-300" href="#contact">Contact</a>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line)] px-3 text-sm font-medium transition hover:border-lime-600 hover:text-lime-800 dark:hover:text-lime-300"
            type="button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            aria-pressed={theme === "dark"}
            onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            <span className="hidden sm:inline">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
          <a
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--ink)] px-3 text-sm font-semibold text-[var(--page)] transition hover:bg-lime-500 hover:text-[#19211f] sm:px-4"
            href="#chat-panel"
          >
            Ask my AI <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </nav>
    </header>
  );
}

function ChatPanel({ reduceMotion }: { reduceMotion: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      text: "Hi! I’m Harsh’s AI assistant. Ask me about platform engineering, AI/LLM systems, cloud, or my experience at UKG and Info Edge.",
    },
  ]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus>("checking");
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Backend health check failed with status ${response.status}.`);
        }
        if (active) setStatus("online");
      })
      .catch((error: unknown) => {
        console.error("Portfolio API health check failed:", error);
        if (active) setStatus("offline");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const messageList = messageListRef.current;
    if (messageList) {
      messageList.scrollTop = messageList.scrollHeight;
    }
  }, [messages, pending]);

  async function sendQuestion(rawQuestion: string) {
    const cleanQuestion = rawQuestion.trim();
    if (!cleanQuestion || pending) return;

    setQuestion("");
    setPending(true);
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", text: cleanQuestion },
    ]);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: cleanQuestion }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const detail =
          typeof result === "object" &&
          result !== null &&
          "detail" in result &&
          typeof result.detail === "string"
            ? result.detail
            : "The assistant could not answer right now.";
        throw new Error(detail);
      }
      if (!isChatResponse(result)) {
        throw new Error("The assistant returned an invalid or empty reply.");
      }

      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", text: result.answer },
      ]);
      setStatus("online");
    } catch (error) {
      console.error("Portfolio chat request failed:", error);
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: "I couldn’t reach the assistant just now. Please try again in a moment.",
        },
      ]);
      setStatus("offline");
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(question);
  }

  return (
    <motion.aside
      id="chat-panel"
      aria-labelledby="chat-title"
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.1 }}
      className="flex h-[min(720px,80vh)] min-h-[590px] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-[0_28px_80px_rgba(28,38,30,0.12)] md:h-[min(760px,calc(100vh-6rem))]"
    >
      <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="relative grid h-10 w-10 place-items-center rounded-full bg-[var(--surface-soft)] text-lime-800 dark:text-lime-300">
            <Sparkles size={18} aria-hidden="true" />
            <span
              className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] ${
                status === "online" ? "bg-lime-500" : status === "offline" ? "bg-orange-400" : "bg-slate-400"
              }`}
            />
          </span>
          <div>
            <p className="text-sm font-semibold">Harsh’s AI</p>
            <p className="mt-0.5 text-xs text-[var(--muted)]" aria-live="polite">
              {status === "checking"
                ? "Checking connection"
                : status === "online"
                  ? "Assistant is online"
                  : "Assistant is unavailable"}
            </p>
          </div>
        </div>
        <Bot className="text-lime-700 dark:text-lime-300" size={20} aria-hidden="true" />
      </div>

      <div className="px-5 pb-3 pt-5">
        <p className="text-[10px] font-bold tracking-[0.19em] text-[var(--muted)]">
          YOUR AI INTRODUCTION
        </p>
        <h2 id="chat-title" className="mt-2 font-serif text-2xl leading-tight tracking-tight">
          Meet the work behind the title.
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Ask about my systems, AI projects, experience, or skills.
        </p>
      </div>

      <div
        className="chat-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4"
        id="chat-messages"
        aria-live="polite"
        aria-relevant="additions"
        ref={messageListRef}
      >
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className={`flex items-start gap-2.5 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "assistant" && (
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--surface-soft)] text-xs font-semibold text-lime-800 dark:text-lime-300">
                  h.
                </span>
              )}
              <div className="max-w-[88%]">
                <p
                  className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-3 text-sm leading-6 ${
                    message.role === "user"
                      ? "rounded-tr-sm bg-lime-200 text-[#19211f] dark:bg-lime-300"
                      : "rounded-tl-sm bg-[var(--surface-soft)] text-[var(--ink)]"
                  }`}
                >
                  {message.text}
                </p>
                <span className="mt-1 block px-1 text-[9px] font-semibold tracking-[0.12em] text-[var(--muted)]">
                  JUST NOW
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {pending && (
          <div className="flex items-start gap-2.5" aria-label="Harsh’s AI is thinking">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--surface-soft)] text-xs text-lime-800 dark:text-lime-300">
              h.
            </span>
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-[var(--surface-soft)] px-4 py-4">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime-700 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime-700 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime-700" />
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pb-2">
        <div className="flex flex-wrap gap-2">
          {suggestedQuestions.map((suggestion) => (
            <button
              className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-lime-600 hover:text-lime-800 disabled:opacity-50 dark:hover:text-lime-300"
              disabled={pending}
              key={suggestion}
              onClick={() => void sendQuestion(suggestion)}
              type="button"
            >
              {suggestion.startsWith("How") ? "MCP & AI agents" : "UKG experience"}{" "}
              <ArrowUpRight className="ml-1 inline" size={12} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <form className="mx-4 mb-2 flex items-end gap-2 rounded-2xl border border-[var(--line)] bg-[var(--page)] p-2 focus-within:border-lime-600" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="chat-input">
          Ask Harsh’s AI a question
        </label>
        <textarea
          className="max-h-20 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 outline-none placeholder:text-[var(--muted)]"
          id="chat-input"
          maxLength={1000}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void sendQuestion(question);
            }
          }}
          placeholder="Ask me anything..."
          value={question}
        />
        <button
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime-300 text-[#19211f] transition hover:bg-lime-200 disabled:cursor-wait disabled:opacity-50"
          type="submit"
          aria-label="Send question"
          disabled={pending || !question.trim()}
        >
          <Send size={17} aria-hidden="true" />
        </button>
      </form>
      <p className="mb-3 px-4 text-center text-[10px] text-[var(--muted)]">
        AI replies are based on the information in my resume.
      </p>
    </motion.aside>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <strong className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
        {value}
      </strong>
      <span className="max-w-32 text-xs leading-5 text-[var(--muted)]">{label}</span>
    </div>
  );
}

function SectionHeading({
  kicker,
  title,
  id,
}: {
  kicker: string;
  title: string;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[10px] font-bold tracking-[0.2em] text-lime-800 dark:text-lime-300">
          {kicker}
        </p>
        <h2
          className="mt-2 max-w-3xl font-serif text-3xl leading-tight tracking-tight sm:text-4xl"
          id={id}
        >
          {title}
        </h2>
      </div>
      <ArrowDownRight className="hidden text-lime-700 sm:block" size={22} aria-hidden="true" />
    </div>
  );
}

function WorkflowStep({
  number,
  title,
  detail,
  highlighted = false,
}: {
  number: string;
  title: string;
  detail: string;
  highlighted?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlighted
          ? "border-[#485a40] bg-[#263129] text-[#eef4e5] shadow-lg"
          : "border-[var(--line)] bg-[var(--surface)]"
      }`}
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-lime-200 text-xs font-bold text-[#19211f]">
        {number}
      </span>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-[var(--muted)]">{detail}</p>
    </div>
  );
}

function ProjectCard({
  project,
  index,
  reduceMotion,
}: {
  project: Project;
  index: number;
  reduceMotion: boolean;
}) {
  const Icon = project.icon;
  return (
    <motion.article
      className={`rounded-2xl border border-[var(--line)] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
        project.personal
          ? "bg-[var(--surface-soft)] md:col-span-2"
          : "bg-[var(--surface)]"
      }`}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : index * 0.035 }}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-[10px] font-bold tracking-[0.15em] text-[var(--muted)]">
          {project.label}
        </p>
        <Icon size={20} className="shrink-0 text-lime-800 dark:text-lime-300" aria-hidden="true" />
      </div>
      <h3 className="mt-3 font-serif text-2xl tracking-tight">{project.title}</h3>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--muted)] sm:text-base">
        {project.description}
      </p>
      <p className="mt-3 flex gap-2 text-sm leading-6 text-[var(--ink)]">
        <Check className="mt-1 shrink-0 text-lime-700 dark:text-lime-300" size={15} aria-hidden="true" />
        <span>{project.highlight}</span>
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <TagList tags={project.tags} />
        {project.link && (
          <a
            className="inline-flex items-center gap-1 rounded-full border border-lime-700/40 px-3 py-1.5 text-xs font-semibold text-lime-800 transition hover:bg-lime-200/50 dark:text-lime-300 dark:hover:bg-lime-300/10"
            href={project.link}
            rel="noreferrer"
            target="_blank"
          >
            GitHub <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
      </div>
    </motion.article>
  );
}

function TagList({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          className="rounded-full border border-[var(--line)] bg-[var(--page)]/65 px-3 py-1.5 text-xs text-[var(--muted)]"
          key={tag}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function InfoCard({
  icon: Icon,
  kicker,
  title,
  detail,
}: {
  icon: LucideIcon;
  kicker: string;
  title: string;
  detail: string;
}) {
  return (
    <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
      <Icon className="text-lime-800 dark:text-lime-300" size={22} aria-hidden="true" />
      <p className="mt-4 text-[10px] font-bold tracking-[0.18em] text-[var(--muted)]">{kicker}</p>
      <h2 className="mt-2 font-serif text-2xl tracking-tight">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{detail}</p>
    </article>
  );
}

function Achievement({
  value,
  title,
  description,
}: {
  value: string;
  title: string;
  description: string;
}) {
  return (
    <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
      <p className="font-serif text-3xl text-lime-800 dark:text-lime-300">{value}</p>
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{description}</p>
    </article>
  );
}

function SocialLink({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
}) {
  const isExternal = href.startsWith("http");
  return (
    <a
      className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-lime-700 hover:text-lime-800 dark:hover:text-lime-300"
      href={href}
      rel={isExternal ? "noreferrer" : undefined}
      target={isExternal ? "_blank" : undefined}
    >
      <Icon size={15} aria-hidden="true" />
      {label}
      {isExternal && <ExternalLink size={12} aria-hidden="true" />}
    </a>
  );
}

export default App;
