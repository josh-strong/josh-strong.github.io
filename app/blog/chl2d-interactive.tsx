"use client";

import { useState } from "react";

type NodeKey = "parent" | "edema" | "infiltration" | "consolidation";
type ChildKey = "edema" | "infiltration" | "consolidation";
type ActionVal = "0" | "1" | "d";
type Contract = "se" | "ssh";
type StatusKind = "coh" | "tax" | "del" | "ded";

type ActionState = Record<NodeKey, ActionVal>;

const NODES: NodeKey[] = ["parent", "edema", "infiltration", "consolidation"];
const CHILDREN: ChildKey[] = ["edema", "infiltration", "consolidation"];
const NODE_NAMES: Record<NodeKey, string> = {
  parent: "Lung Opacity",
  edema: "Edema",
  infiltration: "Infiltration",
  consolidation: "Consolidation",
};
const ACTION_LABELS: Record<ActionVal, string> = {
  "0": "0 Absent",
  "1": "1 Present",
  d: "⊥ Defer",
};

// All 9 taxonomy-consistent binary label assignments Y_T on the 4-node subtree
const YT: number[][] = [[0, 0, 0, 0]];
for (let c1 = 0; c1 <= 1; c1 += 1) {
  for (let c2 = 0; c2 <= 1; c2 += 1) {
    for (let c3 = 0; c3 <= 1; c3 += 1) {
      YT.push([1, c1, c2, c3]);
    }
  }
}

const PRESETS: Record<string, { label: string; state: ActionState }> = {
  delegation: {
    label: "Delegation violation",
    state: { parent: "d", edema: "0", infiltration: "d", consolidation: "1" },
  },
  taxonomic: {
    label: "Taxonomic contradiction",
    state: { parent: "0", edema: "1", infiltration: "0", consolidation: "0" },
  },
  deductive: {
    label: "Deductive defect",
    state: { parent: "0", edema: "0", infiltration: "d", consolidation: "0" },
  },
  selective: {
    label: "SE coherent",
    state: { parent: "d", edema: "0", infiltration: "d", consolidation: "d" },
  },
  openworld: {
    label: "Open-world",
    state: { parent: "1", edema: "0", infiltration: "0", consolidation: "0" },
  },
};

function evaluateState(state: ActionState, contract: Contract) {
  const vec = NODES.map((k) => state[k]);
  const comp = YT.filter((y) =>
    vec.every((act, i) => act === "d" || Number(act) === y[i]),
  );
  const satisfiable = comp.length > 0;

  const edgeStatus: Record<ChildKey, StatusKind> = {
    edema: "coh",
    infiltration: "coh",
    consolidation: "coh",
  };
  const taxChildren: ChildKey[] = [];
  const delChildren: ChildKey[] = [];
  const dedChildren: ChildKey[] = [];

  for (const c of CHILDREN) {
    const ap = state.parent;
    const ac = state[c];
    if (ap === "0" && ac === "1") {
      edgeStatus[c] = "tax";
      taxChildren.push(c);
    } else if (
      (contract === "se" && ap === "d" && ac === "1") ||
      (contract === "ssh" && ap === "d" && ac !== "d")
    ) {
      edgeStatus[c] = "del";
      delChildren.push(c);
    } else if (ap === "0" && ac === "d") {
      edgeStatus[c] = "ded";
      dedChildren.push(c);
    }
  }

  const contractAdmissible = delChildren.length === 0;
  const entailedDeferred: { node: NodeKey; value: number }[] = [];

  if (satisfiable) {
    NODES.forEach((k, idx) => {
      if (state[k] === "d") {
        const vals = new Set(comp.map((y) => y[idx]));
        if (vals.size === 1) {
          entailedDeferred.push({ node: k, value: [...vals][0] });
        }
      }
    });
  }

  const deductivelyClosed = satisfiable && entailedDeferred.length === 0;

  let status: StatusKind = "coh";
  if (!satisfiable) status = "tax";
  else if (!contractAdmissible) status = "del";
  else if (!deductivelyClosed) status = "ded";

  return {
    compCount: comp.length,
    satisfiable,
    contractAdmissible,
    deductivelyClosed,
    entailedDeferred,
    edgeStatus,
    taxChildren,
    delChildren,
    dedChildren,
    status,
  };
}

