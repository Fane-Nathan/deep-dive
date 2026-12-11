import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Github, Linkedin, Mail, FileText, ExternalLink, ChevronDown, Instagram, ArrowUpRight } from 'lucide-react';

// Inline certificate viewer: a glowing scanline appears at the centre, then
// splits — one edge sweeps up, one sweeps down — while a clip-path reveals
// the document between them.
const REVEAL = { delay: 0.25, duration: 0.7, ease: [0.25, 1, 0.5, 1] as const };

function CertificateReveal({ open, src, title }: { open: boolean; src: string; title: string }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key={src}
          initial={{ height: 0 }}
          animate={{ height: 'auto' }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ height: { duration: 0.4, ease: [0.25, 1, 0.5, 1] }, opacity: { duration: 0.25 } }}
          className="overflow-hidden"
        >
          <div className="relative mt-6">
            {/* Top reveal edge */}
            <motion.div
              initial={{ top: '50%', scaleX: 0, opacity: 1 }}
              animate={{ top: '0%', scaleX: 1, opacity: 0 }}
              transition={{
                top: REVEAL,
                scaleX: { duration: 0.25, ease: 'easeOut' },
                opacity: { delay: 1.0, duration: 0.35 },
              }}
              className="absolute left-0 right-0 h-[2px] z-10 pointer-events-none bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_14px_rgba(34,211,238,0.9)]"
            />
            {/* Bottom reveal edge */}
            <motion.div
              initial={{ top: '50%', scaleX: 0, opacity: 1 }}
              animate={{ top: '100%', scaleX: 1, opacity: 0 }}
              transition={{
                top: REVEAL,
                scaleX: { duration: 0.25, ease: 'easeOut' },
                opacity: { delay: 1.0, duration: 0.35 },
              }}
              className="absolute left-0 right-0 h-[2px] z-10 pointer-events-none bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_14px_rgba(34,211,238,0.9)]"
            />

            <motion.div
              initial={{ clipPath: 'inset(50% 0% 50% 0%)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
              exit={{ clipPath: 'inset(50% 0% 50% 0%)' }}
              transition={{ clipPath: REVEAL }}
              className="overflow-hidden border border-white/15 bg-slate-950/70"
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800/80 bg-slate-950/80">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">{title}</span>
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-white transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Full size
                </a>
              </div>
              <iframe src={`${src}#toolbar=0&navpanes=0`} title={title} className="w-full h-[420px] sm:h-[520px] bg-white" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Editorial layer over the ocean: large serif headings, thin uppercase
// captions, hairline rules and quiet glass panels. The 3D scene behind stays.
// ---------------------------------------------------------------------------

const PANEL = 'bg-[#020513]/35 backdrop-blur-xl border border-white/10';
const CAPTION = 'text-[13px] uppercase tracking-[0.14em] text-slate-300/80';
const SECTION = 'w-[calc(100%-2rem)] md:w-11/12 max-w-6xl text-slate-100';

function Label({ children }: { children: React.ReactNode }) {
  return <p className={`${CAPTION} mb-5`}>{children}</p>;
}

function useJakartaClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
}

export function Hero() {
  const time = useJakartaClock();
  return (
    <div className="w-full px-4 md:px-[4vw] text-slate-50 min-h-[calc(100svh-8rem)] sm:min-h-[calc(100svh-11rem)] flex flex-col justify-between">
      <div className={`flex flex-wrap items-center justify-between gap-4 ${CAPTION}`}>
        <span>F. N. Surjodinoto</span>
        <nav className="hidden md:flex gap-8">
          <a href="#research" className="hover:text-white">Research</a>
          <a href="#experience" className="hover:text-white">Experience</a>
          <a href="#photographs" className="hover:text-white">Photographs</a>
          <a href="#dive-section" className="hover:text-white">Projects</a>
        </nav>
        <a href="mailto:felnat.surjo@gmail.com" className="hover:text-white">Open to ML internships</a>
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}
        className="font-serif font-normal leading-[0.82] tracking-[-0.02em] text-[clamp(4.5rem,15vw,15rem)] my-10 drop-shadow-[0_6px_30px_rgba(2,5,19,0.45)]"
      >
        Felix <br className="md:hidden" />Nathaniel
      </motion.h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        <p className={`${CAPTION} max-w-xs leading-relaxed`}>
          Machine learning, reinforcement learning and language models.<br />Computer science, BINUS University.
        </p>
        <div className="hidden md:flex justify-center gap-3">
          <a aria-label="GitHub" href="https://github.com/Fane-Nathan" target="_blank" rel="noopener noreferrer" className="p-3 rounded-full border border-white/20 hover:bg-white hover:text-slate-900 transition-colors"><Github className="w-5 h-5" /></a>
          <a aria-label="LinkedIn" href="https://www.linkedin.com/in/felix-nathaniel-s/" target="_blank" rel="noopener noreferrer" className="p-3 rounded-full border border-white/20 hover:bg-white hover:text-slate-900 transition-colors"><Linkedin className="w-5 h-5" /></a>
          <a aria-label="Email" href="mailto:felnat.surjo@gmail.com" className="p-3 rounded-full border border-white/20 hover:bg-white hover:text-slate-900 transition-colors"><Mail className="w-5 h-5" /></a>
        </div>
        <div className="md:text-right">
          <span className="block font-serif text-5xl md:text-6xl leading-none tabular-nums">{time}</span>
          <span className={CAPTION}>Jakarta, UTC+7</span>
        </div>
      </div>
    </div>
  );
}

