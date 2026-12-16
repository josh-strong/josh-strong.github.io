import assert from "node:assert/strict";
import test from "node:test";
import {
  blendWeights,
  profiles,
  scenarios,
} from "../app/blog/guided-deferral-calibration.ts";

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} ≠ ${expected}`);
}

test("the 45% example in the post is a single negative label", () => {
  const example = profiles[0];
  const bin = example.bins[4];
  assert.equal(bin.count, 1);
  assert.equal(bin.positives, 0);
  close(bin.mean, 0.45);
  close(blendWeights(example, 0).bins[4].contribution, 0.45 / 540);
  close(blendWeights(example, 0.3).bins[4].contribution, 0.014083333333);
});

for (const [i, profile] of profiles.entries()) {
  const { samples } = scenarios[i];
  test(`${profile.label} has valid predictions, bin gaps and equal-count ACE`, () => {
    assert.equal(samples.length, [540, 1000, 540][i]);
    assert.equal(samples.filter((s) => s.outcome === 1).length, [27, 20, 270][i]);
    for (const s of samples) {
      assert.ok(s.probability >= 0 && s.probability <= 1);
      assert.ok(s.outcome === 0 || s.outcome === 1);
    }

    // Sum signed residuals within each bin before taking the absolute value.
    const residual = (group) =>
      Math.abs(group.reduce((sum, s) => sum + (s.probability - s.outcome), 0));
    let ece = 0;
    let ace = 0;
    const sorted = [...samples].sort((a, b) => a.probability - b.probability);
    const size = samples.length / 10;
    for (const [m, bin] of profile.bins.entries()) {
      const interval = samples.filter(({ probability: p }) =>
        (m === 0 || p > m / 10) && p <= (m + 1) / 10,
      );
      assert.ok(interval.length > 0);
      assert.equal(interval.length, bin.count);
      close(bin.gap, residual(interval) / interval.length);
      ece += residual(interval) / samples.length;
      ace += residual(sorted.slice(m * size, (m + 1) * size)) / samples.length;
    }
    close(profile.ece, ece);
    close(profile.ace, ace);
  });

  test(`${profile.label} keeps the same gaps across the full gamma slider`, () => {
    const uniformError = profile.bins.reduce((sum, bin) => sum + bin.gap / 10, 0);
    for (let step = 0; step <= 20; step++) {
      const gamma = step / 20;
      const { bins, error, firstShare, middleShare } = blendWeights(profile, gamma);
      close(bins.reduce((sum, bin) => sum + bin.weight, 0), 1);
      close(error, (1 - gamma) * profile.ece + gamma * uniformError);
      for (const [m, bin] of bins.entries()) {
        close(bin.gap, profile.bins[m].gap);
        close(bin.weight, (1 - gamma) * bin.count / profile.total + gamma / 10);
        close(bin.contribution, bin.weight * bin.gap);
      }
      close(firstShare, bins[0].contribution / error);
      close(middleShare, bins.slice(2, 8).reduce((sum, bin) => sum + bin.contribution, 0) / error);
    }
  });
}