function computeNearestCoherent(
  state: ActionState,
  contract: Contract,
): ActionState | null {
  const actions: ActionVal[] = ["0", "1", "d"];
  let best: ActionState | null = null;
  let bestCost = Infinity;

  for (const ap of actions) {
    for (const a1 of actions) {
      for (const a2 of actions) {
        for (const a3 of actions) {
          const cand: ActionState = {
            parent: ap,
            edema: a1,
            infiltration: a2,
            consolidation: a3,
          };
          if (evaluateState(cand, contract).status !== "coh") continue;
          let cost = cand.parent !== state.parent ? 1.15 : 0;
          for (const c of CHILDREN) {
            if (cand[c] !== state[c]) {
              cost += state[c] === "1" && cand[c] === "d" ? 0.95 : 1.0;
            }
          }
          if (cost < bestCost) {
            bestCost = cost;
            best = cand;
          }
        }
      }
    }
  }
  return best;
}

export function CoherenceExplorer() {
  const [state, setState] = useState<ActionState>(PRESETS.delegation.state);
  const [activePreset, setActivePreset] = useState<string | null>("delegation");
  const [contract, setContract] = useState<Contract>("se");
  const [repairNote, setRepairNote] = useState<string>("");

  const res = evaluateState(state, contract);
  const fmtList = (arr: ChildKey[]) => arr.map((c) => NODE_NAMES[c]).join(", ");

  const setNodeAction = (node: NodeKey, action: ActionVal) => {
    setState((prev) => ({ ...prev, [node]: action }));
    setActivePreset(null);
    setRepairNote("");
  };

  const applyPreset = (key: string) => {
    setState({ ...PRESETS[key].state });
    setActivePreset(key);
    setRepairNote("");
  };

  const handleRepair = () => {
    const repaired = computeNearestCoherent(state, contract);
    if (!repaired) return;
    const edits = NODES.filter((n) => repaired[n] !== state[n]).map(
      (n) => `${NODE_NAMES[n]}: ${ACTION_LABELS[state[n]]} → ${ACTION_LABELS[repaired[n]]}`,
    );
    setState(repaired);
    setActivePreset(null);
    setRepairNote(`Projected edit: ${edits.join(" · ")}`);
  };

  let statusLabel = "Coherent";
  let statusTitle =
    contract === "se"
      ? "Valid Selective-Exclusion handoff"
      : "Valid Strong-Subtree handoff";
  let statusDesc =
    "Autonomous predictions are taxonomically satisfiable, the handoff contract holds on every edge, and no deferred node is already entailed.";

  if (res.status === "coh") {
    if (state.parent === "1" && CHILDREN.every((c) => state[c] === "0")) {
      statusDesc =
        "Coherent under the open-world assumption: Lung Opacity may be present due to an unmodelled subtype even when all listed children are absent.";
    } else if (state.parent === "d" && CHILDREN.some((c) => state[c] === "0")) {
      statusDesc =
        "The model delegates Lung Opacity while selectively excluding absent subtypes, without making any positive child claim that commits the parent.";
    }
  } else if (res.status === "tax") {
    statusLabel = "Taxonomic contradiction";
    statusTitle = "Impossible parent–child prediction";
    statusDesc = `Lung Opacity is marked absent (0) while ${fmtList(res.taxChildren)} is marked present (1). No label-consistent assignment satisfies both.`;
  } else if (res.status === "del") {
    statusLabel = "Delegation violation";
    statusTitle =
      contract === "se"
        ? "Positive child commits a deferred parent"
        : "Non-deferred child under Strong Subtree Handoff";
    statusDesc =
      contract === "se"
        ? `Lung Opacity is deferred (⊥) to the reader, yet ${fmtList(res.delChildren)} is asserted present (1)—which already implies Lung Opacity = 1.`
        : `Under Strong Subtree Handoff, deferring Lung Opacity requires every child to be deferred, disallowing autonomous actions on ${fmtList(res.delChildren)}.`;
  } else {
    statusLabel = "Deductive defect";
    statusTitle = "Redundant deferral of an entailed node";
    statusDesc = `Predicting Lung Opacity absent (0) already forces ${fmtList(res.dedChildren)} to be absent in every consistent completion.`;
  }

  return (
    <figure className="chl2d-lab" aria-label="Interactive deferral coherence explorer">
      <div className="chl2d-lab-controls">
        <div className="chl2d-ctrl-group">
          <span className="chl2d-ctrl-label">Preset:</span>
          {Object.entries(PRESETS).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className={`chl2d-tab${activePreset === key ? " is-active" : ""}`}
              onClick={() => applyPreset(key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="chl2d-ctrl-group">
          <span className="chl2d-ctrl-label">Contract:</span>
          <button
            type="button"
            className={`chl2d-tab${contract === "se" ? " is-active" : ""}`}
            onClick={() => {
              setContract("se");
              setRepairNote("");
            }}
          >
            Selective-Exclusion
          </button>
          <button
            type="button"
            className={`chl2d-tab${contract === "ssh" ? " is-active" : ""}`}
            onClick={() => {
              setContract("ssh");
              setRepairNote("");
            }}
          >
            Strong Subtree
          </button>
        </div>
      </div>

      <div className="chl2d-tree-stage">
        <div className="chl2d-parent-row">
          <div className="chl2d-node" data-state={state.parent}>
            <div className="chl2d-node-head">
              <strong>Lung Opacity</strong>
              <span>parent</span>
            </div>
            <div className="chl2d-action-switch" role="group" aria-label="Lung Opacity action">
              {(["0", "1", "d"] as ActionVal[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  data-action={a}
                  className={state.parent === a ? "is-selected" : ""}
                  onClick={() => setNodeAction("parent", a)}
                >
                  {ACTION_LABELS[a]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <svg
          className="chl2d-connectors"
          viewBox="0 0 600 44"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className={`chl2d-edge edge-${res.edgeStatus.edema}`}
            d="M300 0 V21 H95 V44"
          />
          <path
            className={`chl2d-edge edge-${res.edgeStatus.infiltration}`}
            d="M300 0 V44"
          />
          <path
            className={`chl2d-edge edge-${res.edgeStatus.consolidation}`}
            d="M300 0 V21 H505 V44"
          />
        </svg>

        <div className="chl2d-children-row">
          {CHILDREN.map((c, idx) => (
            <div
              key={c}
              className={`chl2d-node${res.edgeStatus[c] !== "coh" ? ` is-violating-${res.edgeStatus[c]}` : ""}`}
              data-state={state[c]}
            >
              <div className="chl2d-node-head">
                <strong>{NODE_NAMES[c]}</strong>
                <span>child {idx + 1}</span>
              </div>
              <div
                className="chl2d-action-switch"
                role="group"
                aria-label={`${NODE_NAMES[c]} action`}
              >
                {(["0", "1", "d"] as ActionVal[]).map((a) => (
                  <button
                    key={a}
                    type="button"
                    data-action={a}
                    className={state[c] === a ? "is-selected" : ""}
                    onClick={() => setNodeAction(c, a)}
                  >
                    {a === "d" ? "⊥" : a}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="chl2d-verdict" aria-live="polite">
        <div className="chl2d-verdict-top">
          <div className="chl2d-verdict-heading">
            <span className={`chl2d-sem-pill sem-${res.status}`}>{statusLabel}</span>
            <strong>{statusTitle}</strong>
          </div>
          <button
            type="button"
            className="chl2d-repair-btn"
            disabled={res.status === "coh"}
            onClick={handleRepair}
          >
            {res.status === "coh" ? "Already coherent" : "Repair via projection"}
          </button>
        </div>
        <p className="chl2d-verdict-desc">{statusDesc}</p>
        <div className="chl2d-checks">
          <span>
            <strong>Satisfiability:</strong>{" "}
            <em className={res.satisfiable ? "is-pass" : "is-fail"}>
              {res.satisfiable ? "pass" : "violated"}
            </em>{" "}
            (|Comp(a)| = {res.compCount}/9)
          </span>
          <span>
            <strong>Contract:</strong>{" "}
            <em className={res.contractAdmissible ? "is-pass" : "is-fail"}>
              {res.contractAdmissible ? "pass" : "violated"}
            </em>{" "}
            ({res.contractAdmissible ? contract.toUpperCase() : fmtList(res.delChildren)})
          </span>
          <span>
            <strong>Closure:</strong>{" "}
            <em className={res.deductivelyClosed ? "is-pass" : "is-fail"}>
              {!res.satisfiable ? "n/a" : res.deductivelyClosed ? "pass" : "violated"}
            </em>{" "}
            (
            {!res.satisfiable
              ? "empty Comp(a)"
              : res.deductivelyClosed
                ? "none entailed"
                : res.entailedDeferred
                    .map((e) => `${NODE_NAMES[e.node]} = ${e.value}`)
                    .join(", ")}
            )
          </span>
        </div>
        {repairNote && <p className="chl2d-repair-note">{repairNote}</p>}
      </div>

      <figcaption>
        Click any action on the <em>Lung Opacity</em> subtree to see how taxonomic satisfiability,
        the handoff contract, and deductive closure interact—and how exact coherent projection
        repairs an invalid handover.
      </figcaption>
    </figure>
  );
}
