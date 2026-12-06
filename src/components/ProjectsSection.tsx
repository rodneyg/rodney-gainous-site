import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CopySectionLink } from '@/components/CopySectionLink';
import ProjectFilter from '@/components/ProjectFilter';
import { ExternalLink, Github, Play, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';


type ProjectVideo = {
  title: string;
  shortLabel: string;
  href: string;
  thumbnail: string;
};

type ProjectVisual = {
  image: string;
  alt: string;
  label: string;
};

type Project = {
  title: string;
  inspiration: string;
  description: string;
  demoUrl: string | null;
  githubUrl: string | null;
  demoLabel?: string;
  iconImage?: string;
  icon?: string;
  tech: string;
  videos?: ProjectVideo[];
  visuals?: ProjectVisual[];
};



function trackWorkWithMe(event: 'work_with_me_view' | 'work_with_me_click') {
  if (import.meta.env.MODE === 'pages') return;

  const body = JSON.stringify({ event });
  if (navigator.sendBeacon) {
    const blob = new Blob([body], { type: 'application/json' });
    navigator.sendBeacon('/api/cta-event', blob);
    return;
  }
  void fetch('/api/cta-event', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
    keepalive: true,
  });
}

const visual = (image: string, alt: string, label: string): ProjectVisual => ({
  image: `${import.meta.env.BASE_URL}project-visuals/${image}.webp`,
  alt,
  label,
});

