import { Effects } from "@animate-ui/react/primitives/effects/effect";
import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";
import {
  Brain,
  ChartLine,
  ChevronRight,
  Cloud,
  GitBranch,
  HardDrive,
  Link2,
  Menu,
  Palette,
  Search,
  Shield,
  SquareKanban,
  Terminal,
} from "lucide-react";
import { HeaderCta } from "@/components/auth/header-cta";
import { UserMenu } from "@/components/auth/user-menu";
import { GlowPanel } from "@/components/landing/glow-panel";
import { LatestSwitcher } from "@/components/landing/latest-switcher";
import { SearchConsole } from "@/components/landing/search-console";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { CornerButton } from "@/components/ui/corner-button";
import { Kbd } from "@/components/ui/kbd";
import { LineHoverLink } from "@/components/ui/line-hover-link";
import { PerspectiveGrid } from "@/components/ui/perspective-grid";
import StaggerText from "@/components/ui/staggerText";
import { categories } from "@/lib/categories";
import "./landing.css";

// shortcut: the release, latest-link and pipeline previews show a sample project ("Lantern"); swap the hero slot for a capture of a real project page once one exists.

const nav = [
  ["Browse", "/projects"],
  ["Categories", "#categories"],
  ["For maintainers", "#maintainers"],
];

const categoryInfo: Record<
  (typeof categories)[number]["value"],
  { icon: typeof Terminal; text: string }
> = {
  "developer-tools": {
    icon: Terminal,
    text: "IDEs, compilers, Git clients, CLI tools",
  },
  "ai-ml": { icon: Brain, text: "Model runners, agents, vector databases" },
  security: { icon: Shield, text: "Endpoint management, password managers" },
  business: { icon: ChartLine, text: "CRMs, support desks, ERPs" },
  "data-infra": { icon: Cloud, text: "Databases, ETL, Kubernetes tooling" },
  productivity: { icon: SquareKanban, text: "Notes, editors, kanban boards" },
  media: { icon: Palette, text: "Design, photo and audio tools" },
  system: { icon: HardDrive, text: "Benchmarks, ISO creators, sensors" },
};

const releaseFiles = [
  ["macOS", "lantern-2.4.0-arm64.dmg", "48.2 MB", 12408],
  ["Windows", "lantern-2.4.0-x64.msi", "52.7 MB", 9861],
  ["Linux", "lantern-2.4.0.AppImage", "50.1 MB", 3214],
  ["Linux arm64", "lantern-2.4.0-arm64.AppImage", "49.6 MB", 611],
] as const;

const pipelineLog = [
  ["14:02:11", "push", "tag v2.4.0 matched v*"],
  ["14:02:12", "sync", "3 assets from the GitHub release"],
  ["14:02:14", "copy", "lantern-2.4.0-arm64.dmg"],
  ["14:02:16", "copy", "lantern-2.4.0-x64.msi"],
  ["14:02:18", "copy", "lantern-2.4.0.AppImage"],
  ["14:02:19", "done", "v2.4.0 published"],
];

/** Matches the SVGs served by /projects/[slug]/badge/[kind]. */
function ReadmeBadge({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "version" | "count";
}) {
  return (
    <span
      className="hm-badge"
      style={
        { "--badge-value": `var(--color-badge-${tone})` } as React.CSSProperties
      }
    >
      <span>{label}</span>
      <span>{value}</span>
    </span>
  );
}

