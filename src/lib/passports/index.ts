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
  ROSE_PASSPORT,
  TOMATO_PASSPORT,
} from "./vegetables-ornamentals";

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
};

export function getSeedPassport(
  slug: string,
  category: CropCategory,
  name?: string
): CropPassport {
  return SEED_CROP_PASSPORTS[slug] ?? buildDefaultPassport(category, { name });
}
