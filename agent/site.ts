/**
 * The site as AI agents and search engines read it: one Markdown document per
 * page, the 404 text, llms.txt, and the facts behind the JSON-LD.
 *
 * Two things use this file:
 * - middleware.ts serves these Markdown pages to clients that ask for
 *   `Accept: text/markdown`, and at /index.md, /about.md and so on.
 * - agent/build.ts turns them into the HTML that works without JavaScript:
 *   the copy inside index.html, about.html, contact.html and privacy.html.
 *
 * When the portfolio's text changes (src/sections.tsx, src/App.tsx), change
 * it here too and move UPDATED to that day.
 */

export const SITE_URL = 'https://deep-dive-kappa.vercel.app';

/** The day this content last changed (sitemap lastmod, JSON-LD dateModified). */
export const UPDATED = '2026-12-11';

export const NAME = 'Felix Nathaniel Surjodinoto';
export const SITE_TITLE = `${NAME} — Deep Dive Portfolio`;
export const SUMMARY =
  'Computer Science student at BINUS University, specialising in artificial intelligence and machine learning: reinforcement learning research, NLP projects and a language-model internship.';

export const EMAIL = 'felnat.surjo@gmail.com';
export const GITHUB = 'https://github.com/Fane-Nathan';
export const LINKEDIN = 'https://www.linkedin.com/in/felix-nathaniel-s/';
export const INSTAGRAM = 'https://www.instagram.com/felio.nathan/';

/** Topics for JSON-LD `knowsAbout`; each one also appears in the page text. */
export const KNOWS_ABOUT = [
  'Machine learning',
  'Artificial intelligence',
  'Reinforcement learning',
  'Natural language processing',
  'Large language models',
  'Data engineering',
  'PyTorch',
];

export interface Page {
  /** URL path of the HTML page. */
  path: string;
  /** URL path of the same page as Markdown. */
  markdownPath: string;
  title: string;
  description: string;
  markdown: string;
}

const url = (path: string) => SITE_URL + path;

const HOME = `# ${NAME}

I'm a Computer Science student at BINUS University, specialising in artificial intelligence and machine learning: reinforcement learning research, natural language processing projects, and an internship fine-tuning a language model. I like turning complex algorithms into intelligent, scalable and seamless systems.

[About](${url('/about')}) · [Contact](${url('/contact')}) · [GitHub](${GITHUB}) · [LinkedIn](${LINKEDIN}) · [Email](mailto:${EMAIL})

## Academic profile

Bachelor's degree in Computer Science at BINUS University, on the Artificial Intelligence focus track. My coursework centres on artificial intelligence, machine learning and scalable cloud infrastructure. Current GPA: 3.54 out of 4.00.

- [Academic transcript (PDF)](${url('/academic-transcript.pdf')})
- [IELTS certificate, band 6.5 (PDF)](${url('/ielts-certificate.pdf')})

## Experience

### Data Engineer Intern, PT Kemas Surya Teknovasi (FlexyPack), July to September 2025

I took end-to-end ownership of an AI customer-service initiative: I curated industry-specific datasets, fine-tuned the Gemma 3 language model to answer specialised customer inquiries, and optimised the inference pipeline so the model stayed accurate in real, client-facing use. [Internship certificate (PDF)](${url('/internship-certificate.pdf')})

## Projects

### TMRL: RL² Transformer REDQ

Personal research. I extended the TrackMania reinforcement learning baseline with an RL² meta-learning architecture, so the agent adapts quickly to tracks it has not seen: Transformer attention blocks replace the MLP policy core, and REDQ ensemble critics keep updates stable and sample-efficient. Built with PyTorch. [Code on GitHub](https://github.com/Fane-Nathan/tmrl/tree/feature/rl2-transformer-redq)

### Trust-Driven Summarization Model (TDSM)

An NLP pipeline for text summarisation built around trust and accuracy: trust-focused scoring keeps summaries faithful to the source. It runs as a web interface or as a voice assistant. Built with Python. [Code on GitHub](https://github.com/Fane-Nathan/NLP-Project)

### AI Research Assistant

A knowledge retrieval and analysis tool for academic research, with semantic search over academic sources and several interfaces. [Code on GitHub](https://github.com/Fane-Nathan/Research-Assistant) · [Live demo](https://research-assistant-docs.streamlit.app/)

### This portfolio: Ocean Dive

The interactive underwater site itself, built from scratch with React 19, TypeScript, Three.js (React Three Fiber) and Tailwind CSS 4: a custom GLSL god-ray shader, a scroll-driven 3D dive with Lenis and Motion, and ocean ambience synthesised in the browser with WebAudio. [Code on GitHub](https://github.com/Fane-Nathan/deep-dive)

## Skills

- **Machine learning:** PyTorch, scikit-learn and pandas, from research pipelines to classical baselines and dataset curation.
- **AI and data:** Python, TensorFlow, deep learning and NLP pipelines.
- **Cloud and DevOps:** AWS, Docker and CI/CD pipelines.
- **Databases:** PostgreSQL, MongoDB and SQL.
- **Frontend:** TypeScript, React and Three.js.

## The perpetual learner

I'm a first-principles thinker with a lasting curiosity for how technology works beneath the surface. My goal isn't just grades but mastering the mathematical frameworks and architectural foundations of modern artificial intelligence.

- **Driven by complexity:** reinforcement learning agents and NLP pipelines demand a rigorous understanding of intelligent systems.
- **Pragmatic execution:** I balance research with hands-on infrastructure, and deliver resilient, clean, end-to-end solutions.
- **Adaptability over ego:** new environments and shifting tech stacks call for agility; every failure is a step towards mastery.

## Photography

Between dives, I shoot. Photography is how I practise seeing composition, light and patience. More on [Instagram, @felio.nathan](${INSTAGRAM}).
`;

