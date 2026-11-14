/**
 * Botanical discoveries: Anthuriums unlocked by real academic milestones. Pure.
 *
 * No currency and no shop. A discovery unlocks once its milestone is reached and is then saved,
 * so it can never be taken away again (even if a count later changes). Plants never regress.
 */

export interface LearningCounts {
  topicsCovered: number; // coverage independently_tested or completed
  topicsTested: number; // coverage independently_tested or beyond
  topicsSecure: number; // mastery band "secure"
  independentCorrect: number; // correct answers with no hints
  mistakesResolved: number;
  reviewsDone: number; // spaced reviews of topics or mistakes
  practiceExams: number;
}

export interface Discovery {
  slug: string;
  scientificName: string;
  milestone: string;
  /** progress toward the milestone: [current, goal] */
  progress: (c: LearningCounts) => [number, number];
}

/** The eight Anthuriums Nadia asked for. The first three are available from the start. */
export const DISCOVERIES: Discovery[] = [
  { slug: "anthurium-crystallinum", scientificName: "Anthurium crystallinum", milestone: "Available from the start", progress: () => [1, 1] },
  { slug: "anthurium-clarinervium", scientificName: "Anthurium clarinervium", milestone: "Available from the start", progress: () => [1, 1] },
  { slug: "anthurium-warocqueanum", scientificName: "Anthurium warocqueanum", milestone: "Available from the start", progress: () => [1, 1] },
  { slug: "anthurium-forgetii", scientificName: "Anthurium forgetii", milestone: "Solve 10 problems on your own (no hints)", progress: (c) => [c.independentCorrect, 10] },
  { slug: "anthurium-veitchii", scientificName: "Anthurium veitchii", milestone: "Correct a mistake with a new, independent answer", progress: (c) => [c.mistakesResolved, 1] },
  { slug: "anthurium-magnificum", scientificName: "Anthurium magnificum", milestone: "Get 3 topics to “Independently tested”", progress: (c) => [c.topicsTested, 3] },
  { slug: "anthurium-luxurians", scientificName: "Anthurium luxurians", milestone: "Reach Secure mastery on a topic", progress: (c) => [c.topicsSecure, 1] },
  { slug: "anthurium-papillilaminum", scientificName: "Anthurium papillilaminum", milestone: "Cover 15 topics across your courses", progress: (c) => [c.topicsCovered, 15] },
];

export function isReached(d: Discovery, c: LearningCounts) {
  const [n, goal] = d.progress(c);
  return n >= goal;
}

export const discoveryKey = (slug: string) => `discovery:${slug}`;
