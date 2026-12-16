"use client";

import { useState } from "react";
import { blendWeights, profiles } from "./guided-deferral-calibration";

const GAMMA_PRESETS = [
  { label: "γ = 0 (ECE)", value: 0 },
  { label: "γ = 0.3 (paper)", value: 0.3 },
  { label: "γ = 0.5", value: 0.5 },
  { label: "γ = 1.0 (uniform)", value: 1 },
];

function percent(value: number, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`;
}

export function CalibrationExplorer() {
  const [scenario, setScenario] = useState(0);
  const [gamma, setGamma] = useState(0.3);
  const [selectedBin, setSelectedBin] = useState(4);

  const profile = profiles[scenario];
  const { bins, error, firstShare, middleShare } = blendWeights(profile, gamma);
  const active = bins[selectedBin];

  return (
    <figure
      className="chl2d-lab guided-cal-lab"
      aria-label="Interactive Imbalanced ECE calibration explorer"
    >
      <div className="chl2d-lab-controls">
        <div className="chl2d-ctrl-group" role="group" aria-label="Synthetic examples">
          <span className="chl2d-ctrl-label">Synthetic examples</span>
          {profiles.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={`chl2d-tab${scenario === index ? " is-active" : ""}`}
              aria-pressed={scenario === index}
              onClick={() => setScenario(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="guided-gamma-bar">
        <label htmlFor="guided-gamma-slider" className="guided-gamma-label">
          <span>
            Uniform share <strong>γ = {gamma.toFixed(2)}</strong>
          </span>
          <input
            id="guided-gamma-slider"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={gamma}
            aria-label="Uniform share of the weight, gamma"
            aria-valuetext={percent(gamma, 0)}
            onChange={(e) => setGamma(e.target.valueAsNumber)}
          />
        </label>
        <div className="chl2d-ctrl-group" role="group" aria-label="Gamma presets">
          {GAMMA_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              className={`chl2d-tab${gamma === preset.value ? " is-active" : ""}`}
              aria-pressed={gamma === preset.value}
              onClick={() => setGamma(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="guided-metrics-strip" aria-live="polite">
        <div className="guided-metric-cell">
          <span>Classic ECE (γ = 0)</span>
          <strong>{profile.ece.toFixed(3)}</strong>
          <em>Weighted by bin size</em>
        </div>
        <div className="guided-metric-cell">
          <span>ACE (equal counts)</span>
          <strong>{profile.ace.toFixed(3)}</strong>
          <em>{profile.groupSize} predictions per bin</em>
        </div>
        <div className="guided-metric-cell is-featured">
          <span>
            ECE<sub>Imb</sub> (γ = {gamma.toFixed(2)})
          </span>
          <strong>{error.toFixed(3)}</strong>
          <em>{percent(gamma, 0)} shared equally</em>
        </div>
      </div>

      <div className="guided-bin-chart" role="group" aria-label="Select a probability bin">
        <div className="guided-bin-legend">
          <span>
            <i className="swatch swatch-gap" aria-hidden="true" />
            Calibration gap
          </span>
          <span>
            <i className="swatch swatch-weight" aria-hidden="true" />
            Bin weight
          </span>
          <span>
            <i className="swatch swatch-defer" aria-hidden="true" />
            Middle bins (0.2–0.8)
          </span>
          <span>Both scales run from 0 to 100%</span>
        </div>

        <div className="guided-bins-grid">
          {bins.map((bin, index) => {
            const selected = index === selectedBin;
            const description = `Bin ${bin.range}, n = ${bin.count}, gap ${percent(bin.gap)}, weight ${percent(bin.weight)}, contribution ${bin.contribution.toFixed(4)}`;
            return (
              <button
                key={bin.range}
                type="button"
                className={`guided-bin-col${bin.middle ? " is-defer-zone" : ""}${selected ? " is-selected" : ""}`}
                onClick={() => setSelectedBin(index)}
                aria-pressed={selected}
                aria-label={description}
                title={description}
              >
                <span className="guided-bin-contrib">
                  {bin.contribution < 0.001
                    ? "<.001"
                    : bin.contribution.toFixed(3).slice(1)}
                </span>
                <span className="guided-bin-bars" aria-hidden="true">
                  <span
                    className="guided-bar-gap"
                    style={{ height: `${bin.gap * 100}%` }}
                  />
                  <span
                    className="guided-bar-weight"
                    style={{ height: `${bin.weight * 100}%` }}
                  />
                </span>
                <span className="guided-bin-axis">.{index}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="chl2d-verdict" aria-live="polite">
        <div className="guided-bin-detail">
          <strong>Bin {active.range}</strong>
          <span>n = {active.count}/{profile.total}</span>
          <span>Gap {percent(active.gap)}</span>
          <span>Weight {percent(active.weight)}</span>
          <span>
            Contribution <strong>{active.contribution.toFixed(4)}</strong>
          </span>
        </div>
        <p className="chl2d-verdict-desc">
          {active.count === 1
            ? `This bin contains one prediction of ${percent(active.mean, 0)}. Its label was ${active.positives ? "positive" : "negative"}.`
            : `The mean prediction was ${percent(active.mean)} and ${active.positives} of the ${active.count} labels were positive.`}{" "}
          At γ = {gamma.toFixed(2)},{" "}
          {gamma === 1
            ? "each bin gets 10% of the weight."
            : gamma === 0
              ? `this bin gets ${percent(active.frequency)} of the weight because it contains ${percent(active.frequency)} of the predictions.`
              : `each bin gets ${percent(gamma / bins.length)} of the weight up front. Larger bins get a larger share of the remaining ${percent(1 - gamma, 0)}.`}
        </p>
        <div className="chl2d-checks">
          <span>
            <strong>First bin’s share of error</strong> {percent(firstShare, 0)}
          </span>
          <span>
            <strong>Middle bins’ share of error</strong> {percent(middleShare, 0)}
          </span>
        </div>
      </div>

      <figcaption>
        The green numbers show how much each bin adds to the score. Select a
        bin to see the calculation. The shaded range is illustrative. Changing
        γ leaves the predictions and their deferral order unchanged.
      </figcaption>
    </figure>
  );
}
