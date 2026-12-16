import Image from "next/image";
import { Latex } from "../latex";
import { CalibrationExplorer } from "./guided-deferral-interactive";

export function GuidedDeferralPost() {
  return (
    <div className="blog-post-body chl2d-post guided-post">
      <aside className="chl2d-companion-note">
        <p>
          <strong>AAAI 2025.</strong> I wrote{" "}
          <a href="https://ojs.aaai.org/index.php/AAAI/article/view/35063">
            <em>
              Trustworthy and Practical AI for Healthcare: A Guided Deferral
              System with Large Language Models
            </em>&nbsp;<span aria-hidden="true">↗</span>
          </a>{" "}
          with Qianhui Men and J. Alison Noble.
        </p>
      </aside>

      <section>
        <h2>What counts as evidence against a finding?</h2>
        <p>
          In one of our experiments, we asked a language model whether a lumbar
          MRI report described foraminal stenosis at L5–S1. We also asked it
          for the strongest reason to think the finding was absent.
        </p>

        <aside className="guided-example-card" aria-label="Example model response">
          <div className="guided-example-head">
            <span>Model response (Figure 2)</span>
            <strong>Lumbar MRI · L5–S1</strong>
          </div>
          <dl className="guided-example-body">
            <div>
              <dt>Top reason against</dt>
              <dd>
                There is no mention of foraminal stenosis specifically at the
                L5-S1 level.
              </dd>
            </div>
            <div className="guided-example-prob">
              <dt>Probability of foraminal stenosis at L5–S1</dt>
              <dd><code>60%</code></dd>
            </div>
          </dl>
          <details>
            <summary>Read the rest of the response</summary>
            <dl className="guided-example-body">
              <div>
                <dt>Top reason for</dt>
                <dd>
                  The MRI report indicates that there is narrowing of the right
                  exit foramen at the L5-S1 level, which is causing compression of
                  the exiting right L5 nerve root. This suggests that there is
                  foraminal stenosis (FS) at this level.
                </dd>
              </div>
              <div>
                <dt>Conclusion</dt>
                <dd>
                  Based on the information provided, there is a possibility of
                  foraminal stenosis at the L5-S1 level due to the narrowing of
                  the right exit foramen and compression of the exiting right L5
                  nerve root. However, the report does not explicitly mention
                  foraminal stenosis at this level.
                </dd>
              </div>
            </dl>
          </details>
        </aside>

        <p>
          The model’s argument <em>for</em> the finding was that the report
          described narrowing of the right exit foramen at L5–S1. That’s
          exactly what we’d asked it to look for.
        </p>
        <p>
          The awkward bit is that we’d asked for a reason each way. Having
          found the narrowing, the model offered the radiologist’s choice of
          words as a reason to doubt it. Would you change your answer after
          reading that?
        </p>
      </section>

      <section>
        <h2>What the reader saw</h2>
        <p>
          When a model is unsure about a finding, it can leave that decision to
          a reader. We wanted to know whether passing on its reasons would help
          the reader decide. We called this <em>guided deferral</em>.
        </p>
        <p>
          We worked with 100 reports from the Oxford Secondary Care Lumbar MRI
          Cohort. For each report we asked about three types of stenosis at
          six spinal levels. That gave us 18 yes/no questions per report. The
          model could answer 17 of them and leave just one to a reader.
        </p>
        <p>
          We set aside 30% of the data for testing. Of the 540 predictions
          in the test set, we picked the 30 the system was least sure about.
          Twenty biomedical researchers, none specialising in spinal disorders,
          each answered those 30 questions in a random order.
        </p>
        <p>
          Each reader gave an answer before seeing the model’s response.
          If their answer matched the model’s, they moved straight on. If they
          disagreed, they saw its reasons for and against the finding and could
          revise their answer.
        </p>

        <figure className="experiment-figure chl2d-result-figure guided-pilot-figure">
          <a
            href="/paper-figures/guided-pilot-result.png"
            aria-label="Open the pilot study accuracy plot at full resolution"
          >
            <Image
              unoptimized
              src="/paper-figures/guided-pilot-result.png"
              alt="Box plots of the same 20 readers’ initial and final accuracy. The median rises from about 78% to 87%. The model scored 80%."
              width="520"
              height="320"
            />
          </a>
          <figcaption>
            Each reader’s accuracy over the 30 questions, before and after the
            opportunity to revise (Figure 4). The red line marks the model’s
            score of 24 out of 30. On average, readers finished above that mark.
          </figcaption>
        </figure>

        <div className="result-banner">
          <strong>20 / 20</strong>
          <span>
            participants improved on their own initial scores (paired one-sided
            Wilcoxon signed-rank test, <em>p</em> &lt; 0.01).
          </span>
        </div>
      </section>

      <section>
        <h2>Which 30 questions?</h2>
        <p>
          You might expect us to take the percentage at the end of each answer
          and pick the 30 closest to 50%. We had a second estimate available.
        </p>
        <p>
          As the model writes its answer, its final layer produces a vector for
          each token. We averaged those vectors and trained a small classifier
          to predict whether the finding was present. That gave us two
          probabilities for the same question.
        </p>

        <figure className="experiment-figure chl2d-result-figure">
          <a
            href="/paper-figures/guided-deferral-system.png"
            aria-label="Open the guided deferral diagram at full resolution"
          >
            <Image
              unoptimized
              src="/paper-figures/guided-deferral-system.png"
              alt="A language model reads an MRI report. Its written probability and a classifier’s estimate from the hidden states can be combined. The system sends uncertain findings to a reader with the model’s reasoning."
              width="965"
              height="400"
            />
          </a>
          <figcaption>
            Both estimates come from the same generated answer. We tested
            each separately and also tried their mean (Figure 1).
          </figcaption>
        </figure>

        <div className="prediction-sources">
          <article>
            <span>Written answer</span>
            <h3>Verbalised (<Latex>{"\\hat t"}</Latex>)</h3>
            <p>The probability in the text, such as the 60% above.</p>
          </article>
          <article>
            <span>Final layer</span>
            <h3>Hidden state (<Latex>{"\\hat\\epsilon"}</Latex>)</h3>
            <p>The probability estimated by the classifier.</p>
          </article>
          <article>
            <span>Average</span>
            <h3>Combined (<Latex>{"\\hat\\mu"}</Latex>)</h3>
            <p>
              We gave each estimate equal weight, so{" "}
              <Latex>{"\\hat\\mu = (\\hat t + \\hat\\epsilon)/2"}</Latex>.
            </p>
          </article>
        </div>

        <p>
          On the lumbar MRI test set, the fine-tuned 13B model’s written
          probabilities gave an F1 score of <code>0.88</code>. The hidden-state
          classifier scored <code>0.93</code>. Taking the mean of the two
          probabilities gave us <code>0.94</code>.
        </p>
        <p>
          To compare deferral strategies, we ranked predictions by how close
          each probability was to 0.5. We removed the closest prediction,
          measured accuracy on those remaining and repeated the process.
          The hidden-state classifier gave the largest area under this
          accuracy–rejection curve.
        </p>
        <aside className="method-note">
          <strong>In the pilot</strong> we used the mean to decide whether a
          finding was present and picked the 30 hidden-state probabilities
          closest to 0.5 for review. The 60% in the opening example tells you
          what the model wrote. You’d need the hidden-state score to know where
          that question ranked.
        </aside>
      </section>

      <section>
        <h2>A calibration error of 0.01</h2>
        <p>
          Suppose the model assigns a probability of 60% to a hundred findings.
          If it’s well calibrated, we’d expect about 60 of them to be present.
          To check calibration we grouped predictions into ten probability
          ranges, or bins, and compared the mean prediction in each bin with
          the proportion of positive labels.
        </p>
        <p>
          Around 95% of the labels in our lumbar MRI data were negative. The
          hidden-state classifier put most of its predictions between 0 and 0.1.
          Ordinary expected calibration error (ECE) weights each bin by its
          share of predictions, so that first bin accounted for nearly all the
          weight.
        </p>
        <p>
          Imagine that only one of the 540 predictions fell between 0.4 and 0.5.
          Suppose the model said 45% and the label was negative. The gap is
          45 percentage points, yet its contribution to the overall error is
          just <Latex>{"0.45/540 \\approx 0.0008"}</Latex>.
        </p>
        <p>
          We were particularly interested in predictions close to 0.5, as
          those were the ones we were asking people to check. We gave each of
          the ten bins 3% of the weight and divided the remaining 70% in
          proportion to the number of predictions in each bin. We called this{" "}
          <em>Imbalanced Expected Calibration Error</em>.
        </p>
        <Latex display>
          {"\\begin{aligned}\\mathrm{ECE}_{\\mathrm{Imb}} &= \\sum_{m=1}^{M}\\Gamma_m |\\bar h_m - \\bar y_m| \\\\[4pt] \\Gamma_m &= (1-\\gamma)\\frac{|B_m|}{n} + \\frac{\\gamma}{M}.\\end{aligned}"}
        </Latex>
        <p>
          Here <Latex>{"\\gamma"}</Latex> is the fraction of the weight shared
          equally across the bins. For the same hidden-state predictions on
          the lumbar MRI test set, the error went from <code>0.01</code> at{" "}
          <Latex>{"\\gamma=0"}</Latex> to <code>0.08</code> at{" "}
          <Latex>{"\\gamma=0.3"}</Latex>.
        </p>
        <p>
          Try setting <Latex>{"\\gamma"}</Latex> to zero in the example below,
          then back to 0.3. Watch how much the single 45% prediction contributes
          to the score. For comparison, adaptive calibration error (ACE) sorts
          the predictions into ten groups of equal size.
        </p>

        <CalibrationExplorer />

        <p>
          There’s a cost to giving that one observation more weight. It still
          tells us very little about what would happen across a hundred similar
          reports.
        </p>
      </section>

      <section>
        <h2>Running the model locally</h2>
        <p>
          We couldn’t send the lumbar MRI reports to an external API. We used
          two sizes of <strong>Tulu V2 DPO</strong>, a language model we could
          run locally. With 4-bit quantisation, the 70B model used about 32 GB
          of GPU memory. The 13B model used 6 GB, but its written probabilities
          gave an F1 score of just 0.61.
        </p>
        <p>
          We asked the larger model to write several answers to each training
          question. We discarded answers that disagreed with the annotations
          and checked the rest for language, length and logic. We used the
          remaining examples to fine-tune the smaller model with QLoRA.
        </p>
        <div
          className="method-comparison guided-results-table"
          role="table"
          aria-label="Lumbar MRI test F1 from written probabilities and GPU memory usage (Tables 1 and 2)"
        >
          <div className="method-comparison-row method-comparison-head" role="row">
            <span role="columnheader">Model</span>
            <span role="columnheader">Text F1</span>
            <span role="columnheader">GPU memory</span>
          </div>
          <div className="method-comparison-row" role="row">
            <strong role="rowheader">70B</strong>
            <span role="cell">0.83</span>
            <span role="cell">32.08 GB</span>
          </div>
          <div className="method-comparison-row" role="row">
            <strong role="rowheader">13B</strong>
            <span role="cell">0.61</span>
            <span role="cell">6.02 GB</span>
          </div>
          <div className="method-comparison-row is-highlight" role="row">
            <strong role="rowheader">13B, fine-tuned</strong>
            <span role="cell"><strong>0.88</strong></span>
            <span role="cell">6.02 GB</span>
          </div>
        </div>

        <figure className="experiment-figure chl2d-poster-photo guided-poster-photo">
          <a
            href="/aaai-2025-poster.jpg"
            aria-label="Open the full-resolution AAAI-25 poster photo"
          >
            <Image
              unoptimized
              src="/aaai-2025-poster.jpg"
              alt="Joshua Strong presenting the guided deferral poster at AAAI-25."
              width="997"
              height="1024"
            />
          </a>
          <figcaption>Presenting our work at AAAI-25.</figcaption>
        </figure>
      </section>

      <section className="post-conclusion">
        <h2>What did the explanation add?</h2>
        <p>
          Suppose you’ve just marked a finding as absent and a message appears
          saying the model disagrees. There are only two possible answers. You
          already know which one the model picked.
        </p>
        <p>
          The pilot leaves open how much the written reasons added. We also
          don’t know how much time a radiologist would have to check them
          during a shift. Our participants were researchers working through a
          fixed set of reports.
        </p>
        <p>
          I’d like to give one group the short message and another the full
          explanation, and let both groups revise their answers. I’d be
          particularly interested in the six questions the model got wrong.
          Which readers would be more likely to stick with a correct first
          answer?
        </p>
      </section>
    </div>
  );
}
