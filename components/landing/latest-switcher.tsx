"use client";

import {
  Tabs,
  TabsContent,
  TabsContents,
  TabsHighlight,
  TabsHighlightItem,
  TabsList,
  TabsTrigger,
} from "@animate-ui/react/primitives/tabs";
import { ArrowDown, Link2 } from "lucide-react";

// Sample data: the "Lantern" project is illustrative, like the hero's release card.
const platforms = [
  ["macOS", "lantern-2.4.0-arm64.dmg", "48.2 MB"],
  ["Windows", "lantern-2.4.0-x64.msi", "52.7 MB"],
  ["Linux", "lantern-2.4.0.AppImage", "50.1 MB"],
] as const;

/** The platforms a latest link resolves to, on Animate UI's Tabs (gliding highlight, sliding panels). */
export function LatestSwitcher() {
  return (
    <Tabs defaultValue="macOS" className="hm-panel">
      <TabsHighlight className="hm-seg__highlight">
        <TabsList className="hm-seg" aria-label="Platform">
          {platforms.map(([name]) => (
            <TabsHighlightItem key={name} value={name}>
              <TabsTrigger value={name}>{name}</TabsTrigger>
            </TabsHighlightItem>
          ))}
        </TabsList>
      </TabsHighlight>

      <TabsContents>
        {platforms.map(([name, file, size]) => (
          <TabsContent key={name} value={name} className="hm-resolve">
            <div className="hm-resolve__row">
              <Link2 aria-hidden="true" />
              <code>
                /projects/lantern/latest?platform={name.toLowerCase()}
              </code>
            </div>
            <ArrowDown
              aria-hidden="true"
              className="justify-self-center text-[var(--color-muted)]"
              size={16}
            />
            <div className="hm-resolve__row">
              <code>{file}</code>
              <span className="num">{size}</span>
            </div>
          </TabsContent>
        ))}
      </TabsContents>

      <ol className="hm-history" aria-label="Releases">
        {[
          ["v2.4.0", "the link points here"],
          ["v2.3.1", "3 weeks ago"],
          ["v2.3.0", "2 months ago"],
        ].map(([v, when]) => (
          <li key={v}>
            <span className="hm-version">{v}</span>
            <span>{when}</span>
          </li>
        ))}
      </ol>
    </Tabs>
  );
}
