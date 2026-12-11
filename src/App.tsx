/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Canvas } from '@react-three/fiber';
import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useTime } from 'motion/react';
import { Github, Linkedin, Mail, Gamepad2, MessageSquareText, BookOpenCheck, Waves, Activity, Tags, Database } from 'lucide-react';
import ThreeDCard from './components/ThreeDCard';
import { Scene } from './components/Scene';
import { ProjectCard } from './components/ProjectCard';
import DepthMeter from './components/DepthMeter';
import BubbleLayer from './components/BubbleLayer';
import SoundToggle from './components/SoundToggle';
import InteractiveCanvas from './components/InteractiveCanvas';
import { Hero, Profile, Research, Academics, Experience, Persona, SurfaceInterval } from './sections';
import { getWaveTime } from './waveClock';
import Lenis from 'lenis';

function ProjectItem({ proj, currentZ, opacity, idx }: any) {
  const time = useTime();

  // Perfect mathematical wave translation from 3D R3F Canvas to CSS perspective.
  // `time` keeps the transform re-evaluating every frame; the actual phase
  // comes from the shared monotonic wave clock so cards stay in sync with
  // the 3D water and never freeze when scrolling up.
  const yBob = useTransform([time, currentZ], ([, cz]) => {
    const waveTime = getWaveTime();
    // Map visual Z to Scene coordinates
    const scaledZ = (cz as number) / 15;
    // Identical formula used in Scene.tsx (assuming x near center)
    const waveHeight = Math.sin(waveTime) * 0.35 + Math.cos(scaledZ * 0.04 + waveTime) * 0.35;
    // Reverse the wave sign change as requested so it aligns perfectly with the 3D wave bobs (up is up, down is down).
    const rawOffset = -waveHeight * 100;
    return rawOffset;
  });

  const xBob = useTransform([time, currentZ], ([, cz]) => {
    const waveTime = getWaveTime();
    const scaledZ = (cz as number) / 15;
    // Gentle sway linked to wave time and card depth
    const sway = Math.cos(waveTime * 0.8) * 0.2 + Math.sin(scaledZ * 0.03 + waveTime) * 0.15;
    const rawOffset = sway * 40;
    return rawOffset;
  });

  const pointerEvents = useTransform(currentZ, (z) => {
    const numericZ = z as number;
    return (numericZ > -300 && numericZ < 250) ? 'auto' : 'none';
  });

  return (
    <motion.div
      className="absolute w-full max-w-3xl px-6"
      style={{ translateZ: currentZ, opacity, pointerEvents }}
    >
      {/* Fixed height only from md up; on phones the card grows with its
          content, otherwise the footer links overflow the 450px box and get
          clipped by the card's overflow-hidden. */}
      <motion.div style={{ y: yBob, x: xBob }} className="w-full md:h-[450px]">
        <ThreeDCard id={`dive-card-${idx}`} maxRotation={6} className="h-full">
          <ProjectCard {...proj} station={idx + 1} delay={0} />
        </ThreeDCard>
      </motion.div>
    </motion.div>
  );
}