export function Profile() {
  const facts = [
    ['3.54', 'GPA out of 4.00, AI track, graduating 2027'],
    ['ICoDiT 2026', 'Paper written as first author and presented'],
    ['FlexyPack', 'Data engineer intern, Jul to Sep 2025'],
    ['NSYSU', 'Exchange semester in Taiwan, Feb to Jun 2026'],
  ];
  return (
    <div className={`${SECTION} grid grid-cols-1 md:grid-cols-4 gap-8`}>
      <Label>Profile</Label>
      <div className="md:col-span-3">
        <p className="font-serif text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.12] text-balance">
          I'm a computer science student in Jakarta who builds learning systems that have to work outside the lab: reinforcement learning agents that cope with faulty sensors, and language models fine-tuned for a real business.
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 mt-12 border-t border-white/20">
          {facts.map(([b, t]) => (
            <div key={b} className="pt-5 pr-4 pb-2">
              <div className="font-serif text-3xl md:text-4xl leading-none mb-2">{b}</div>
              <div className="text-sm text-slate-300/80">{t}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Research() {
  const nums = [
    ['−15 to −17%', 'score drop under sensor noise without memory; the memory agent held steady'],
    ['~70%', 'of that loss recovered by mixing in old experience'],
    ['+689', 'return gained by the no-memory agent under delay; the memory agent did not adapt'],
    ['43 to 93%', 'of original skill lost after adapting to delay'],
  ];
  return (
    <div id="research" className={`${SECTION} ${PANEL} p-6 sm:p-10 md:p-14 grid grid-cols-1 lg:grid-cols-[5fr_4fr] gap-10 lg:gap-16`}>
      <div>
        <Label>Research</Label>
        <h2 className="font-serif text-4xl md:text-6xl leading-[1.02] mb-5 text-balance">History-conditioned SAC under sensor faults</h2>
        <p className="text-slate-300/80 text-sm md:text-base mb-6">A pilot study of adaptation and retention. F. N. Surjodinoto, K. Rafael, Delroy and S. Philip. 1st International Conference on Computing and Digital Technology, BINUS University, 19 November 2026.</p>
        <p className="text-slate-200 leading-relaxed mb-4">Does a short memory of what a controller has just sensed help it adapt when its sensors go wrong, and does it forget less afterwards? I trained 32 agents on two simulated robots, HalfCheetah and Ant, with and without memory, over 8 seeds, and tested them across 160 runs under sensor noise and a three-step delay.</p>
        <p className="text-slate-200 leading-relaxed">The answer was mixed, and the paper says so. Memory held up under noise but not under delay. Replaying old experience protected the original skill, at the cost of slower adaptation. Code and trained agents are public.</p>
      </div>
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-white/20">
          {nums.map(([b, t]) => (
            <div key={b} className="py-5 pr-4 border-b border-white/10">
              <div className="font-serif text-4xl md:text-5xl text-cyan-100 leading-none whitespace-nowrap">{b}</div>
              <div className="text-sm text-slate-300/80 mt-2">{t}</div>
            </div>
          ))}
        </div>
        <p className={`${CAPTION} mt-8 mb-4`}>Decision time against a 2 ms budget</p>
        {[['Average', 29, '0.58 ms'], ['Worst case', 78, '1.56 ms']].map(([l, w, v]) => (
          <div key={l as string} className="grid grid-cols-[6.5rem_1fr_4.5rem] gap-3 items-center text-sm mb-3">
            <span>{l}</span>
            <div className="h-2 bg-white/10"><motion.div initial={{ width: 0 }} whileInView={{ width: `${w}%` }} viewport={{ once: true }} transition={{ duration: 1.2 }} className="h-full bg-cyan-200" /></div>
            <span className="text-right tabular-nums">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const SKILLS = [
  { title: 'Reinforcement learning', desc: 'SAC, REDQ, memory-based RL', details: ['ICoDiT 2026 paper: 32 agents, 160 runs', 'TrackMania RL² Transformer and in-context learning work'] },
  { title: 'Language models', desc: 'Fine-tuning, LoRA and QLoRA', details: ['Fine-tuned Gemma 3 during my FlexyPack internship', '2026 sales-chat summary and tagging model'] },
  { title: 'Retrieval and NLP', desc: 'RAG, Indonesian NLP', details: ['Research Assistant: hybrid BM25 and vector search', 'TDSM: IndoBERT hoax filter and summariser'] },
  { title: 'Engineering', desc: 'Python, FastAPI, Redis, Docker', details: ['0.58 ms decisions inside a 2 ms real-time budget', 'Cache-augmented generation service with FastAPI and Redis'] },
];

function SkillCard({ title, desc, details }: (typeof SKILLS)[number]) {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(v => !v)} className="text-left w-full py-5 border-b border-white/15 group cursor-pointer">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-serif text-2xl md:text-3xl">{title}</h3>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-slate-400 group-hover:text-white"><ChevronDown className="w-4 h-4" /></motion.span>
      </div>
      <p className="text-sm text-slate-300/80 mt-1">{desc}</p>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mt-3 space-y-1.5">
            {details.map(d => <li key={d} className="text-sm text-slate-200">{d}</li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </button>
  );
}

const ACADEMIC_DOCS = {
  transcript: { src: '/academic-transcript.pdf', title: 'Academic transcript' },
  ielts: { src: '/ielts-certificate.pdf', title: 'IELTS certificate (6.5)' },
} as const;

export function Academics() {
  const [openDoc, setOpenDoc] = useState<keyof typeof ACADEMIC_DOCS | null>(null);
  const btn = (on: boolean) => `inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full border text-sm transition-colors cursor-pointer ${on ? 'bg-white text-slate-900 border-white' : 'border-white/30 hover:bg-white hover:text-slate-900'}`;
  return (
    <div className={`${SECTION} grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16`}>
      <div className={`${PANEL} p-6 sm:p-10`}>
        <Label>Education</Label>
        <h2 className="font-serif text-4xl md:text-5xl leading-[1.04] mb-5">BSc Computer Science, BINUS University</h2>
        <p className="text-slate-200 leading-relaxed mb-8">School of Computer Science, AI focus, 2023 to 2027. Exchange semester at National Sun Yat-sen University, Taiwan, in 2026. Machine Learning A, Scientific Computing A, Database Technology A, Computer Networks A, Artificial Intelligence A−, Software Engineering A−.</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setOpenDoc(openDoc === 'transcript' ? null : 'transcript')} className={btn(openDoc === 'transcript')}><FileText className="w-4 h-4" /> Transcript</button>
          <button onClick={() => setOpenDoc(openDoc === 'ielts' ? null : 'ielts')} className={btn(openDoc === 'ielts')}><FileText className="w-4 h-4" /> IELTS 6.5</button>
        </div>
        <CertificateReveal open={openDoc === 'transcript'} {...ACADEMIC_DOCS.transcript} />
        <CertificateReveal open={openDoc === 'ielts'} {...ACADEMIC_DOCS.ielts} />
      </div>
      <div>
        <Label>Skills, each tied to evidence</Label>
        <div className="border-t border-white/40">
          {SKILLS.map(skill => <SkillCard key={skill.title} {...skill} />)}
        </div>
      </div>
    </div>
  );
}

const PATH = [
  ['Nov 2026', 'Presented paper 193 at ICoDiT 2026, BINUS University'],
  ['Aug 2026', 'Research deck on in-context RL for real-time racing'],
  ['Jul 2026', 'Samsung Solve for Tomorrow 2026, stage 1 workshop, team Fortis'],
  ['Feb–Jun 2026', 'Exchange semester, National Sun Yat-sen University, Taiwan'],
  ['Dec 2025', 'COMPFEST 17 competition participant'],
  ['Jun 2025', 'IELTS Academic 6.5 (CEFR B2)'],
];

export function Experience() {
  const [showCert, setShowCert] = useState(false);
  return (
    <div id="experience" className={`${SECTION} grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16`}>
      <div className={`${PANEL} p-6 sm:p-10`}>
        <Label>Experience</Label>
        <h2 className="font-serif text-4xl md:text-5xl leading-[1.04] mb-2">Data engineer intern</h2>
        <p className="text-slate-300/80 mb-6">PT Kemas Surya Teknovasi (FlexyPack), Jul to Sep 2025</p>
        <p className="text-slate-200 leading-relaxed mb-8">I prepared company data and fine-tuned Gemma 3 for an internal language task, from dataset curation to evaluation. In 2026 I built a two-stage model for the same industry that summarises long sales chats and tags each one for Sales or Marketing.</p>
        <button onClick={() => setShowCert(v => !v)} className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full border border-white/30 hover:bg-white hover:text-slate-900 text-sm transition-colors cursor-pointer">
          <FileText className="w-4 h-4" /> {showCert ? 'Hide certificate' : 'View certificate'}
        </button>
        <CertificateReveal open={showCert} src="/internship-certificate.pdf" title="Internship certificate, FlexyPack" />
      </div>
      <div>
        <Label>Path so far</Label>
        <ul className="border-t border-white/40">
          {PATH.map(([d, m]) => (
            <li key={m} className="grid grid-cols-1 sm:grid-cols-[8.5rem_1fr] gap-1 sm:gap-4 py-4 border-b border-white/15 text-sm">
              <span className="text-slate-300/80 whitespace-nowrap">{d}</span>
              <span className="text-slate-100">{m}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Persona() {
  const items = [
    ['Driven by complexity', 'Problems like RL agents under faulty sensors demand a rigorous understanding of how learning systems fail.'],
    ['Pragmatic execution', 'Research only counts if it runs: measured latency, tested code, services that stay up.'],
    ['Honest reporting', 'I report what did not work as carefully as what did, because that is what the next experiment needs.'],
  ];
  return (
    <div className={SECTION}>
      <Label>How I work</Label>
      <h2 className="font-serif text-4xl md:text-6xl leading-[1.02] mb-10 max-w-4xl text-balance">First principles, then the details that make a system hold up.</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 border-t border-white/40">
        {items.map(([t, d]) => (
          <div key={t} className="py-6 md:pr-8 border-b md:border-b-0 border-white/15">
            <h3 className="font-serif text-2xl mb-2">{t}</h3>
            <p className="text-sm text-slate-300/90 leading-relaxed">{d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Drop your real shots into public/photos/ with these filenames (and update
// the captions) — until a file exists, the frame renders as a placeholder.
const SHOTS = [
  { src: '/photos/photo-1.jpg', caption: 'Seaside promenade' },
  { src: '/photos/photo-2.jpg', caption: 'Breakwater at dusk' },
  { src: '/photos/photo-3.jpg', caption: 'Pagoda above the treeline' },
];

function PhotoFrame({ src, caption }: { src: string; caption: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <motion.figure whileHover={{ y: -6 }} className="m-0">
      <div className="aspect-[4/5] overflow-hidden bg-slate-950/60 relative">
        {failed ? (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-500">add {src.replace('/photos/', 'public/photos/')}</div>
        ) : (
          <img src={src} alt={caption} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]" />
        )}
      </div>
      <figcaption className="mt-3 flex justify-between text-[13px] text-slate-300/80"><span>{caption}</span><span>Felix N. S.</span></figcaption>
    </motion.figure>
  );
}

export function SurfaceInterval() {
  return (
    <div id="photographs" className={SECTION}>
      <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-6 items-end mb-10">
        <div>
          <Label>Surface interval</Label>
          <h2 className="font-serif text-4xl md:text-6xl leading-[1.02]">Between dives, I photograph the coast.</h2>
        </div>
        <a href="https://www.instagram.com/felio.nathan/" target="_blank" rel="noopener noreferrer" className="justify-self-start md:justify-self-end inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full border border-white/30 hover:bg-white hover:text-slate-900 text-sm transition-colors">
          <Instagram className="w-4 h-4" /> @felio.nathan <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {SHOTS.map(shot => <PhotoFrame key={shot.src} {...shot} />)}
      </div>
    </div>
  );
}
