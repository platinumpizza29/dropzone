"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const categories = {
  all: {
    label: "All Software",
    placeholder:
      "Search 500,000+ open-source tools, CRM, databases, AI models...",
  },
  opensource: {
    label: "Open Source",
    placeholder: "Search GitHub repos, GPL/MIT binaries, terminal tools...",
  },
  business: {
    label: "Business Software",
    placeholder: "Search enterprise SaaS, ERP suites, sales pipelines...",
  },
  itservices: {
    label: "IT Services",
    placeholder: "Search managed services, remote monitoring, security...",
  },
  alternatives: {
    label: "Reviews & Alternatives",
    placeholder: "Compare head-to-head, e.g. 'PostgreSQL vs MySQL'...",
  },
};

type Category = keyof typeof categories;

const platforms = [
  { value: "all", label: "All Architectures" },
  { value: "cloud", label: "Cloud / SaaS" },
  { value: "linux", label: "Linux & BSD" },
  { value: "win", label: "Windows" },
  { value: "mac", label: "macOS Apple Silicon" },
];

const popular = [
  "PostgreSQL",
  "Docker",
  "Next.js",
  "KeePass",
  "XAMPP",
  "Dory Studio",
  "NinjaOne",
];

export function SearchConsole() {
  const [category, setCategory] = useState<Category>("all");

  return (
    <div className="w-full max-w-4xl rounded-2xl bg-card p-3 text-left shadow-xl ring-1 ring-foreground/5 sm:p-4">
      <Tabs
        value={category}
        onValueChange={(v) => v && setCategory(v as Category)}
      >
        <TabsList className="mb-2 max-w-full justify-start overflow-x-auto">
          {Object.entries(categories).map(([key, { label }]) => (
            <TabsTrigger key={key} value={key} className="px-3">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <form
        className="flex flex-col items-center gap-2 rounded-xl bg-muted p-1.5 sm:flex-row"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex w-full flex-1 items-center gap-2 px-2">
          <Search className="size-5 text-muted-foreground" />
          <Input
            aria-label="Search software"
            placeholder={categories[category].placeholder}
            className="h-10 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
          <Select defaultValue="all">
            <SelectTrigger
              aria-label="Platform"
              className="h-10 bg-background data-[size=default]:h-10"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {platforms.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="submit" className="h-10 px-5">
            Search
            <Kbd className="hidden bg-black/20 text-primary-foreground md:inline-flex">
              ⌘K
            </Kbd>
          </Button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-1.5 px-1 pt-4">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Popular:
        </span>
        {popular.map((tag) => (
          <button
            key={tag}
            type="button"
            className="rounded-md bg-muted px-2 py-0.5 text-sm transition-colors hover:bg-accent"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
