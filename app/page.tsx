import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Brain,
  ChartLine,
  ChevronRight,
  CircleCheck,
  CirclePlus,
  Cloud,
  Code,
  Download,
  HardDrive,
  Lock,
  MessageSquareText,
  Package,
  Palette,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  SquareKanban,
  Star,
  Terminal,
} from "lucide-react";
import { UserMenu } from "@/components/auth/user-menu";
import CountUp from "@/components/CountUp";
import { SearchConsole } from "@/components/landing/search-console";
import ShinyText from "@/components/ShinyText";
import SplitText from "@/components/SplitText";
import SpotlightCard from "@/components/SpotlightCard";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

// shortcut: all listings, ratings and reviews are static placeholder data; swap for a real data source before launch.

const nav = [
  ["Explore Software", "#categories"],
  ["Trending", "#trending"],
  ["Compare", "#compare"],
  ["Reviews", "#reviews"],
  ["For Maintainers", "#maintainers"],
];

const stats = [
  {
    icon: BadgeCheck,
    tone: "bg-primary/10 text-primary",
    to: 500000,
    separator: ",",
    suffix: "+",
    title: "Verified Software Listings",
    text: "Vetted catalogs spanning open source & SaaS",
  },
  {
    icon: Download,
    tone: "bg-blue-600/10 text-blue-600",
    to: 21.6,
    decimals: 1,
    suffix: "M+",
    title: "Weekly Safe Downloads",
    text: "High-speed mirrored CDN deployment edge",
  },
  {
    icon: MessageSquareText,
    tone: "bg-amber-500/10 text-amber-600",
    to: 2.1,
    decimals: 1,
    suffix: "M+",
    title: "Active Community Reviews",
    text: "Validated by engineers & IT procurement experts",
  },
  {
    icon: ShieldCheck,
    tone: "bg-emerald-600/10 text-emerald-700",
    to: 100,
    suffix: "% Clean",
    title: "Zero Malware Guarantee",
    text: "Every package SHA-256 hashed & sandboxed",
  },
];

const categories = [
  {
    icon: Terminal,
    title: "Development & Tools",
    text: "IDEs, compilers, frameworks, Git clients, CLI productivity.",
    count: "12,410 packages",
  },
  {
    icon: Brain,
    title: "AI & Machine Learning",
    text: "LLM studios, agents, vector databases, local model runners.",
    count: "4,890 solutions",
  },
  {
    icon: Shield,
    title: "IT Operations & Security",
    text: "Endpoint management, password managers, patching, zero-trust.",
    count: "8,150 suites",
  },
  {
    icon: ChartLine,
    title: "Business & CRM",
    text: "Sales pipelines, support desks, ERPs, workforce automation.",
    count: "9,340 systems",
  },
  {
    icon: Cloud,
    title: "Data & Cloud Infra",
    text: "Relational DBs, serverless, ETL pipelines, Kubernetes tooling.",
    count: "6,720 engines",
  },
  {
    icon: SquareKanban,
    title: "Productivity & Work",
    text: "Knowledge bases, markdown editors, kanban, async collaboration.",
    count: "5,110 tools",
  },
  {
    icon: Palette,
    title: "Media & Creative",
    text: "Vector design, photo editors, audio synthesis, rendering.",
    count: "3,490 apps",
  },
  {
    icon: HardDrive,
    title: "System & Hardware",
    text: "Disk benchmarks, bootable ISO creators, hardware sensors.",
    count: "4,280 utilities",
  },
];