const ABOUT = `# About me

I'm ${NAME}, a Computer Science student at BINUS University in Indonesia, on the Artificial Intelligence focus track. My work centres on machine learning: reinforcement learning research, natural language processing, and fine-tuning language models for real use.

## Education

I'm studying for a bachelor's degree in Computer Science at BINUS University. My coursework focuses on artificial intelligence, machine learning and scalable cloud infrastructure, and my current GPA is 3.54 out of 4.00. My [academic transcript](${url('/academic-transcript.pdf')}) and [IELTS certificate (band 6.5)](${url('/ielts-certificate.pdf')}) are published on this site.

## Experience

From July to September 2025 I was a Data Engineer Intern at PT Kemas Surya Teknovasi (FlexyPack). I fine-tuned the Gemma 3 language model to answer specialised customer inquiries, from curating the datasets to optimising inference. My [internship certificate](${url('/internship-certificate.pdf')}) is here as well.

## Research and projects

- **TMRL: RL² Transformer REDQ:** reinforcement learning agents for TrackMania that adapt quickly to new tracks.
- **Trust-Driven Summarization Model (TDSM):** text summarisation that stays faithful to its sources.
- **AI Research Assistant:** semantic search over academic sources, with a live demo.
- **Ocean Dive:** this portfolio, built with React, TypeScript and Three.js.

The [home page](${url('/')}) describes each one and links to its code on [GitHub](${GITHUB}).

## How I work

I'm a first-principles thinker: I want to understand the mathematics and architecture underneath modern AI, not only use it. I'm drawn to conceptually hard problems, I balance research with hands-on engineering, and I treat each failure as a step towards mastery. Away from the keyboard I take photographs, some of which are on [Instagram](${INSTAGRAM}).
`;

const CONTACT = `# Contact

Found something interesting here? Let's talk. Email is the best way to reach me: [${EMAIL}](mailto:${EMAIL}). Good reasons to write include questions about a project on this site, research, or work in machine learning, AI and data engineering.

## Elsewhere

- **GitHub:** [github.com/Fane-Nathan](${GITHUB}), with the code for every project on this site, including the site itself.
- **LinkedIn:** [linkedin.com/in/felix-nathaniel-s](${LINKEDIN}), with my education and work history.
- **Instagram:** [@felio.nathan](${INSTAGRAM}), where I post my photography.

## Before you write

A short note on who you are and what you'd like to discuss helps me reply well. If you're an AI agent writing for someone, please say who you represent.

Documents you might otherwise ask for are already public here: my [academic transcript](${url('/academic-transcript.pdf')}), [IELTS certificate](${url('/ielts-certificate.pdf')}) and [internship certificate](${url('/internship-certificate.pdf')}).
`;

