import type { ReactNode } from "react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { SiGooglescholar } from "react-icons/si";
import { SiteHeader } from "./site-header";

const publications = [
  {
    year: "2026",
    title:
      "Coherent Hierarchical Multi-Label Learning to Defer for Medical Imaging",
    authors:
      "Joshua Strong, Emma Sun, Pramit Saha, Helen Higham, and J. Alison Noble",
    venue: "Advances in Neural Information Processing Systems (NeurIPS)",
    href: "https://arxiv.org/abs/2605.02734",
  },
  {
    year: "2026",
    title: "Learning to Defer: A Survey",
    authors:
      "Joshua Strong, Emma Sun, Harry Rogers, Helen Higham, and J. Alison Noble",
    venue: "Under review",
    href: "https://doi.org/10.5281/zenodo.17843044",
  },
  {
    year: "2026",
    title: "Human-AI Collaboration in Healthcare: A Scoping Review",
    authors:
      "Joshua Strong, Harry Rogers, Emma Sun, Anna Louise Todsen, Jody Ede, Cherry Lumley, Nick Yeung, Helen Higham, and J. Alison Noble",
    venue: "npj Digital Medicine",
    href: "https://www.nature.com/articles/s41746-026-02918-6",
  },
  {
    year: "2026",
    title: "Identity-Free Deferral for Unseen Experts",
    authors:
      "Joshua Strong, Pramit Saha, Yasin Ibrahim, Cheng Ouyang, and J. Alison Noble",
    venue: "International Conference on Learning Representations (ICLR)",
    href: "https://openreview.net/forum?id=4YG9ufFg58",
  },
  {
    year: "2025",
    title:
      "Trustworthy and Practical AI for Healthcare: A Guided Deferral System with Large Language Models",
    authors: "Joshua Strong, Qianhui Men, and J. Alison Noble",
    venue: "Proceedings of the AAAI Conference on Artificial Intelligence",
    href: "https://doi.org/10.1609/aaai.v39i27.35063",
  },
];

const publicationYears = [
  ...new Set(publications.map((publication) => publication.year)),
];

const researchAreas: { number: string; title: string; text: ReactNode }[] = [
  {
    number: "01",
    title: "Human-AI collaboration",
    text: "My DPhil research studies how people and AI systems can work together safely and effectively in healthcare, with responsibility allocated to the right decision-maker.",
  },
  {
    number: "02",
    title: "Learning to defer",
    text: "I develop machine learning systems that recognise when human expertise is needed, including guided deferral with language models and deferral to previously unseen experts.",
  },
  {
    number: "03",
    title: "Applied clinical data science",
    text: (
      <>
        My work is grounded in practical healthcare settings, spanning
        national-scale forecasting and machine learning deployment at NHS
        England and my affiliation with{" "}
        <a href="https://www.shaipe.co.uk/">SHAIPE</a> (Safer Healthcare AI
        through Psychology and Ergonomics)—whose website I also built. I enjoy
        collaborating with clinicians, human factors experts, and psychologists
        with the end goal of building practical AI that benefits everyone in the
        workflow, not just patients.
      </>
    ),
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader active="home" />

      <main className="site-main">
        <section id="about" className="about-section">
          <h1>About</h1>
          <div className="bio">
            <figure className="profile-photo">
              <img
                src="/joshua-strong.png"
                alt="Portrait of Joshua Strong"
                width="192"
                height="256"
              />
            </figure>
            <div className="bio-copy">
              <p>
                I am a DPhil student in Engineering Science at the University
                of Oxford, working on trustworthy artificial intelligence for
                healthcare. My research focuses on how people and AI systems can
                collaborate safely and effectively in clinical decision-making.
              </p>
              <p>
                I develop learning-to-defer systems that recognise when human
                expertise is needed, including guided deferral with language
                models and deferral to previously unseen experts.
              </p>
              <p>
                Before starting my DPhil, I worked as a data scientist across
                NHS England and an NHS trust. At NHS England, I contributed to
                a Bayesian hierarchical early warning system for national COVID
                metrics and worked on machine learning products from large-scale
                data preparation through production deployment.
              </p>
            </div>
          </div>
          <div className="profile-links" aria-label="External links">
            <a href="https://scholar.google.co.uk/citations?user=vFoP8mIAAAAJ&hl=en">
              <SiGooglescholar
                aria-hidden="true"
                data-icon="google-scholar"
                size={15}
              />
              <span>Google Scholar</span>
            </a>
            <a href="https://github.com/josh-strong">
              <FaGithub aria-hidden="true" data-icon="github" size={15} />
              <span>GitHub</span>
            </a>
            <a href="https://www.linkedin.com/in/josh-strong/">
              <FaLinkedinIn
                aria-hidden="true"
                data-icon="linkedin"
                size={15}
              />
              <span>LinkedIn</span>
            </a>
          </div>
        </section>

        <section id="research" className="content-section">
          <h2>Research</h2>
          <div className="research-list">
            {researchAreas.map((area) => (
              <article className="research-item" key={area.number}>
                <h3>{area.title}</h3>
                <p>{area.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="publications" className="content-section">
          <h2>Selected publications</h2>
          <div className="publication-timeline">
            {publicationYears.map((year) => (
              <div className="publication-year" key={year}>
                <time className="timeline-year" dateTime={year}>
                  {year}
                </time>
                <div className="year-publications">
                  {publications
                    .filter((publication) => publication.year === year)
                    .map((publication) => (
                      <article className="publication" key={publication.title}>
                        <div className="publication-meta">
                          <span className="venue">{publication.venue}</span>
                        </div>
                        <h3 className="publication-title">
                          <a href={publication.href}>{publication.title}</a>
                        </h3>
                        <p className="publication-authors">
                          <strong className="author-self">Joshua Strong</strong>
                          {publication.authors.slice("Joshua Strong".length)}
                        </p>
                      </article>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="mentoring" className="content-section mentoring-section">
          <h2>Tutoring &amp; mentoring</h2>
          <p>
            I offer tutoring and mentoring for undergraduate and master&apos;s
            students studying—or applying to—data science, AI, and
            healthcare-related programmes.
          </p>
          <p>
            Whether you are looking for academic support, guidance on projects
            or dissertations, or advice on applications, please{" "}
            <a href="https://www.linkedin.com/in/josh-strong/">
              reach out on LinkedIn
            </a>{" "}
            if you are interested.
          </p>
        </section>

        <section id="contact" className="content-section contact-section">
          <h2>Contact</h2>
          <p>
            Please feel free to get in touch via{" "}
            <a href="https://www.linkedin.com/in/josh-strong/">LinkedIn</a>.
          </p>
        </section>
      </main>

      <footer>
        <span>© {new Date().getFullYear()} Joshua Strong</span>
      </footer>
    </>
  );
}