const software = [
  {
    initials: "X",
    name: "XAMPP",
    publisher: "Apache Friends",
    badge: "Staff Choice",
    text: "Easy-to-install Apache distribution with MariaDB, PHP and Perl. The go-to for local web staging and database scripting.",
    rating: "4.4",
    reviews: "250 reviews",
    tags: ["Linux", "Windows", "macOS"],
    meta: ["403,901", "/wk"],
    cta: "v8.2",
    download: true,
  },
  {
    initials: "G",
    name: "Gemini Platform",
    publisher: "Google Cloud",
    badge: "Enterprise Leader",
    text: "Enterprise AI suite and foundation model studio. Build agents and multistep chains, and connect company data.",
    rating: "4.3",
    reviews: "1,178 reviews",
    tags: ["Cloud", "REST API", "Python SDK"],
    meta: ["Free tier:", "$300 credit"],
    cta: "Learn More",
  },
  {
    initials: "D",
    name: "Dory Studio",
    publisher: "Dory Studio Contributors",
    badge: "Community Choice",
    text: "AI-native data workspace with smart SQL exploration, schema diagrams and conversational telemetry for Postgres, MySQL and Snowflake.",
    rating: "5.0",
    reviews: "New release",
    tags: ["Web", "Desktop", "Open Core"],
    meta: ["Updated", "2 days ago"],
    cta: "Get App",
    download: true,
  },
  {
    initials: "GC",
    name: "Google Cloud",
    publisher: "Google LLC",
    badge: "Cloud Leader",
    text: "Scalable VMs, managed Kubernetes, BigQuery warehousing, global load balancing and multi-region container deployments.",
    rating: "4.5",
    reviews: "61,094 ratings",
    tags: ["Multi-region", "Enterprise", "Kubernetes"],
    meta: ["Free tier:", "25+ products"],
    cta: "Explore Plans",
  },
  {
    initials: "N1",
    name: "NinjaOne",
    publisher: "NinjaOne IT Operations",
    badge: "Top Rated",
    text: "Unified IT operations: endpoint management, automated patching, cloud backup and remote desktop troubleshooting.",
    rating: "4.7",
    reviews: "6,907 reviews",
    tags: ["Windows", "Mac", "SaaS"],
    meta: ["Deploy:", "Instant Cloud"],
    cta: "Visit Website",
  },
  {
    initials: "K",
    name: "KeePass Vault",
    publisher: "Dominik Reichl & OSS",
    badge: "OSS Classic",
    text: "Lightweight offline password vault with AES-256 and ChaCha20 encryption. Free, no ads, portable, huge plugin ecosystem.",
    rating: "4.8",
    reviews: "4,190 reviews",
    tags: ["Multi-Platform", "Portable", "GPL-2.0"],
    meta: ["Checksum:", "Verified SHA"],
    cta: "Download Free",
    download: true,
  },
];

const comparisons = [
  {
    label: "01 / CRM Pick",
    kind: "SaaS",
    name: "Pipedrive",
    text: "Visual sales pipeline CRM that helps small and mid-market teams track and close leads faster.",
    rows: [
      ["Community rating", "4.5 / 5.0 (2.8k)"],
      ["AI sales assistant", "Included"],
      ["Free tier", "14-day full trial"],
      ["Starting price", "$14/seat/mo"],
    ],
  },
  {
    label: "02 / ITIL Desk",
    kind: "Cloud",
    name: "Freshservice",
    text: "Plug-and-play ITIL service desk with ticketing, asset tracking and SLA automation.",
    rows: [
      ["Community rating", "4.6 / 5.0 (1.4k)"],
      ["Asset discovery agent", "Included"],
      ["Free tier", "Starter plan free"],
      ["Starting price", "$19/agent/mo"],
    ],
  },
  {
    label: "03 / Unified IT+HR",
    kind: "Enterprise",
    name: "Rippling",
    text: "One employee graph for payroll, device management, app provisioning and spend control.",
    rows: [
      ["Community rating", "4.8 / 5.0 (3.2k)"],
      ["Zero-touch MDM", "Included"],
      ["Free tier", "Custom quote only"],
      ["Starting price", "$8/user/mo + base"],
    ],
  },
];

