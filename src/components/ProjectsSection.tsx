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
  caption: string;
  leadImage: string;
  leadAlt: string;
  primaryUrl: string;
  primaryLabel: string;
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
    caption: "Sign your Hacker News comments and share a link anyone can verify.",
    leadImage: visual("vouch-1", "", "").image,
    leadAlt: "Vouch website: Sign your Hacker News comments, verify signatures",
    primaryUrl: "https://vouch.rodneygainous.com",
    primaryLabel: "Visit",
  },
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
    caption: "A Chrome extension you install from source that answers questions about your screen.",
    leadImage: visual("screenhawk-1", "", "").image,
    leadAlt: "ScreenHawk website: Ask about what's on your screen",
    primaryUrl: "https://github.com/rodneyg/ScreenHawk",
    primaryLabel: "Install from source",
  },
  {
    title: "SeenClearly",
    inspiration: "Complex truths often hide in plain sight. What if we could crystallize profound lessons into single, undeniable visual insights, instantly understood and impossible to forget?",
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
    caption: "Turns ideas about life and people into visual metaphors.",
    leadImage: visual("seenclearly-1", "", "").image,
    leadAlt: "SeenClearly metaphor generator with style options",
    primaryUrl: "https://v0-human-truths-through-metaphor.vercel.app",
    primaryLabel: "Visit",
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
    caption: "Charts recent subreddit activity and suggests when to post.",
    leadImage: visual("reddit-analyzer-1", "", "").image,
    leadAlt: "Reddit Post Time Analyzer showing the best times to post in r/technology",
    primaryUrl: "https://reddit-analytics-nu.vercel.app/",
    primaryLabel: "Visit",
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
    caption: "RuneScape combat automation I built at 13, shown in real 2010 footage.",
    leadImage: "https://i.ytimg.com/vi/QLvFNIMU-_k/hqdefault.jpg",
    leadAlt: "AutoFighterPro V4 Dagganoth Killing (2010)",
    primaryUrl: "https://www.youtube.com/watch?v=QLvFNIMU-_k",
    primaryLabel: "Watch on YouTube",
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
    caption: "A single page that answers whether TikTok is banned in the US right now.",
    leadImage: visual("tiktok-status-1", "", "").image,
    leadAlt: "Did TikTok Get Banned? homepage showing TikTok is available in the U.S.",
    primaryUrl: "https://www.didtiktokgetbanned.com/",
    primaryLabel: "Visit",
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
    caption: "A simple mobile game built around one short, satisfying loop.",
    leadImage: visual("templetoss-2", "", "").image,
    leadAlt: "TempleToss gameplay in a night desert",
    primaryUrl: "https://temple-toss.vercel.app/",
    primaryLabel: "Visit",
  },
];

// --- Refactored Projects Section Component ---
const ProjectsNarrative = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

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
            filteredProjects.map((project, index) => {
              const isExpanded = Boolean(expandedCards[project.title]);
              const detailsId = 'project-details-' + project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
              const secondarySite = project.demoUrl && project.demoUrl !== project.primaryUrl ? project.demoUrl : null;
              const secondarySource = project.githubUrl && project.githubUrl !== project.primaryUrl ? project.githubUrl : null;
              const extraVideos = (project.videos ?? []).filter((video) => video.href !== project.primaryUrl);
              return (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className={'enhanced-card project-media-card group relative flex flex-col overflow-hidden rounded-2xl ' + (isExpanded ? 'is-expanded' : '')}
                data-project-card={project.title}
              >
                {/* Media leads the card */}
                <div className="project-media relative aspect-video w-full overflow-hidden bg-muted">
                  <a
                    href={project.primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block h-full w-full"
                    aria-label={project.title + ': ' + project.primaryLabel}
                    tabIndex={-1}
                  >
                    <img
                      src={project.leadImage}
                      alt={project.leadAlt}
                      width={1280}
                      height={720}
                      className="project-media-image h-full w-full object-cover object-top"
                      loading={index < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                    {project.videos && (
                      <span className="absolute left-3 top-3 flex size-9 items-center justify-center rounded-full bg-white/90 text-black shadow-sm">
                        <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
                      </span>
                    )}
                  </a>

                  {/* Details: shown on hover or keyboard focus on desktop, and on expand on touch */}
                  <div id={detailsId} className="project-media-details">
                    <p className="project-media-description text-sm leading-5">{project.description}</p>
                    {project.tech && (
                      <p className="text-xs font-medium leading-5 text-white/75">{project.tech}</p>
                    )}
                    {extraVideos.length > 0 && (
                      <div className="flex flex-wrap gap-x-3 gap-y-1">
                        {extraVideos.map((video) => (
                          <a
                            key={video.href}
                            href={video.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-white underline underline-offset-2"
                          >
                            <Play className="size-3 fill-current" aria-hidden="true" />
                            {video.shortLabel}
                          </a>
                        ))}
                      </div>
                    )}
                    {(secondarySite || secondarySource) && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {secondarySite && (
                          <a
                            href={secondarySite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-black"
                          >
                            <ExternalLink className="size-3.5" aria-hidden="true" />
                            Website
                          </a>
                        )}
                        {secondarySource && (
                          <a
                            href={secondarySource}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/40 px-2.5 py-1 text-xs font-medium text-white"
                          >
                            <Github className="size-3.5" aria-hidden="true" />
                            Source
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Always visible: name, one caption, main link */}
                <div className="flex flex-1 flex-col gap-1 px-4 pb-4 pt-3">
                  <h3 className="text-balance text-lg font-bold md:text-xl">{project.title}</h3>
                  <p className="project-caption text-pretty text-sm leading-5 text-muted-foreground">{project.caption}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={project.primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-[background-color,box-shadow] duration-200 hover:bg-primary/90 hover:shadow-md"
                    >
                      {project.githubUrl === project.primaryUrl ? (
                        <Github className="size-4" aria-hidden="true" />
                      ) : (
                        <ExternalLink className="size-4" aria-hidden="true" />
                      )}
                      {project.primaryLabel}
                    </a>
                    <button
                      type="button"
                      className="project-expand inline-flex min-h-9 items-center rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted/50"
                      aria-expanded={isExpanded}
                      aria-controls={detailsId}
                      onClick={() =>
                        setExpandedCards((current) => ({ ...current, [project.title]: !current[project.title] }))
                      }
                    >
                      {isExpanded ? 'Hide details' : 'Details'}
                    </button>
                  </div>
                </div>
              </motion.div>
              );
            })
          )}
        </div>
      </motion.div>
    </section>
  );
};

export default ProjectsNarrative;
