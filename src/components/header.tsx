"use client";

import { Search, ChevronDown, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { Logo } from "./logo";

export function Header() {
  return (
    <header className="h-[var(--header-height)] border-b border-border bg-background flex items-center px-3 gap-3 shrink-0 z-20">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-1.5 shrink-0">
        <Logo size="sm" />
      </Link>

      {/* Search */}
      <div className="flex-1 max-w-xl mx-auto">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search data, notebooks, recents, and more..."
            className="w-full h-7 pl-8 pr-3 text-xs bg-muted border-none rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground border border-border rounded px-1">
            &#8984; + P
          </span>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded font-medium">
          Cutting Edge
        </span>
        <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          Inference
          <ChevronDown className="h-3 w-3" />
        </button>
        <button className="p-1.5 hover:bg-accent rounded-md">
          <LayoutGrid className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
          K
        </div>
      </div>
    </header>
  );
}