const steps = [
  {
    title: "Create a project",
    text: "Claim your namespace and set tags, licenses and architecture badges in seconds.",
  },
  {
    title: "Connect Git or upload binaries",
    text: "Ship releases from GitHub Actions, GitLab CI/CD or a CLI pipeline upload.",
  },
  {
    title: "Reach millions worldwide",
    text: "Go live on 80+ CDN edge locations with real-time download telemetry.",
  },
];

const reviews = [
  {
    quote:
      "Dropzone is our team’s first stop before adopting any open-source tool. The SHA-256 verification and sandbox checks give our security team real confidence.",
    name: "Elena K.",
    role: "Staff Infrastructure Engineer, FinEdge",
  },
  {
    quote:
      "The head-to-head matrices shaved two weeks off our helpdesk procurement. Transparent pricing and genuine reviewer feedback made the choice obvious.",
    name: "Marcus Thorne",
    role: "Director of Enterprise IT, CloudScale",
  },
  {
    quote:
      "Distributing our devtool through Dropzone was painless. We hit 400,000 monthly downloads in our first quarter without a cent on ads.",
    name: "Sarah Lin",
    role: "Lead Maintainer, Dory Studio",
  },
];

const footer = {
  "Software Directory": [
    "Browse All Apps",
    "Open Source Hub",
    "B2B Infrastructure",
    "Developer Tooling",
    "Security & Compliance",
  ],
  "For Developers": [
    "Submit a Project",
    "Vendor Portal",
    "Claim Verified Badge",
    "API & SDK",
    "Sponsorships",
  ],
  Resources: [
    "Software Matrix",
    "Peer Reviews",
    "Benchmark Reports",
    "Tech Stack Guides",
    "Release Radar",
  ],
  Company: [
    "About Dropzone",
    "Security & Integrity",
    "Terms of Service",
    "Privacy Policy",
    "System Status",
  ],
};