// --- Filtered and Enhanced Project Data ---
const projects: Project[] = [
  {
    title: "ScreenHawk",
    inspiration: "What if you could ask a question about a chart or image without leaving the tab?",
    description: "Select an area of your screen and ask a question about what you see. ScreenHawk is a Chrome extension that uses your OpenAI key.",
    demoUrl: "https://screenhawk-three.vercel.app/",
    githubUrl: "https://github.com/rodneyg/ScreenHawk",
    demoLabel: "View on GitHub",
    iconImage: `${import.meta.env.BASE_URL}screenhawk-icon.png`,
    tech: "Chrome Extension • TypeScript • OpenAI Vision",
    visuals: [
      visual("screenhawk-1", "ScreenHawk website: Ask about what's on your screen", "Website"),
      visual("screenhawk-2", "ScreenHawk overlay answering a question about a selected area of a web page", "Overlay"),
    ],
  },
  {
    title: "SafeDose",
    inspiration: "The potential for tiny errors in medication dosing leading to significant harm felt unacceptable. I envisioned a visual guide, an AI safety layer directly on the syringe itself, to prevent overdose.",
    description: "An open-source dosing app that uses computer vision to help users read syringe markings and draw the intended amount.",
    demoUrl: "https://safedose.rodneygainous.com/",
    githubUrl: "https://github.com/rodneyg/SafeDose", // Updated URL
    icon: '💉',
    tech: "React Native • Expo • TypeScript • OpenAI Vision • Firebase",
    visuals: [
      visual("safedose-1", "SafeDose home screen: Verify Materials, Calculate Doses", "Home"),
      visual("safedose-2", "SafeDose pricing screen showing the Photo Scan plan", "Plans"),
    ],
  },
  {
    title: "SeenClearly",
    inspiration: "Complex truths often hide in plain sight. What if we could crystallize profound lessons into single, undeniable visual insights—instantly understood and impossible to forget?",
    description: "A tool that generates visual metaphors for ideas about life, relationships, and human behavior.",
    demoUrl: "https://v0-human-truths-through-metaphor.vercel.app",
    githubUrl: null, // Private repository or not yet public
    demoLabel: "See Clearly",
    icon: '🔍',
    tech: "React • NextJS • TailwindCSS • OpenAI • Vercel",
    visuals: [
      visual("seenclearly-1", "SeenClearly metaphor generator with style options", "Generator"),
      visual("seenclearly-2", "SeenClearly examples of life truths turned into images", "Examples"),
    ],
  },
  {
    title: "Reddit Post Time Analyzer",
    inspiration: "I noticed myself guessing the 'right' time to share something on Reddit, often feeling like it got lost. I wondered: could data reveal the actual peak engagement moments for any community?",
    description: "A tool that charts recent subreddit activity as a heatmap and uses GPT to suggest when to post.",
    demoUrl: "https://reddit-analytics-nu.vercel.app/",
    githubUrl: "https://github.com/rodneyg/reddit-analytics",
    icon: '📊', // Simple emoji icon placeholder
    tech: "React • NextJS • TypeScript • Reddit API • GPT-4 • Vercel",
    visuals: [
      visual("reddit-analyzer-1", "Reddit Post Time Analyzer showing the best times to post in r/technology", "Best times"),
      visual("reddit-analyzer-2", "Reddit Post Time Analyzer engagement heatmap by day and hour", "Heatmap"),
    ],
  },
  {
    title: "Vouch",
    inspiration: "How can useful conversations carry a little more accountability?",
    description: "A lightweight Chrome extension for PGP identities, signed contributions, and explicit vouches. Anyone can check a shared verification link without signing up. Early access starts with Hacker News.",
    demoUrl: "https://vouch.rodneygainous.com",
    githubUrl: null,
    demoLabel: "Try Vouch",
    icon: '✓',
    tech: "TypeScript • Chrome Extension • OpenPGP • Privacy",
    visuals: [
      visual("vouch-1", "Vouch website: Sign your Hacker News comments, verify signatures", "Website"),
      visual("vouch-2", "Vouch Chrome extension signing a Hacker News comment", "Signing"),
    ],
  },
  {
    title: "Nearby Awareness",
    inspiration: "How can people understand which nearby devices might have a camera or microphone?",
    description: "A phone app concept for explaining possible device matches from wireless signals and visual clues. It is in the planning stage; no scanner or app has been built yet.",
    demoUrl: null,
    githubUrl: null,
    icon: '📡',
    tech: "Product Concept • Mobile • Privacy"
  },
  {
    title: "Phantom Audio Lab",
    inspiration: "How can developers test audio delivery before connecting a microphone?",
    description: "An open-source audio transport lab with a Python sender and receiver. It streams a generated tone over a local WebSocket and reports missing or duplicate frames without recording anyone.",
    demoUrl: null,
    githubUrl: "https://github.com/rodneyg/phantom-audio-lab",
    demoLabel: "View on GitHub",
    icon: '🎙️',
    tech: "Python • WebSockets • PCM Audio • Testing",
    visuals: [
      visual("phantom-audio-lab-1", "Phantom Audio Lab terminal output from a real demo run: 94 packets received, 0 missing, 0 ignored", "Real demo run"),
    ],
  },
  {
    title: "AutoFighterPro",
    inspiration: "I built my first software business at 13 by turning repetitive RuneScape gameplay into a reliable automation product.",
    description: "Built at 13, AutoFighterPro automated RuneScape combat, looting, healing, and banking. It grew into a software business that generated roughly $500K in revenue.",
    demoUrl: null,
    githubUrl: "https://github.com/rodneyg/AutoFighterPro",
    demoLabel: "Source",
    icon: '⚔️',
    tech: "Java • Swing • Automation • State Machines",
    videos: [
      {
        title: "AutoFighterPro V4 Dagganoth Killing (2010)",
        shortLabel: "V4 Dagganoth",
        href: "https://www.youtube.com/watch?v=QLvFNIMU-_k",
        thumbnail: "https://i.ytimg.com/vi/QLvFNIMU-_k/hqdefault.jpg",
      },
      {
        title: "RsBots.net promo (2010)",
        shortLabel: "RsBots promo",
        href: "https://www.youtube.com/watch?v=4Rs5LXbJPMg",
        thumbnail: "https://i.ytimg.com/vi/4Rs5LXbJPMg/hqdefault.jpg",
      },
      {
        title: "AutoFighterPro, AutoHunterPro and AutoFisherPro running (2010)",
        shortLabel: "Three bots running",
        href: "https://www.youtube.com/watch?v=I4TMz2Kw1x4",
        thumbnail: "https://i.ytimg.com/vi/I4TMz2Kw1x4/hqdefault.jpg",
      },
      {
        title: "75k exp per hour guide (2011)",
        shortLabel: "75k exp / hour",
        href: "https://www.youtube.com/watch?v=3xbhfX58D7A",
        thumbnail: "https://i.ytimg.com/vi/3xbhfX58D7A/hqdefault.jpg",
      },
    ],
  },
  {
    title: "Did TikTok Get Banned?",
    inspiration: "Amidst constant speculation and confusing headlines, the simple question 'Is TikTok banned *right now*?' lacked a clear, immediate answer. I wanted to create that definitive, single-source status check.",
    description: "A minimalist, single-purpose site that directly answers whether TikTok is currently banned in the US, cutting through the noise with a clear status.",
    demoUrl: "https://www.didtiktokgetbanned.com/",
    githubUrl: "https://github.com/rodneyg/tiktok-ban-site",
    icon: '🚫',
    tech: "React • NextJS • TailwindCSS • Vercel",
    visuals: [
      visual("tiktok-status-1", "Did TikTok Get Banned? homepage showing TikTok is available in the U.S.", "Status"),
      visual("tiktok-status-2", "Did TikTok Get Banned? latest update and sharing links", "Latest update"),
    ],
  },
  {
    title: "TempleToss",
    inspiration: "There's a specific kind of mental flow state found in simple, rewarding loops. I felt the need to craft a minimalist game focused purely on that satisfying cycle of action, feedback, and dopamine.",
    description: "A deliberately simple mobile game built for focused engagement and satisfying feedback loops. Minimalist aesthetic meets subtle backend mechanics for pure flow.",
    demoUrl: "https://temple-toss.vercel.app/",
    githubUrl: "https://github.com/rodneyg/TempleToss", // Updated URL
    icon: '🎯',
    tech: "React Native • Expo • TypeScript • Firebase • Vercel",
    visuals: [
      visual("templetoss-1", "TempleToss start screen", "Start screen"),
      visual("templetoss-2", "TempleToss gameplay in a night desert", "Gameplay"),
    ],
  }
];

