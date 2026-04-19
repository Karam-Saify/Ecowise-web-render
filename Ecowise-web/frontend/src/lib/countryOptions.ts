import countries from "i18n-iso-countries";
import type { LocaleData } from "i18n-iso-countries";
import enLocale from "i18n-iso-countries/langs/en.json";

/**
 * In the browser, `i18n-iso-countries` does not ship any locale until you register it
 * (see package README). Without this, `getNames("en")` is `{}` and the dropdown is empty.
 */
countries.registerLocale(enLocale as LocaleData);

export type CountryOption = {
  /** ISO 3166-1 alpha-2 */
  code: string;
  name: string;
};

let cached: CountryOption[] | null = null;

/** Sorted by English display name (official). */
export function getSortedCountryOptions(): CountryOption[] {
  if (cached) return cached;
  const names = countries.getNames("en", { select: "official" }) as Record<string, string>;
  cached = Object.entries(names)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
  return cached;
}

/** Maps ISO code → English country name for `profile.country`. */
export function countryNameFromCode(code: string): string {
  return countries.getName(code, "en") ?? code;
}

/** Maps English country name → ISO code for editing existing values. */
export function countryCodeFromName(name: string): string {
  const target = name.trim().toLowerCase();
  if (!target) return "";
  const match = getSortedCountryOptions().find((option) => option.name.toLowerCase() === target);
  return match?.code ?? "";
}
