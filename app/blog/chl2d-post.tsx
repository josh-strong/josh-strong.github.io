import { Latex } from "../latex";
import { CoherenceExplorer } from "./chl2d-interactive";

export function CHL2DPost() {
  return (
    <div className="blog-post-body chl2d-post">
      <aside className="chl2d-companion-note">
        <p>
          <strong>NeurIPS 2026 (Paris).</strong>{" "}
          This note is a plain-language
          walkthrough of the paper. For the full interactive project
          page&mdash;including the Bayes optimality and TBP transition-kernel
          explorers, complete benchmark tables, ablations, and BibTeX&mdash;visit{" "}
          <a href="https://josh-strong.github.io/coherent-l2d-site/">
            the NeurIPS 2026 project page <span aria-hidden="true">↗</span>
          </a>{" "}
          (see also the{" "}
          <a href="https://neurips.cc/virtual/2026/loc/paris/poster/149553">
            NeurIPS virtual page
          </a>{" "}
          and{" "}
          <a href="https://neurips.cc/media/PosterPDFs/NeurIPS%202026/149553.png?t=1796939547.5118167">
            poster PNG
          </a>
          ).
        </p>
      </aside>

      <section>
        <h2>The handover is part of the prediction</h2>
        <p>
          A chest X-ray can contain several related findings at once. A model may
          predict a broad category such as <em>lung opacity</em>, more specific
          children such as <em>consolidation</em> or <em>oedema</em>, and decide
          independently for each finding whether to answer or defer to a
          radiologist.
        </p>
        <p>
          That last step sounds like ordinary multi-label learning to defer, but
          the labels form a taxonomy. If consolidation is present, then lung
          opacity&mdash;and, above it, abnormality&mdash;must also be present. A
          set of individually sensible actions can therefore describe an
          impossible or confusing handover when combined.
        </p>
        <aside className="method-note">
          <strong>The central question:</strong> can the AI allocate individual
          findings between itself and a reader while keeping the complete set of
          predictions and deferrals logically coherent?
        </aside>

        <figure className="experiment-figure chl2d-poster-photo">
          <a
            href="https://neurips.cc/media/PosterPDFs/NeurIPS%202026/149553.png?t=1796939547.5118167"
            aria-label="Open the full-resolution NeurIPS 2026 poster"
          >
            <img
              src="/neurips-2026-poster.jpg"
              alt="Joshua Strong presenting the Coherent Hierarchical Multi-Label Learning to Defer for Medical Imaging poster (#169) at NeurIPS 2026 in Paris."
              width="1600"
              height="910"
            />
          </a>
          <figcaption>
            Presenting the paper at NeurIPS 2026 in Paris (Poster #169). Click to
            open the full-resolution poster.
          </figcaption>
        </figure>
      </section>

      <section>
        <h2>Three ways independent deferral can break</h2>
        <p>
          Suppose a parent and child can each be marked absent (
          <Latex>{"0"}</Latex>), present (<Latex>{"1"}</Latex>), or deferred (
          <Latex>{"\\perp"}</Latex>). Treating those two nodes independently
          creates three distinct failure modes:
        </p>

        <ul className="chl2d-failure-list">
          <li>
            <span className="chl2d-pattern">
              <Latex>{"a_p = 0 \\;\\wedge\\; a_c = 1"}</Latex>
            </span>
            <span className="chl2d-sem-pill sem-tax">
              Taxonomic contradiction
            </span>
            <span className="chl2d-failure-desc">
              The model rules out a parent finding while asserting one of its
              subtypes as present.
            </span>
          </li>
          <li>
            <span className="chl2d-pattern">
              <Latex>{"a_p = \\perp \\;\\wedge\\; a_c = 1"}</Latex>
            </span>
            <span className="chl2d-sem-pill sem-del">Delegation violation</span>
            <span className="chl2d-failure-desc">
              The parent is handed to the reader, yet asserting a positive child
              already commits the parent to present.
            </span>
          </li>
          <li>
            <span className="chl2d-pattern">
              <Latex>{"a_p = 0 \\;\\wedge\\; a_c = \\perp"}</Latex>
            </span>
            <span className="chl2d-sem-pill sem-ded">Deductive defect</span>
            <span className="chl2d-failure-desc">
              The model defers a child whose absence is already forced by its
              own negative parent prediction.
            </span>
          </li>
        </ul>

        <CoherenceExplorer />

        <p>
          These are not just quirks of imperfect training. In the paper we show
          that even an oracle, Bayes-calibrated node-wise model can produce
          delegation violations and deductive defects because independent
          node-wise scoring never reasons about the handover as a whole.
        </p>
      </section>

      <section>
        <h2>Defining a coherent action</h2>
        <p>
          We formalise a <em>Selective-Exclusion</em> handoff contract. Let{" "}
          <Latex>{"\\mathcal{A}=\\{0,1,\\perp\\}"}</Latex> be the actions at each
          node. The parent action determines which child actions are admissible:
        </p>
        <Latex display>
          {"\\Gamma(0)=\\{0\\},\\qquad " +
            "\\Gamma(1)=\\mathcal{A},\\qquad " +
            "\\Gamma(\\perp)=\\{0,\\perp\\}."}
        </Latex>
        <p>
          An absent parent forces absent children; a present parent leaves all
          options open (including all listed children absent under an open-world
          taxonomy); and a deferred parent still allows ruling out specific
          subtypes, while forbidding any positive child assertion that would
          settle the delegated parent indirectly. The coherent action set is
          therefore
        </p>
        <Latex display>
          {"\\mathcal{C}=\\left\\{\\mathbf a\\in\\mathcal A^{|\\mathcal V|}:" +
            "\\;a_c\\in\\Gamma(a_p)\\;\\text{for every edge }p\\to c\\right\\}."}
        </Latex>
        <p>
          This turns coherence into an explicit contract rather than an informal
          hope that neighbouring predictions will agree.
        </p>
      </section>

      <section>
        <h2>Two ways to enforce the contract</h2>
        <p>
          Both methods begin with the same per-node primitives estimating local
          scores for absent, present, and defer. They differ in where the
          hierarchy enters the system.
        </p>
        <div
          className="method-comparison"
          role="table"
          aria-label="Comparison of coherent hierarchical learning-to-defer methods"
        >
          <div
            className="method-comparison-row method-comparison-head"
            role="row"
          >
            <span role="columnheader">Method</span>
            <span role="columnheader">Exact Projection</span>
            <span role="columnheader">TBP + RPO</span>
          </div>
          <div className="method-comparison-row" role="row">
            <strong role="rowheader">Idea</strong>
            <span role="cell">Repair local outputs via tree DP</span>
            <span role="cell">Learn end-to-end through the hierarchy</span>
          </div>
          <div className="method-comparison-row" role="row">
            <strong role="rowheader">Coherence enters</strong>
            <span role="cell">At inference only (no retraining)</span>
            <span role="cell">Forward pass and Stage II training</span>
          </div>
          <div className="method-comparison-row" role="row">
            <strong role="rowheader">Guarantee</strong>
            <span role="cell">Exactly coherent (= 0 defects)</span>
            <span role="cell">Near-coherent fast decode; exact with MAP</span>
          </div>
          <div className="method-comparison-row" role="row">
            <strong role="rowheader">VinDr-CXR decode</strong>
            <span role="cell">241.7 ms / study</span>
            <span role="cell">0.225 ms / study (1074&times; faster)</span>
          </div>
        </div>

        <h3>1. Exact coherent projection</h3>
        <p>
          Projection selects the highest-scoring joint action from{" "}
          <Latex>{"\\mathcal C"}</Latex>. Brute-force enumeration over{" "}
          <Latex>{"3^{|\\mathcal V|}"}</Latex> action vectors is intractable even
          for moderate taxonomies, but on a tree dynamic programming solves the
          exact MAP problem in{" "}
          <Latex>{"\\mathcal O(|\\mathcal V||\\mathcal A|^2)"}</Latex> time. It
          works as a drop-in safety layer on top of any trained binary-relevance
          L2D model with zero retraining.
        </p>

        <h3>
          2. Taxonomic Belief Propagation with Recursive Policy Optimisation
        </h3>
        <p>
          Projection repairs decisions only after training. Taxonomic Belief
          Propagation (TBP) instead propagates action probabilities top-down
          through a transition kernel whose structural zeros assign zero
          probability to forbidden transitions, renormalising the deferred-parent
          row onto <Latex>{"\\{0, \\perp\\}"}</Latex> via the unique reverse-KL
          projection. Recursive Policy Optimisation (RPO) then fine-tunes
          end-to-end through that recursion so losses at descendants update
          ancestor primitives. You can step through the transition matrix live on
          the{" "}
          <a href="https://josh-strong.github.io/coherent-l2d-site/#methods">
            project page&rsquo;s TBP explorer
          </a>
          .
        </p>
      </section>

      <section>
        <h2>What happens empirically</h2>
        <p>
          Across four medical-imaging benchmarks&mdash;two real-reader chest
          X-ray cohorts (<strong>VinDr-CXR</strong> and <strong>CheXpert</strong>
          ) and two controlled-expert taxonomies (<strong>PadChest</strong> with
          61 nodes and colorectal histopathology <strong>ADPv2</strong> with 25
          nodes)&mdash;independent binary-relevance L2D exhibits systematic
          incoherence, dominated by deductive defects and delegation violations
          rather than direct parent-absent/child-present contradictions.
        </p>
        <p>
          Continuing flat training does not fix the problem (on VinDr-CXR,
          any-incoherence AUC rises from <code>.107</code> to <code>.138</code>).
          Exact projection removes incoherence identically (<code>= 0</code>),
          while TBP+RPO collapses it to near zero (<code>.004</code> on
          VinDr-CXR, <code>≈ 0</code> on CheXpert and PadChest,{" "}
          <code>.009</code> on ADPv2) while matching or improving system utility
          (e.g., PadChest balanced accuracy AUC improves from <code>.679</code>{" "}
          to <code>.721</code>).
        </p>
        <figure className="experiment-figure chl2d-result-figure">
          <a
            href="/chl2d-system-f1.png"
            aria-label="Open the system F1 result at full resolution"
          >
            <img
              src="/chl2d-system-f1.png"
              alt="System label F1 against deferral fraction on VinDr-CXR. Recursive Policy Optimisation and coherent projection retain strong utility across deferral budgets."
              width="3535"
              height="2406"
            />
          </a>
          <figcaption>
            System F1 as the fraction of delegated finding decisions increases on
            VinDr-CXR (radiologist R9, 5 seeds). TBP + RPO is labelled BR-RPO in
            the figure.
          </figcaption>
        </figure>
        <figure className="experiment-figure chl2d-result-figure">
          <a
            href="/chl2d-incoherence-rate.png"
            aria-label="Open the incoherence result at full resolution"
          >
            <img
              src="/chl2d-incoherence-rate.png"
              alt="Any incoherence rate against deferral fraction on VinDr-CXR. Independent binary relevance methods are incoherent, exact projection remains at zero, and Recursive Policy Optimisation stays close to zero."
              width="3540"
              height="2406"
            />
          </a>
          <figcaption>
            Any-incoherence rate over the same sweep. Exact projection remains at
            zero by construction; TBP + RPO stays near zero while independent
            baselines peak at intermediate deferral budgets.
          </figcaption>
        </figure>
        <p>
          The complete four-benchmark results table, multi-expert CheXpert
          routing results, ablations, and interactive taxonomy viewer are
          available on the{" "}
          <a href="https://josh-strong.github.io/coherent-l2d-site/#results">
            full NeurIPS 2026 project page
          </a>
          .
        </p>
      </section>

      <section>
        <h2>What I take from the paper</h2>
        <p>
          The main lesson is not limited to chest X-rays. A deferral system is
          defining a boundary of responsibility. Whenever decisions have
          structure&mdash;taxonomies, prerequisites, temporal dependencies, or
          shared constraints&mdash;that boundary should be represented
          explicitly.
        </p>
        <p>
          Maximising the number of correct AI predictions is only part of the
          objective. A clinically useful handover must also be understandable:
          the reader should know what the model has decided, what remains open,
          and why their input is still needed. Coherence is one concrete step
          toward that more human-centred notion of utility.
        </p>
      </section>
    </div>
  );
}
