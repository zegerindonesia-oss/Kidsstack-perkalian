export const MODULE_KEYS = [
  'perkalian',
  'hitung_bersusun',
  'cambridge',
  'english',
  'merdeka',
  'flashcard',
  'bonus',
] as const;

export type ModuleKey = (typeof MODULE_KEYS)[number];

export const ALL_MODULES: ModuleKey[] = [...MODULE_KEYS];

export const FRONT_MODULES: ModuleKey[] = ['perkalian'];
export const BUMP_MODULES: ModuleKey[] = ['hitung_bersusun'];
export const UPSELL_MODULES: ModuleKey[] = [
  'hitung_bersusun',
  'cambridge',
  'english',
  'merdeka',
  'flashcard',
  'bonus',
];

export const MODULE_LABELS: Record<ModuleKey, string> = {
  perkalian: 'Perkalian 30 Hari + Duel Ibu vs Anak',
  hitung_bersusun: 'Hitung Bersusun',
  cambridge: 'Cambridge Primary Math',
  english: 'English Kids',
  merdeka: 'Kurikulum Merdeka',
  flashcard: 'Listening Flashcard',
  bonus: 'Bonus Orang Tua, Rapor & Sertifikat',
};

export function isModuleKey(value: string): value is ModuleKey {
  return (MODULE_KEYS as readonly string[]).includes(value);
}

export function hasModule(unlocked: readonly string[], key: ModuleKey): boolean {
  return unlocked.includes(key);
}

export function hasAllModules(unlocked: readonly string[]): boolean {
  return ALL_MODULES.every((key) => unlocked.includes(key));
}
