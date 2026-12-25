import type { CropPassport } from "../crop-standard";
import { buildDefaultPassport } from "../crop-standard";
import type { CropCategory } from "../types";
import { APPLE_PASSPORT, CHERRY_PASSPORT, PEAR_PASSPORT } from "./fruit-trees";
import {
  CURRANT_PASSPORT,
  GRAPE_PASSPORT,
  RASPBERRY_PASSPORT,
  STRAWBERRY_PASSPORT,
} from "./berries";
import {
  CUCUMBER_PASSPORT,
  HYDRANGEA_PASSPORT,
  ROSE_PASSPORT,
  TOMATO_PASSPORT,
} from "./vegetables-ornamentals";
import {
  DILL_PASSPORT,
  EGGPLANT_PASSPORT,
  GARLIC_PASSPORT,
  HERBS_GREENS_PASSPORT,
  LETTUCE_ARUGULA_PASSPORT,
  ONION_PASSPORT,
  PARSLEY_PASSPORT,
  PEPPER_HOT_PASSPORT,
  PEPPER_SWEET_PASSPORT,
} from "./vegetables-herbs";

export const SEED_CROP_PASSPORTS: Record<string, CropPassport> = {
  apple: APPLE_PASSPORT,
  cherry: CHERRY_PASSPORT,
  pear: PEAR_PASSPORT,
  raspberry: RASPBERRY_PASSPORT,
  currant: CURRANT_PASSPORT,
  strawberry: STRAWBERRY_PASSPORT,
  grape: GRAPE_PASSPORT,
  tomato: TOMATO_PASSPORT,
  cucumber: CUCUMBER_PASSPORT,
  rose: ROSE_PASSPORT,
  hydrangea: HYDRANGEA_PASSPORT,
  "pepper-sweet": PEPPER_SWEET_PASSPORT,
  "pepper-hot": PEPPER_HOT_PASSPORT,
  eggplant: EGGPLANT_PASSPORT,
  onion: ONION_PASSPORT,
  garlic: GARLIC_PASSPORT,
  parsley: PARSLEY_PASSPORT,
  dill: DILL_PASSPORT,
  "lettuce-arugula": LETTUCE_ARUGULA_PASSPORT,
  "herbs-greens": HERBS_GREENS_PASSPORT,
};

export function getSeedPassport(
  slug: string,
  category: CropCategory,
  name?: string
): CropPassport {
  return SEED_CROP_PASSPORTS[slug] ?? buildDefaultPassport(category, { name });
}
