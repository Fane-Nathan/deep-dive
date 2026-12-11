import { motion } from 'motion/react';
import { ArrowUpRight, Github } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type Accent = 'cyan' | 'violet' | 'emerald' | 'amber';

// One quiet accent per card: a hairline and the station number. Static class
// strings so Tailwind's JIT can see them.
const ACCENTS: Record<Accent, { line: string; text: string }> = {
  cyan: { line: 'bg-cyan-200', text: 'text-cyan-100' },
  violet: { line: 'bg-violet-200', text: 'text-violet-100' },
  emerald: { line: 'bg-emerald-200', text: 'text-emerald-100' },
  amber: { line: 'bg-amber-200', text: 'text-amber-100' },
};

interface ProjectCardProps {
  title: string;
  description: string;
  tags: string[];
  course?: string;
  delay?: number;
  githubUrl?: string;
  liveUrl?: string;
  accent?: Accent;
  icon?: LucideIcon;
  highlights?: string[];
  station?: number;
}

export function ProjectCard({
  title,
  description,
  tags,
  course,
  delay = 0,
  githubUrl,
  liveUrl,
  accent = 'cyan',
  icon: Icon,
  highlights = [],
  station,
}: ProjectCardProps) {
  const a = ACCENTS[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1], delay }}
      className="group relative bg-[#020513]/55 border border-white/10 hover:border-white/25 pt-6 px-6 pb-5 md:pt-8 md:px-9 md:pb-6 flex flex-col h-full overflow-hidden backdrop-blur-xl transition-colors duration-500"
    >
      <div className={`absolute left-0 top-0 h-px w-full origin-left scale-x-[0.12] group-hover:scale-x-100 transition-transform duration-700 ${a.line}`} />

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-baseline justify-between gap-4 mb-6 text-[12px] uppercase tracking-[0.14em] text-slate-300/70">
          <span className="flex items-center gap-3">
            {station !== undefined && <span className={`font-serif normal-case tracking-normal text-2xl ${a.text}`}>{String(station).padStart(2, '0')}</span>}
            {Icon && <Icon className="w-4 h-4 text-slate-400" />}
          </span>
          {course && <span className="text-right">{course}</span>}
        </div>

        <h3 className="font-serif text-3xl md:text-[2.6rem] leading-[1.04] text-slate-50 mb-3 text-balance">{title}</h3>
        <p className="text-slate-300/85 text-sm md:text-[15px] mb-5 leading-relaxed">{description}</p>

        {highlights.length > 0 && (
          <ul className="mb-5 flex-grow border-t border-white/10">
            {highlights.map((h) => (
              <li key={h} className="text-sm text-slate-200 leading-snug py-2.5 border-b border-white/10">{h}</li>
            ))}
          </ul>
        )}
        {highlights.length === 0 && <div className="flex-grow" />}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-[12px] text-slate-400">{tags.join(' · ')}</p>
          <div className="flex gap-5">
            {githubUrl && (
              <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors">
                <Github className="w-4 h-4" /> Code
              </a>
            )}
            {liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors">
                Live demo <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
