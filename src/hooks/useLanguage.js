import { useEffect, useState } from "react";
import { COPY } from "../data/copy.js";
import { readStored, writeStored } from "../lib/storage.js";

// Interface language: saved choice first, then the browser's language. Keeps <html lang>
// and the tab title in step.
export function useLanguage() {
  const [lang, setLang] = useState(() => {
    if (typeof window === "undefined") return "en";
    const fallback = window.navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
    return readStored("cafe-focus-language", fallback, (value) => value === "en" || value === "zh");
  });
  const copy = COPY[lang];

  useEffect(() => {
    writeStored("cafe-focus-language", lang);
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = copy.appName;
  }, [copy.appName, lang]);

  return { lang, setLang, copy };
}
