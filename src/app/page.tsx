import { getAllRegions, getCropsForRegion } from "@/lib/db";
import SadAtlasApp from "@/components/SadAtlasApp";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const regions = getAllRegions();
  const defaultSlug = regions[0]?.slug ?? "central";
  const crops = getCropsForRegion(defaultSlug);

  return <SadAtlasApp initialRegions={regions} initialCrops={crops} />;
}
