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
import {
  APRICOT_PASSPORT,
  CHERRY_PLUM_PASSPORT,
  DUKE_CHERRY_PASSPORT,
  MULBERRY_PASSPORT,
  PEACH_PASSPORT,
  PLUM_PASSPORT,
  SWEET_CHERRY_PASSPORT,
} from "./stone-fruits";
import {
  GOOSEBERRY_PASSPORT,
  HONEYSUCKLE_PASSPORT,
  RED_CURRANT_PASSPORT,
  SEA_BUCKTHORN_PASSPORT,
} from "./berry-bushes-extra";
import { EXTRA_CROPS_V13_PASSPORTS } from "./extra-crops-v13";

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
  "duke-cherry": DUKE_CHERRY_PASSPORT,
  "sweet-cherry": SWEET_CHERRY_PASSPORT,
  plum: PLUM_PASSPORT,
  "cherry-plum": CHERRY_PLUM_PASSPORT,
  apricot: APRICOT_PASSPORT,
  peach: PEACH_PASSPORT,
  mulberry: MULBERRY_PASSPORT,
  "red-currant": RED_CURRANT_PASSPORT,
  gooseberry: GOOSEBERRY_PASSPORT,
  honeysuckle: HONEYSUCKLE_PASSPORT,
  "sea-buckthorn": SEA_BUCKTHORN_PASSPORT,
  ...EXTRA_CROPS_V13_PASSPORTS,
};

export function getSeedPassport(
  slug: string,
  category: CropCategory,
  name?: string
): CropPassport {
  return SEED_CROP_PASSPORTS[slug] ?? buildDefaultPassport(category, { name });
}