// --- Refactored Projects Section Component ---
const ProjectsNarrative = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);

  useEffect(() => {
    trackWorkWithMe('work_with_me_view');
  }, []);

  // Extract all technologies from projects
  const availableTechs = useMemo(() => {
    const techs = new Set<string>();
    projects.forEach(project => {
      if (project.tech) {
        project.tech.split('•').forEach(tech => {
          techs.add(tech.trim());
        });
      }
    });
    return Array.from(techs).sort();
  }, []);

  // Filter projects based on search term and selected technologies
  const filteredProjects = useMemo(() => {
    return projects.filter(project => {
      // Search filter
      const matchesSearch = !searchTerm || 
        project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.inspiration.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.tech && project.tech.toLowerCase().includes(searchTerm.toLowerCase()));

      // Technology filter
      const matchesTech = selectedTechs.length === 0 ||
        selectedTechs.some(tech => project.tech && project.tech.includes(tech));

      return matchesSearch && matchesTech;
    });
  }, [searchTerm, selectedTechs]);

  return (
    <section id="projects" className="px-6 py-20 md:py-24">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-6xl"
      >
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center md:mb-12"
        >
          <div className="mb-4 flex flex-wrap items-center justify-center gap-1">
            <h2 className="text-balance text-4xl font-bold md:text-5xl">
              Selected Projects
            </h2>
            <CopySectionLink id="projects" label="Projects" />
          </div>
          <p className="mx-auto max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
            AI products, privacy tools, and projects that automate everyday tasks.
          </p>
          <div className="mt-6">
            <Button asChild>
              <a
                href="#contact"
                onClick={() => {
                  trackWorkWithMe('work_with_me_click');
                }}
              >
                Work with me
              </a>
            </Button>
          </div>
        </motion.div>

        {/* Project Filter */}
        <ProjectFilter
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedTechs={selectedTechs}
          setSelectedTechs={setSelectedTechs}
          availableTechs={availableTechs}
          totalProjects={projects.length}
          filteredCount={filteredProjects.length}
        />

        {/* Project Entries */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border bg-card px-6 py-16 text-center shadow-sm sm:col-span-2 xl:col-span-3"
            >
              <SearchX className="mx-auto mb-4 size-10 text-muted-foreground" aria-hidden="true" />
              <h3 className="mb-2 text-2xl font-bold">No projects found</h3>
              <p className="mx-auto mb-6 max-w-md text-muted-foreground">
                Try adjusting your search terms or filters to find what you're looking for.
              </p>
              <Button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedTechs([]);
                }}
                variant="outline"
              >
                Clear all filters
              </Button>
            </motion.div>
          ) : (
            filteredProjects.map((project, index) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className={`enhanced-card group relative flex overflow-hidden rounded-2xl p-5 ${project.videos || project.visuals ? "" : "aspect-square"}`}
              >
                {/* Project Details */}
                <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                   {/* Icon + Title */}
                   <div className="mb-4 flex items-start gap-3">
                      <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-xl ring-1 ring-black/10 dark:ring-white/10"
                        aria-hidden="true"
                      >
                        {project.iconImage ? (
                          <img src={project.iconImage} alt="" width={24} height={24} />
                        ) : (
                          project.icon || '💡'
                        )}
                      </span>
                      <h3 className="pt-1 text-balance text-xl font-bold md:text-2xl">
                          {project.title}
                      </h3>
                   </div>
                  
                  {/* Description */}
                  <p className="line-clamp-4 text-pretty text-sm leading-6 text-foreground/80 md:text-base">
                    {project.description}
                  </p>
                  
                  {/* Tech Stack */}
                  {project.tech && (
                    <div className="mt-4 rounded-lg bg-muted/60 px-3 py-2 ring-1 ring-black/5 dark:ring-white/10">
                      <p className="line-clamp-2 text-xs font-medium leading-5 text-muted-foreground">
                        {project.tech}
                      </p>
                    </div>
                  )}
                  
                  {project.videos && (
                    <div className="mt-4 grid grid-cols-2 gap-1.5">
                      {project.videos.map((video) => (
                        <motion.a
                          key={video.href}
                          href={video.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/video relative overflow-hidden rounded-md ring-1 ring-black/10 dark:ring-white/10"
                          whileTap={{ scale: 0.96 }}
                        >
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            className="aspect-video w-full object-cover"
                            loading="lazy"
                          />
                          <span className="absolute inset-0 bg-black/20 transition-colors group-hover/video:bg-black/30" />
                          <span className="absolute left-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-white/90 text-black shadow-sm">
                            <Play className="ml-0.5 size-3 fill-current" aria-hidden="true" />
                          </span>
                          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 py-1 text-[10px] font-semibold leading-3 text-white">
                            {video.shortLabel}
                          </span>
                        </motion.a>
                      ))}
                    </div>
                  )}

                  {project.visuals && (
                    <div className={`mt-4 grid gap-1.5 ${project.visuals.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                      {project.visuals.map((item) => (
                        <motion.a
                          key={item.image}
                          href={project.demoUrl ?? project.githubUrl ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/visual relative overflow-hidden rounded-md ring-1 ring-black/10 dark:ring-white/10"
                          whileTap={{ scale: 0.96 }}
                        >
                          <img
                            src={item.image}
                            alt={item.alt}
                            width={640}
                            height={360}
                            className="aspect-video w-full object-cover"
                            loading="lazy"
                          />
                          <span className="absolute inset-0 bg-black/0 transition-colors group-hover/visual:bg-black/10" />
                          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 py-1 text-[10px] font-semibold leading-3 text-white">
                            {item.label}
                          </span>
                        </motion.a>
                      ))}
                    </div>
                  )}

                  {/* Links */}
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    {project.demoUrl && (
                      <motion.a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-[background-color,box-shadow,transform] duration-200 hover:bg-primary/90 hover:shadow-md"
                        whileTap={{ scale: 0.96 }}
                      >
                        <ExternalLink className="size-4" aria-hidden="true" />
                        Visit
                      </motion.a>
                    )}
                    {project.githubUrl && (
                      <motion.a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-[background-color,transform] duration-200 hover:bg-muted/50"
                        whileTap={{ scale: 0.96 }}
                      >
                        <Github className="size-4" aria-hidden="true" />
                        {project.demoLabel || 'Source'}
                      </motion.a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </section>
  );
};

export default ProjectsNarrative;
