export const resolveLocale = <T extends string>(stored: string | null, supported: readonly T[], fallback: T): T =>
  supported.find(locale => locale === stored) ?? fallback
