export const consumptionPresets = {
  KWH_150: 150,
  KWH_220: 220,
  KWH_300: 300,
  KWH_600: 600,
} as const;

export type ConsumptionPreset = keyof typeof consumptionPresets;
