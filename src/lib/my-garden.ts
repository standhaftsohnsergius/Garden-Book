"use client";

export interface MyGardenPlant {
  slug: string;
  variety?: string;
  count?: string;
  plantedYear?: string;
  note?: string;
  addedAt: string;
}

export interface MyGardenState {
  plants: Record<string, MyGardenPlant>;
  doneTasks: Record<string, boolean>; // key: `${regionSlug}:${month}:${slug}:${actKey}`
}

export const MY_GARDEN_KEY = "garden_book_my_garden_v1";

export function emptyMyGarden(): MyGardenState {
  return { plants: {}, doneTasks: {} };
}

export function loadMyGarden(): MyGardenState {
  if (typeof window === "undefined") return emptyMyGarden();
  try {
    const raw = window.localStorage.getItem(MY_GARDEN_KEY);
    if (!raw) return emptyMyGarden();
    const parsed = JSON.parse(raw);
    return {
      plants: parsed && typeof parsed.plants === "object" && parsed.plants ? parsed.plants : {},
      doneTasks:
        parsed && typeof parsed.doneTasks === "object" && parsed.doneTasks ? parsed.doneTasks : {},
    };
  } catch {
    return emptyMyGarden();
  }
}

export function saveMyGarden(state: MyGardenState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MY_GARDEN_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function toggleMyGardenCrop(state: MyGardenState, slug: string): MyGardenState {
  const nextPlants = { ...state.plants };
  if (nextPlants[slug]) {
    delete nextPlants[slug];
  } else {
    nextPlants[slug] = {
      slug,
      variety: "",
      count: "",
      plantedYear: "",
      note: "",
      addedAt: new Date().toISOString().slice(0, 10),
    };
  }
  return { ...state, plants: nextPlants };
}

export function updateMyGardenPlant(
  state: MyGardenState,
  slug: string,
  patch: Partial<MyGardenPlant>
): MyGardenState {
  const cur = state.plants[slug] || { slug, addedAt: new Date().toISOString().slice(0, 10) };
  return {
    ...state,
    plants: {
      ...state.plants,
      [slug]: { ...cur, ...patch, slug },
    },
  };
}

export function makeTaskKey(regionSlug: string, month: number, slug: string, actKey: string): string {
  return `${regionSlug}:${month}:${slug}:${actKey}`;
}

export function toggleMyGardenTask(state: MyGardenState, taskKey: string): MyGardenState {
  const nextDone = { ...state.doneTasks };
  if (nextDone[taskKey]) {
    delete nextDone[taskKey];
  } else {
    nextDone[taskKey] = true;
  }
  return { ...state, doneTasks: nextDone };
}

export function isTaskDone(state: MyGardenState, taskKey: string): boolean {
  return Boolean(state.doneTasks[taskKey]);
}
