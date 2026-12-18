"use client";

import { Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { t } from "@/lib/i18n";
import { LanguageToggle } from "./language-toggle";
import { ModeToggle } from "./mode-toggle";

export default function Navbar() {
  const { language } = useLanguage();

  return (
    <header className="safe-x sticky inset-x-0 top-0 isolate z-10 mb-6 flex shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center px-3 sm:px-4">
        <div className="flex w-full items-center justify-between">
          <span className="my-auto font-bold">{t(language, "appName")}</span>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" asChild>
              <a
                href="https://github.com/tiagoFlach/dont-freeze-my-beer"
                target="_blank"
                rel="noopener noreferrer"
                title={t(language, "githubLabel")}
              >
                <Github />
                <span className="sr-only">{t(language, "githubLabel")}</span>
              </a>
            </Button>

            <LanguageToggle />

            <ModeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