function ReleaseStack() {
  return (
    <figure
      className="hm-slot hm-stack"
      data-slot="hero"
      data-kind="product"
      data-alt="A project page on Dropzone showing its newest release with files per platform"
      aria-label="Sample project page: the newest release of Lantern stacked on older ones"
    >
      <div className="hm-sheet hm-sheet--back" aria-hidden="true">
        <span className="hm-version">v2.3.0</span>
      </div>
      <div className="hm-sheet hm-sheet--mid" aria-hidden="true">
        <span className="hm-version">v2.3.1</span>
      </div>

      <GlowPanel>
        <div className="hm-release">
          <div className="hm-release__head">
            <div className="hm-release__who">
              <span className="hm-release__icon">
                <LogoMark />
              </span>
              <div>
                <div className="hm-release__name">Lantern</div>
                <div className="hm-release__sub">
                  Local-first markdown notes
                </div>
              </div>
            </div>
            <div className="hm-release__meta">
              <span className="hm-version hm-version--current">v2.4.0</span>
              <span className="hm-release__when">2 days ago</span>
            </div>
          </div>

          <ul className="hm-release__notes">
            <li>Faster search across large vaults</li>
            <li>Fixed sync conflicts on rename</li>
            <li>Folders keep their sort order</li>
          </ul>

          <table className="hm-files">
            <thead>
              <tr>
                <th>Platform</th>
                <th>File</th>
                <th className="size">Size</th>
                <th>Downloads</th>
              </tr>
            </thead>
            <tbody>
              {releaseFiles.map(([platform, file, size, downloads]) => (
                <tr key={file}>
                  <td>{platform}</td>
                  <td className="file code">{file}</td>
                  <td className="size num">{size}</td>
                  <td className="num">
                    <CountingNumber number={downloads} thousandSeparator="," />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="hm-release__foot">
            <span className="hm-release__link">
              <Link2 aria-hidden="true" />
              <code>/projects/lantern/latest</code>
            </span>
            <span className="hm-badges">
              <ReadmeBadge label="latest" value="v2.4.0" tone="version" />
              <ReadmeBadge label="downloads" value="25K" tone="count" />
            </span>
          </div>
        </div>
      </GlowPanel>
    </figure>
  );
}

export default function Home() {
  return (
    <ReducedMotionConfig>
      <div className="hm" data-theme="landing">
        <header className="hm-nav">
          <div className="hm-container hm-nav__bar">
            <div className="hm-nav__left">
              <a href="/" className="hm-brand" aria-label="Dropzone home">
                <LogoMark />
                <span>Dropzone</span>
              </a>
              <nav aria-label="Main">
                <ul className="hm-nav__links">
                  {nav.map(([item, href]) => (
                    <li key={item}>
                      <LineHoverLink href={href}>{item}</LineHoverLink>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <div className="hm-nav__right">
              <a href="#search" className="hm-search-pill">
                <span>
                  <Search aria-hidden="true" />
                  Search
                </span>
                <Kbd>⌘K</Kbd>
              </a>
              <ThemeToggle />
              <UserMenu />
              <HeaderCta />
              <details className="hm-menu">
                <summary aria-label="Menu">
                  <Menu aria-hidden="true" size={18} />
                </summary>
                <ul>
                  {nav.map(([item, href]) => (
                    <li key={item}>
                      <a href={href}>{item}</a>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </div>
        </header>

        <main>
          <section id="search" className="hm-hero">
            <div className="hm-hero__grid" aria-hidden="true">
              <PerspectiveGrid gridSize={24} fadeRadius={70} />
            </div>
            <div className="hm-container hm-split">
              <div className="hm-text">
                <h1>
                  <StaggerText>
                    Find a project. Get the right build.
                  </StaggerText>
                </h1>
                <Effects
                  delay={250}
                  holdDelay={100}
                  fade
                  slide={{ offset: 16 }}
                  blur={{ initialBlur: 2 }}
                >
                  <p className="lead">
                    Versioned releases for open-source and business software,
                    sorted by platform.
                  </p>
                  <SearchConsole />
                </Effects>
              </div>
              <Effects
                delay={350}
                fade
                slide={{ offset: 16 }}
                blur={{ initialBlur: 4 }}
              >
                <ReleaseStack />
              </Effects>
            </div>
          </section>

          <section className="hm-section" aria-labelledby="latest-head">
            <div className="hm-container hm-split">
              <Effects
                inView
                holdDelay={100}
                fade
                slide={{ offset: 16 }}
                blur={{ initialBlur: 2 }}
              >
                <div className="hm-text">
                  <h2 id="latest-head">One link, always the newest file</h2>
                  <p className="lead">
                    Every project gets a latest link per platform. Put it in a
                    README once; each release takes it over.
                  </p>
                </div>
                <GlowPanel>
                  <LatestSwitcher />
                </GlowPanel>
              </Effects>
            </div>
          </section>

          <section
            id="categories"
            className="hm-section"
            aria-labelledby="categories-head"
          >
            <div className="hm-container hm-split">
              <Effects
                inView
                holdDelay={100}
                fade
                slide={{ offset: 16 }}
                blur={{ initialBlur: 2 }}
              >
                <div className="hm-text">
                  <h2 id="categories-head">Browse by category</h2>
                  <p className="lead">
                    Eight shelves, from compilers to creative tools.
                  </p>
                  <CornerButton
                    href="/projects"
                    showIcon={false}
                    accentColor="#ff5f00"
                    style={{ color: "var(--color-accent-ink)" }}
                  >
                    Browse all projects
                  </CornerButton>
                </div>
                <ul className="hm-rows">
                  {categories.map(({ value, label }) => {
                    const { icon: Icon, text } = categoryInfo[value];
                    return (
                      <li key={value}>
                        <a href="/projects">
                          <Icon aria-hidden="true" />
                          <span>
                            <strong>{label}</strong>
                            <small>{text}</small>
                          </span>
                          <ChevronRight aria-hidden="true" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </Effects>
            </div>
          </section>

          <section
            id="maintainers"
            className="hm-section"
            aria-labelledby="maintainers-head"
          >
            <div className="hm-container hm-split">
              <Effects
                inView
                holdDelay={100}
                fade
                slide={{ offset: 16 }}
                blur={{ initialBlur: 2 }}
              >
                <div className="hm-text">
                  <h2 id="maintainers-head">Push a tag, ship a release</h2>
                  <p className="lead">
                    Connect a GitHub repository and every matching tag becomes a
                    release, files included.
                  </p>
                  <dl className="hm-facts">
                    <div>
                      <dt>No GitHub?</dt>
                      <dd>Upload builds to a release by hand.</dd>
                    </div>
                    <div>
                      <dt>Links and badges</dt>
                      <dd>Copy them from your project’s Share page.</dd>
                    </div>
                    <div>
                      <dt>Download counts</dt>
                      <dd>Per file and per release, in your dashboard.</dd>
                    </div>
                  </dl>
                  <CornerButton
                    href="/dashboard/projects/new"
                    showIcon={false}
                    accentColor="#ff5f00"
                    style={{ color: "var(--color-accent-ink)" }}
                  >
                    Create a project
                  </CornerButton>
                </div>
                <GlowPanel>
                  <figure className="hm-log" aria-label="Sample pipeline run">
                    <div className="hm-log__head">
                      <span>
                        <GitBranch aria-hidden="true" />
                        mira/lantern
                      </span>
                      <code>tag pattern v*</code>
                    </div>
                    <ol>
                      {pipelineLog.map(([time, step, text]) => (
                        <li
                          key={time}
                          className={step === "done" ? "done" : undefined}
                        >
                          <span className="num">{time}</span>
                          <span>{step}</span>
                          <span>{text}</span>
                        </li>
                      ))}
                    </ol>
                    <div className="hm-log__foot hm-badges">
                      <ReadmeBadge
                        label="latest"
                        value="v2.4.0"
                        tone="version"
                      />
                      <ReadmeBadge label="downloads" value="25K" tone="count" />
                    </div>
                  </figure>
                </GlowPanel>
              </Effects>
            </div>
          </section>

          <section className="hm-band" aria-labelledby="close-head">
            <div className="hm-container">
              <h2 id="close-head">Looking for a build?</h2>
              <CornerButton
                href="/projects"
                showIcon={false}
                accentColor="#1c1d20"
                style={{ color: "var(--color-on-ink)" }}
              >
                Browse all projects
              </CornerButton>
            </div>
          </section>
        </main>

        <footer className="hm-footer">
          <div className="hm-container">
            <a href="/" className="hm-brand" aria-label="Dropzone home">
              <LogoMark />
              <span>Dropzone</span>
            </a>
            <div>
              <p>
                Versioned releases for open-source and business software.{" "}
                <LineHoverLink variant="swap" href="/projects">
                  Browse projects
                </LineHoverLink>
                ,{" "}
                <LineHoverLink variant="swap" href="#search">
                  search
                </LineHoverLink>{" "}
                or pick a{" "}
                <LineHoverLink variant="swap" href="#categories">
                  category
                </LineHoverLink>
                . Maintainers can{" "}
                <LineHoverLink variant="swap" href="/dashboard/projects/new">
                  submit a project
                </LineHoverLink>
                , open the{" "}
                <LineHoverLink variant="swap" href="/dashboard">
                  dashboard
                </LineHoverLink>{" "}
                or{" "}
                <LineHoverLink variant="swap" href="/login">
                  sign in
                </LineHoverLink>
                .
              </p>
              <p>© 2026 Dropzone</p>
            </div>
          </div>
        </footer>
      </div>
    </ReducedMotionConfig>
  );
}