function Stars() {
  return (
    <span className="flex text-amber-500" role="img" aria-label="5 stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className="size-4 fill-current" />
      ))}
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
  center,
}: {
  eyebrow: string;
  title: string;
  text: string;
  center?: boolean;
}) {
  return (
    <div className={cn(center && "mx-auto max-w-3xl text-center")}>
      <span className="mb-1 block text-xs font-semibold tracking-wider text-primary uppercase">
        {eyebrow}
      </span>
      <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
      <p className="mt-1 text-muted-foreground">{text}</p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-8">
          <div className="flex items-center gap-6">
            <a href="/" className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Package className="size-5" />
              </span>
              <span className="text-xl font-semibold tracking-tight">
                Dropzone
              </span>
            </a>
            <nav className="hidden items-center gap-1 xl:flex">
              {nav.map(([item, href]) => (
                <a
                  key={item}
                  href={href}
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  {item}
                </a>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="#search"
              className="hidden w-56 items-center justify-between rounded-full border bg-muted px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-ring md:flex lg:w-64"
            >
              <span className="flex items-center gap-2">
                <Search className="size-4" />
                Search software...
              </span>
              <Kbd>⌘K</Kbd>
            </a>
            <UserMenu />
            <a href="#maintainers" className={buttonVariants()}>
              Submit Project
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section
          id="search"
          className="relative overflow-hidden bg-linear-to-b from-muted via-background to-background pt-10 pb-16"
        >
          <div className="pointer-events-none absolute -top-32 left-1/2 h-90 w-225 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 text-center sm:px-8">
            <Badge
              variant="outline"
              className="mb-4 h-auto gap-2 bg-background px-3.5 py-1.5 shadow-sm"
            >
              <span className="size-2 animate-pulse rounded-full bg-primary" />
              <ShinyText
                text="The open source & business software hub"
                color="#5b5f64"
                shineColor="#a73300"
                speed={3}
                className="text-xs font-semibold tracking-wider uppercase"
              />
            </Badge>
            <SplitText
              tag="h1"
              text="Discover, Compare, and Download the Software You Need."
              splitType="words"
              delay={60}
              duration={0.8}
              trigger="load"
              className="max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
            />
            <p className="mt-4 mb-10 max-w-3xl text-lg text-muted-foreground">
              Dropzone connects 20M+ developers and engineering teams to vetted
              open-source tools and business software. Read community reviews,
              compare alternatives side by side, and deploy with confidence.
            </p>

            <SearchConsole />

            {/* Compare preview */}
            <div className="mt-10 w-full max-w-5xl overflow-hidden rounded-2xl bg-card text-left shadow-xl ring-1 ring-foreground/5">
              <div className="flex items-center justify-between gap-4 bg-muted px-4 py-2.5">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="size-3 rounded-full bg-red-500/70" />
                    <span className="size-3 rounded-full bg-amber-500/70" />
                    <span className="size-3 rounded-full bg-emerald-500/70" />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    Live Decision Matrix
                  </span>
                </div>
                <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                  <ShieldCheck className="size-4 text-emerald-600" />
                  SHA-256 checksums verified daily
                </span>
              </div>
              <div className="grid gap-6 p-6 md:grid-cols-2">
                {[
                  {
                    initials: "D",
                    tone: "bg-primary/10 text-primary",
                    name: "Dory Studio",
                    sub: "AI-Native Database Workspace",
                    badge: "Community Choice",
                    rating: "5.0",
                    meta: "Open Source (AGPL-3.0)",
                    points: [
                      "Context-aware SQL copilots",
                      "Zero telemetry, local SQLite/Postgres runtime",
                      "Self-host with Docker, or native Mac & Windows apps",
                    ],
                    foot: "2.6M downloads/mo",
                    cta: "View Specs",
                    primary: false,
                  },
                  {
                    initials: "G",
                    tone: "bg-blue-600/10 text-blue-600",
                    name: "Gemini Platform",
                    sub: "Google Cloud Agent Studio",
                    badge: "Enterprise Leader",
                    rating: "4.3",
                    meta: "1,178 peer reviews",
                    points: [
                      "200+ foundation models with multimodal agents",
                      "BigQuery and Vertex AI pipeline integrations",
                      "Managed compliance with fine-grained identity",
                    ],
                    foot: "Free tier: $300 credits",
                    cta: "Side-by-Side",
                    primary: true,
                  },
                ].map((p) => (
                  <div
                    key={p.name}
                    className="flex flex-col justify-between rounded-xl bg-muted p-4"
                  >
                    <div>
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex size-12 items-center justify-center rounded-lg text-xl font-bold",
                              p.tone,
                            )}
                          >
                            {p.initials}
                          </div>
                          <div>
                            <h3 className="flex items-center gap-1.5 text-lg font-bold">
                              {p.name}
                              <BadgeCheck className="size-4 text-blue-600" />
                            </h3>
                            <span className="text-sm text-muted-foreground">
                              {p.sub}
                            </span>
                          </div>
                        </div>
                        <Badge variant={p.primary ? "secondary" : "default"}>
                          {p.badge}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-bold text-amber-600">
                          {p.rating}
                        </span>
                        <Stars />
                        <span className="text-muted-foreground">
                          · {p.meta}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-2 text-sm">
                        {p.points.map((pt) => (
                          <li key={pt} className="flex items-center gap-2">
                            <CircleCheck className="size-4 shrink-0 text-emerald-600" />
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-4 flex items-center justify-between pt-2">
                      <span className="text-sm text-muted-foreground">
                        {p.foot}
                      </span>
                      <Button variant={p.primary ? "default" : "outline"}>
                        {p.cta}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-muted py-10">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
            {stats.map((s) => (
              <Card key={s.title} className="flex-row items-start gap-4 px-4">
                <div className={cn("rounded-lg p-2.5", s.tone)}>
                  <s.icon className="size-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold tracking-tight">
                    <CountUp
                      to={s.to}
                      decimals={s.decimals}
                      separator={s.separator}
                      suffix={s.suffix}
                      duration={2}
                    />
                  </div>
                  <div className="font-semibold">{s.title}</div>
                  <p className="mt-0.5 text-muted-foreground">{s.text}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="Taxonomy & Stacks"
                title="Explore by Category"
                text="Find top-rated tools for your stack, infrastructure and workflows."
              />
              <a
                href="/categories"
                className={cn(buttonVariants({ variant: "link" }), "px-0")}
              >
                View all 48 categories <ArrowRight />
              </a>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((c) => (
                <a key={c.title} href="/categories" className="group block">
                  <SpotlightCard
                    theme="light"
                    spotlightColor="rgba(167, 51, 0, 0.12)"
                    className="h-full ring-1 ring-foreground/10"
                  >
                    <div className="mb-4 flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
                      <c.icon className="size-6" />
                    </div>
                    <h3 className="text-lg font-semibold transition-colors group-hover:text-primary">
                      {c.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {c.text}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      {c.count}
                      <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </SpotlightCard>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Trending software */}
        <section id="trending" className="bg-muted py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-8">
              <SectionHeading
                eyebrow="Vetted Releases"
                title="Trending & Featured Software"
                text="Curated open-source distributions and top business infrastructure."
              />
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {software.map((s) => (
                <Card
                  key={s.name}
                  className="justify-between transition-shadow hover:shadow-md"
                >
                  <CardHeader className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-lg font-bold text-primary">
                        {s.initials}
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-1.5 text-lg font-bold">
                          {s.name}
                          <BadgeCheck className="size-4 text-blue-600" />
                        </CardTitle>
                        <CardDescription>{s.publisher}</CardDescription>
                      </div>
                    </div>
                    <Badge variant="secondary">{s.badge}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="line-clamp-3 text-muted-foreground">
                      {s.text}
                    </p>
                    <div className="flex items-center gap-2">
                      <Star className="size-4 fill-amber-500 text-amber-500" />
                      <span className="font-bold">{s.rating}</span>
                      <span className="text-muted-foreground">
                        ({s.reviews})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {s.tags.map((t) => (
                        <Badge key={t} variant="outline">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter className="justify-between bg-muted/60 py-3">
                    <span className="text-muted-foreground">
                      {s.meta[0]}{" "}
                      <span className="font-semibold text-foreground">
                        {s.meta[1]}
                      </span>
                    </span>
                    <Button
                      size="sm"
                      variant={s.download ? "default" : "outline"}
                    >
                      {s.download && <Download />}
                      {s.cta}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Compare */}
        <section id="compare" className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-10">
              <SectionHeading
                center
                eyebrow="Procurement Intelligence"
                title="Compare Tools Head-to-Head"
                text="Make informed decisions with transparent feature matrices, pricing tiers and verified user benchmarks."
              />
            </div>
            <Card className="gap-6 p-4 shadow-lg md:p-6">
              <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex items-center gap-3">
                  <ArrowLeftRight className="size-7 text-primary" />
                  <div>
                    <h3 className="text-lg font-bold">
                      Sales CRM & Service Desk Automation
                    </h3>
                    <p className="text-muted-foreground">
                      Key criteria across top-rated operational suites
                    </p>
                  </div>
                </div>
                <Button>
                  Run Custom Comparison <SlidersHorizontal />
                </Button>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {comparisons.map((c) => (
                  <div
                    key={c.name}
                    className="flex flex-col justify-between rounded-xl bg-muted p-4"
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-sm font-bold text-primary">
                          {c.label}
                        </span>
                        <Badge variant="outline" className="bg-background">
                          {c.kind}
                        </Badge>
                      </div>
                      <h4 className="text-lg font-bold">{c.name}</h4>
                      <p className="mt-1 text-muted-foreground">{c.text}</p>
                      <dl className="my-4 divide-y">
                        {c.rows.map(([k, v]) => (
                          <div key={k} className="flex justify-between py-2">
                            <dt className="text-muted-foreground">{k}</dt>
                            <dd
                              className={cn(
                                "font-semibold",
                                v === "Included" && "text-emerald-700",
                              )}
                            >
                              {v}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                    <a
                      href={`/compare/${c.name.toLowerCase()}`}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "w-full",
                      )}
                    >
                      View {c.name} Breakdown
                    </a>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        {/* Maintainers */}
        <section id="maintainers" className="bg-muted py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <Card className="grid items-center gap-8 bg-linear-to-br from-card to-primary/5 p-6 shadow-lg lg:grid-cols-2 lg:p-10">
              <div className="space-y-4">
                <Badge className="gap-1.5 bg-primary/10 text-primary uppercase">
                  <Code /> Open Source Maintainers Program
                </Badge>
                <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                  Distribute your software to 20 million users.
                </h2>
                <p className="text-lg text-muted-foreground">
                  Global CDN mirrors, automated release versioning, SHA-256
                  binary validation, real-time download telemetry and community
                  bug reports.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href="/projects/new"
                    className={buttonVariants({ size: "lg" })}
                  >
                    Create a Project <CirclePlus />
                  </a>
                  <a
                    href="/docs"
                    className={buttonVariants({
                      size: "lg",
                      variant: "outline",
                    })}
                  >
                    Maintainer Docs <BookOpen />
                  </a>
                </div>
              </div>
              <ol className="space-y-3">
                {steps.map((s, i) => (
                  <li
                    key={s.title}
                    className="flex items-start gap-4 rounded-xl bg-background p-4 shadow-sm"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono font-bold text-primary">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-bold">{s.title}</h3>
                      <p className="mt-0.5 text-muted-foreground">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </section>

        {/* Reviews */}
        <section id="reviews" className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="Social Proof"
                title="Trusted by Engineers & Procurement Leaders"
                text="Unfiltered feedback from developers, DevOps architects and enterprise buyers."
              />
              <p className="text-sm text-muted-foreground">
                <span className="font-bold text-foreground">2,100,000+</span>{" "}
                verified evaluations
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {reviews.map((r) => (
                <Card key={r.name} className="justify-between px-6 py-6">
                  <div className="space-y-3">
                    <Stars />
                    <blockquote className="text-base italic">
                      “{r.quote}”
                    </blockquote>
                  </div>
                  <div className="flex items-center gap-3">
                    <Avatar size="lg">
                      <AvatarFallback>
                        {r.name
                          .split(" ")
                          .map((w) => w[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-bold">{r.name}</div>
                      <div className="text-muted-foreground">{r.role}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted pt-10 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mb-10 grid gap-8 md:grid-cols-2 lg:grid-cols-6">
            <div className="space-y-4 lg:col-span-2 lg:pr-6">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Package className="size-5" />
                </span>
                <span className="text-xl font-semibold">Dropzone</span>
              </div>
              <p className="text-sm text-muted-foreground">
                The discovery and verification catalog for engineering teams and
                software buyers.
              </p>
              <form className="flex gap-2">
                <Input
                  type="email"
                  required
                  aria-label="Email address"
                  placeholder="developer@work.com"
                  className="bg-background"
                />
                <Button type="submit" variant="secondary">
                  Subscribe
                </Button>
              </form>
            </div>
            {Object.entries(footer).map(([heading, links]) => (
              <div key={heading}>
                <h3 className="mb-4 text-sm font-semibold">{heading}</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {links.map((l) => (
                    <li key={l}>
                      <a
                        href={`/${l.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                        className="hover:text-foreground"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Separator />
          <div className="flex flex-col items-center justify-between gap-4 pt-6 md:flex-row">
            <div className="flex flex-wrap gap-2">
              <Badge
                variant="outline"
                className="bg-background text-emerald-700"
              >
                <ShieldCheck /> Malware-free scans active
              </Badge>
              <Badge variant="outline" className="bg-background text-blue-600">
                <Lock /> SHA-256 checksums verified
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 Dropzone. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
