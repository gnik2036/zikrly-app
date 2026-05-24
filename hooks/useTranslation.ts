import { useApp } from "@/context/AppContext";
import translations from "@/constants/i18n";

export function useTranslation() {
  const { settings } = useApp();
  const lang = settings.language;
  const t = translations[lang];
  const isRTL = lang === "ar";
  return { t, lang, isRTL };
}
