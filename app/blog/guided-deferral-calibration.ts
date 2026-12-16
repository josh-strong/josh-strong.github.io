// Each row represents identical (probability, label) pairs. Tied probabilities
// have the same label, so their order cannot affect the equal-count bins.
type Group = [probability: number, count: number, label: 0 | 1];

function makeScenario(label: string, groups: Group[]) {
  const samples = groups.flatMap(([probability, count, outcome]) =>
    Array.from({ length: count }, () => ({ probability, outcome })),
  );
  samples.sort((a, b) => a.probability - b.probability);
  return { label, samples };
}

// Illustrations only. No patient records or model outputs from the study.
export const scenarios = [
  makeScenario("95% negative", [
    [0.003, 499, 0], [0.15, 6, 0], [0.25, 3, 0], [0.35, 2, 0],
    [0.45, 1, 0], [0.55, 1, 1], [0.65, 1, 1], [0.75, 1, 1],
    [0.84, 1, 0], [0.86, 2, 1], [0.96, 1, 0], [0.98, 22, 1],
  ]),
  makeScenario("98% negative", [
    [0.004, 965, 0], [0.15, 1, 0], [0.25, 1, 0], [0.35, 1, 0],
    [0.45, 1, 0], [0.55, 1, 0], [0.65, 1, 0], [0.75, 1, 1],
    [0.84, 7, 0], [0.86, 1, 1], [0.96, 2, 0], [0.98, 18, 1],
  ]),
  makeScenario("Balanced (50/50)", [
    [0.04, 105, 0], [0.06, 3, 1], [0.14, 44, 0], [0.16, 4, 1],
    [0.24, 34, 0], [0.26, 6, 1], [0.34, 29, 0], [0.36, 9, 1],
    [0.44, 23, 0], [0.46, 13, 1], [0.54, 13, 0], [0.56, 23, 1],
    [0.64, 9, 0], [0.66, 29, 1], [0.74, 6, 0], [0.76, 34, 1],
    [0.84, 4, 0], [0.86, 44, 1], [0.94, 3, 0], [0.96, 105, 1],
  ]),
];

type Samples = (typeof scenarios)[number]["samples"];

function summarise(samples: Samples) {
  const count = samples.length;
  const mean = samples.reduce((sum, s) => sum + s.probability, 0) / count;
  const positives = samples.reduce((sum, s) => sum + s.outcome, 0);
  return { count, mean, positives, gap: Math.abs(mean - positives / count) };
}

const binCount = 10;

// All three examples populate every interval and divide evenly into ten groups.
// Calculate both partitions once. The slider changes only the fixed-bin weights.
export const profiles = scenarios.map(({ label, samples }) => {
  const total = samples.length;
  const groupSize = total / binCount;
  const intervals: Samples[] = Array.from({ length: binCount }, () => []);
  for (const sample of samples) {
    const index = Math.max(0, Math.ceil(sample.probability * binCount) - 1);
    intervals[index].push(sample);
  }

  const bins = intervals.map((interval, index) => {
    const start = index / binCount;
    const end = (index + 1) / binCount;
    return {
      ...summarise(interval),
      range: `${start.toFixed(1)}–${end.toFixed(1)}`,
      middle: start >= 0.2 && end <= 0.8,
      frequency: interval.length / total,
    };
  });
  const ece = bins.reduce((sum, bin) => sum + bin.frequency * bin.gap, 0);
  const ace = bins.reduce((sum, _, i) => {
    const group = samples.slice(i * groupSize, (i + 1) * groupSize);
    return sum + summarise(group).gap / binCount;
  }, 0);

  return { label, total, bins, ece, ace, groupSize };
});

export function blendWeights(profile: (typeof profiles)[number], gamma: number) {
  const bins = profile.bins.map((bin) => {
    const weight = (1 - gamma) * bin.frequency + gamma / binCount;
    return { ...bin, weight, contribution: weight * bin.gap };
  });
  const error = bins.reduce((sum, bin) => sum + bin.contribution, 0);
  const middle = bins.reduce(
    (sum, bin) => sum + (bin.middle ? bin.contribution : 0),
    0,
  );
  return {
    bins,
    error,
    firstShare: error ? bins[0].contribution / error : 0,
    middleShare: error ? middle / error : 0,
  };
}