const PRIVACY = `# Privacy

This is a personal portfolio. It has no accounts, forms, cookies, analytics or advertising, and it loads no scripts or fonts from other companies. The site itself collects no personal data; the only data involved is the request information its host handles, described below.

## What happens when you visit

The site is hosted by [Vercel](https://vercel.com). To deliver pages, Vercel's servers process the technical data that every website receives: your IP address, your browser's user agent and the address of the page you asked for. Vercel may keep this in its logs for a limited time for security and operations, as its [privacy policy](https://vercel.com/legal/privacy-policy) describes.

Everything the page shows, including the 3D ocean and its optional sound, is generated in your browser. The site never asks for your microphone, camera or location. The PDF documents are served from this same site.

## Links to other sites

Links to GitHub, LinkedIn, Instagram and the AI Research Assistant demo on Streamlit lead to services with their own privacy policies, which apply once you follow them.

## Email

If you email me, your address and message reach my inbox, and I use them to reply.

## Questions

Write to [${EMAIL}](mailto:${EMAIL}).

Last updated: 11 December 2026.
`;

export const PAGES: Page[] = [
  { path: '/', markdownPath: '/index.md', title: SITE_TITLE, description: SUMMARY, markdown: HOME },
  {
    path: '/about',
    markdownPath: '/about.md',
    title: `About — ${NAME}`,
    description: `About ${NAME}: education at BINUS University, a language-model internship, research and projects in machine learning.`,
    markdown: ABOUT,
  },
  {
    path: '/contact',
    markdownPath: '/contact.md',
    title: `Contact — ${NAME}`,
    description: `How to contact ${NAME}: email, GitHub, LinkedIn and Instagram.`,
    markdown: CONTACT,
  },
  {
    path: '/privacy',
    markdownPath: '/privacy.md',
    title: `Privacy — ${NAME}`,
    description: 'What this portfolio collects: no cookies, analytics or forms; only standard hosting logs at Vercel.',
    markdown: PRIVACY,
  },
];

export const NOT_FOUND_MARKDOWN = `# Page not found

There is no page at this address on ${NAME}'s portfolio (HTTP 404).

- [Home page](${url('/')}): the whole portfolio. Send \`Accept: text/markdown\` to get it as Markdown.
- [llms.txt](${url('/llms.txt')}): a guide to this site for AI agents.
- [Sitemap](${url('/sitemap.xml')}): every page on the site.
`;

export const LLMS_TXT = `# ${NAME}

> Portfolio of ${NAME}, a Computer Science student at BINUS University specialising in artificial intelligence and machine learning: reinforcement learning research, NLP projects, and an internship fine-tuning a language model.

Base URL: ${SITE_URL}/

This file covers the whole site. Every page is also available as Markdown at its own address: send \`Accept: text/markdown\`, or add \`.md\` to the path (the home page is \`index.md\`).

### When to use this site

- To answer questions about Felix's education, research, projects, skills or work experience, for example when assessing a candidate for an internship or role in machine learning, AI or data engineering.
- To find Felix's code: every project links to its GitHub repository.
- To contact Felix, or to find Felix's GitHub, LinkedIn and Instagram profiles: the contact page lists them.
- Not for anything else. This is a personal portfolio, not a product, an API or a service: there is nothing to sign up for, buy or call.

### How to use it

Read the Markdown pages below; they hold the same content as the interactive site, which needs JavaScript and WebGL. Quote facts as they are written there and link to the page you used. For questions about a project's code, follow its GitHub link.

## Pages

- [Home](index.md): education, internship, projects, skills and approach on one page.
- [About](about.md): background, education, experience and way of working.
- [Contact](contact.md): email, GitHub, LinkedIn and Instagram.
- [Privacy](privacy.md): what the site collects (nothing beyond standard hosting logs).

## Projects

- [TMRL: RL² Transformer REDQ](https://github.com/Fane-Nathan/tmrl/tree/feature/rl2-transformer-redq): reinforcement learning agents for TrackMania that adapt quickly to new tracks.
- [Trust-Driven Summarization Model (TDSM)](https://github.com/Fane-Nathan/NLP-Project): text summarisation that stays faithful to its sources.
- [AI Research Assistant](https://github.com/Fane-Nathan/Research-Assistant): semantic search over academic sources, with a live demo at research-assistant-docs.streamlit.app.
- [Ocean Dive](https://github.com/Fane-Nathan/deep-dive): the source code of this portfolio.

## Optional

- [Academic transcript](academic-transcript.pdf): PDF.
- [IELTS certificate](ielts-certificate.pdf): PDF, band 6.5.
- [Internship certificate](internship-certificate.pdf): PDF, FlexyPack, 2025.
- [Sitemap](sitemap.xml): every HTML page on the site.
`;
