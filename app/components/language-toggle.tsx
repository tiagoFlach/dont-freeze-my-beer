"use client";

import { Check, Languages } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/components/language-provider";
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES, t, type Language } from "@/lib/i18n";

const LANGUAGE_PATTERN = /^\/(en|pt|es)(?=\/|$)/;

export function LanguageToggle() {
  const { language } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();

  const changeLanguage = (next: Language) => {
    if (next === language) return;
    const nextPath = LANGUAGE_PATTERN.test(pathname)
      ? pathname.replace(LANGUAGE_PATTERN, `/${next}`)
      : `/${next}${pathname === "/" ? "" : pathname}`;
    router.push(nextPath, { scroll: false });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" title={t(language, "changeLanguage")}>
          <Languages />
          <span className="sr-only">{t(language, "changeLanguage")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t(language, "languageMenuLabel")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {SUPPORTED_LANGUAGES.map((code) => (
          <DropdownMenuItem
            key={code}
            lang={code}
            onClick={() => changeLanguage(code)}
          >
            {LANGUAGE_NAMES[code]}
            {language === code && <Check className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