function Projects3D({ onReturnToSurface }: { onReturnToSurface: () => void }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"]
  });

  const projects = [
    {
      title: "TMRL: RL² Transformer REDQ",
      description: "Extended the TrackMania reinforcement learning baseline so the agent adapts quickly to new tracks.",
      highlights: [
        'Transformer attention blocks in place of the MLP policy core',
        'REDQ ensemble critics for stable, sample-efficient updates',
        'RL² meta-learning so the agent adapts across unseen tracks',
      ],
      tags: ['Reinforcement learning', 'PyTorch', 'Transformers'],
      course: "Personal research",
      githubUrl: "https://github.com/Fane-Nathan/tmrl/tree/feature/rl2-transformer-redq",
      accent: 'cyan' as const,
      icon: Gamepad2
    },
    {
      title: "In-context RL for real-time racing",
      description: "Follow-up research on agents that adapt from their own recent experience while they drive, without retraining.",
      highlights: [
        'Builds on the TrackMania agent and the ICoDiT sensor-fault study',
        'Research deck prepared in August 2026',
      ],
      tags: ['Reinforcement learning', 'In-context learning'],
      course: "Research, 2026",
      githubUrl: "https://github.com/Fane-Nathan/TMCL",
      accent: 'cyan' as const,
      icon: Activity
    },
    {
      title: "Sales chat summary and tagging",
      description: "A two-stage model for a packaging company: it summarises long sales chats, then tags each one for Sales or Marketing.",
      highlights: [
        'Fine-tuned language model for the summary stage',
        'Classifier on the summary decides which team follows up',
      ],
      tags: ['Language models', 'Fine-tuning', 'Classification'],
      course: "Company project",
      accent: 'amber' as const,
      icon: Tags
    },
    {
      title: "Trust-Driven Summarization Model (TDSM)",
      description: "An Indonesian NLP pipeline that filters hoaxes before it summarises, so summaries stay faithful to trustworthy sources.",
      highlights: [
        'IndoBERT hoax filter ahead of the summariser',
        'Runs as a web interface or a voice assistant',
      ],
      tags: ['NLP', 'IndoBERT', 'Python'],
      course: "NLP coursework",
      githubUrl: "https://github.com/Fane-Nathan/NLP-Project",
      accent: 'violet' as const,
      icon: MessageSquareText
    },
    {
      title: "AI Research Assistant",
      description: "A retrieval tool that finds and summarises academic sources to speed up a literature review.",
      highlights: [
        'Hybrid BM25 and vector search over papers',
        'Live Streamlit demo',
      ],
      tags: ['RAG', 'Information retrieval', 'Python'],
      course: "Personal build",
      githubUrl: "https://github.com/Fane-Nathan/Research-Assistant",
      liveUrl: "https://research-assistant-docs.streamlit.app/",
      accent: 'emerald' as const,
      icon: BookOpenCheck
    },
    {
      title: "Cache-augmented generation service",
      description: "A small service that keeps knowledge in a cache instead of retrieving it on every question.",
      highlights: [
        'FastAPI endpoints with Redis for the cache',
      ],
      tags: ['LLMs', 'FastAPI', 'Redis'],
      course: "Personal build",
      githubUrl: "https://github.com/Fane-Nathan/CAG-Project",
      accent: 'emerald' as const,
      icon: Database
    },
    {
      title: "This portfolio: Ocean Dive",
      description: "The site you're swimming through: an interactive underwater portfolio built from scratch.",
      highlights: [
        'Custom GLSL god rays, caustics and swaying seagrass in React Three Fiber',
        'Scroll-driven 3D dive with Lenis smooth scrolling and Motion',
        'WebAudio-synthesized underwater ambience, zero audio files',
      ],
      tags: ['React 19', 'TypeScript', 'Three.js', 'Tailwind 4'],
      course: "Personal build",
      githubUrl: "https://github.com/Fane-Nathan/deep-dive",
      accent: 'amber' as const,
      icon: Waves
    }
  ];

  // Dive length scales with the number of cards so the End of the Ocean
  // always surfaces at full scroll.
  const zOffset = useTransform(scrollYProgress, [0, 1], [0, projects.length * 500 + 600]);

  const endZ = useTransform(zOffset, (v) => -500 - (projects.length * 500) + v);
  const endOpacity = useTransform(endZ, [-250, -100, 150, 400], [0, 1, 1, 0]);
  const endPointerEvents = useTransform(endZ, (z) => {
    const numericZ = z as number;
    return (numericZ > -300 && numericZ < 200) ? 'auto' : 'none';
  });

  return (
    <div ref={sectionRef} id="dive-section" className="relative w-full" style={{ height: `${100 + projects.length * 50}vh` }}>
      <div 
        className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden pointer-events-none"
        style={{ perspective: 1200 }}
      >
        <motion.div 
          style={{ 
            translateZ: useTransform(zOffset, (v) => -200 + v),
            opacity: useTransform(zOffset, [0, 150, 300], [1, 1, 0])
          }}
          className="absolute text-center mt-[-300px]"
        >
          <p className="text-[13px] uppercase tracking-[0.14em] text-slate-300/80 mb-6">Selected work · scroll to descend</p>
          <h2 className="font-serif font-normal text-6xl md:text-8xl leading-[0.95] mb-6 text-white drop-shadow-[0_6px_30px_rgba(2,5,19,0.5)]">Deep dive<br />projects</h2>
          <p className="text-slate-200/80 text-lg md:text-xl max-w-xl mx-auto leading-relaxed">Seven stations, from reinforcement learning research to the services that run it.</p>
        </motion.div>

        {projects.map((proj, idx) => {
          // Cards start one step deeper than the intro heading needs to
          // fully fade (heading gone by v=300; first card visible v>250),
          // so the ThreeDCard shadow never blots out the section title.
          const initialZ = -500 - (idx * 500);
          const currentZ = useTransform(zOffset, (v) => initialZ + v);
          // Cards sit 500 apart: each one is gone (z = 250) just as the next
          // starts to appear (z = -250), so two never show at once.
          const opacity = useTransform(currentZ, [-250, -100, 150, 250], [0, 1, 1, 0]);
          return (
             <ProjectItem key={proj.title} proj={proj} currentZ={currentZ} opacity={opacity} idx={idx} />
          );
        })}
        
        <motion.div 
          style={{ 
            translateZ: endZ,
            opacity: endOpacity,
            pointerEvents: endPointerEvents
          }}
          className="absolute text-center mt-[100px]"
        >
          <h2 className="font-serif font-normal text-5xl md:text-7xl mb-8 text-slate-300">End of the ocean</h2>

          {/* Message in a Bottle — contact CTA at max depth */}
          <div className="mx-auto mb-8 max-w-md bg-[#020513]/60 border border-white/10 backdrop-blur-md p-8 pointer-events-auto">
            <div className="text-[12px] uppercase tracking-[0.14em] text-slate-400 mb-3">
              Message in a Bottle
            </div>
            <p className="font-serif text-2xl text-slate-100 mb-6">
              Found something interesting down here? Let&apos;s talk.
            </p>
            <div className="flex items-center justify-center gap-3">
              <a
                href="mailto:felnat.surjo@gmail.com"
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full bg-white text-slate-900 hover:bg-cyan-100 text-sm transition-colors"
              >
                <Mail className="w-4 h-4" />
                Email me
              </a>
              <a
                href="https://github.com/Fane-Nathan"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="p-3 rounded-full border border-white/25 text-slate-200 hover:bg-white hover:text-slate-900 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/in/felix-nathaniel-s/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="p-3 rounded-full border border-white/25 text-slate-200 hover:bg-white hover:text-slate-900 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          <p className="text-[13px] uppercase tracking-[0.14em] text-slate-400 mb-6">Ready to surface?</p>
          <button
             onClick={onReturnToSurface}
             className="px-8 min-h-[44px] rounded-full border border-white/30 text-slate-100 hover:bg-white hover:text-slate-900 text-sm transition-colors backdrop-blur-sm cursor-pointer pointer-events-auto"
          >
             Return to Surface
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth inertia curve
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Ascend by scrolling back through the page over several seconds, so the
  // camera retraces the dive (cards, twilight, surface) in reverse instead
  // of teleporting to the top.
  const returnToSurface = () => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, {
        duration: 7,
        easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full text-slate-50 selection:bg-cyan-500/30 bg-[#082f49] relative">
      
      {/* 3D Canvas Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 10], fov: 45 }} dpr={[1, 1.5]} flat>
          <Scene />
        </Canvas>
        {/* Lens vignette: frames the scene and keeps the header and corner text readable. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(2, 14, 22, 0.38), transparent 18%), radial-gradient(130% 95% at 50% 45%, transparent 55%, rgba(2, 12, 20, 0.5) 100%)',
          }}
        />
      </div>

      {/* Depth telemetry HUD */}
      <DepthMeter />

      {/* Click bubbles */}
      <BubbleLayer />

      {/* Ambient ocean sound (off by default) */}
      <SoundToggle />

      {/* Normal Content Flow */}
      <div className="relative z-10 w-full flex flex-col pointer-events-none items-center pt-8">
          <div className="pointer-events-auto w-full flex flex-col items-center gap-28 md:gap-40 pb-20">
             <Hero />
             <Profile />
             <Research />
             <Experience />
             <Academics />
             <div className="w-full flex flex-col items-center">
               <div className="w-[calc(100%-2rem)] md:w-11/12 max-w-6xl mb-8">
                 <p className="text-[13px] uppercase tracking-[0.14em] text-slate-300/80 mb-5">Skill map</p>
                 <h2 className="font-serif text-4xl md:text-6xl leading-[1.02] max-w-3xl">How the pieces connect. Drag to turn it, tap a point to read more.</h2>
               </div>
               <InteractiveCanvas />
             </div>
             <Persona />
             <SurfaceInterval />
          </div>

          <div className="pointer-events-auto w-full">
             <Projects3D onReturnToSurface={returnToSurface} />
          </div>
      </div>
    </div>
  );
}

