import unsplashData from '@/data/unsplash-photos.json';
import pexelsData from '@/data/pexels-photos.json';
import mediumArticles from '@/data/medium-content.json';
import episodes from '@/data/beat-the-odds-episodes.json';
import { combineTotals, labeledTotals } from '@/lib/photo-stats';

const base = import.meta.env.BASE_URL;
const photoTotals = labeledTotals(combineTotals(unsplashData.profile, pexelsData.profile));
const photoStill = unsplashData.photos.find((photo) => photo.id === 'mXSJOKS4xws');
const followStory = mediumArticles.find((article) => article.articleId === '304f0e87cfb6');
const downloadStory = mediumArticles.find((article) => article.articleId === 'db389a7ce1c9');
const followAmount = followStory?.title.match(/\$[\d,]+/)?.[0];
const downloadAmount = downloadStory?.description.match(/[\d,]+\s+downloads/i)?.[0];

type ProofItem = {
  href: string;
  title: string;
  detail: string;
  image?: string;
  imageAlt?: string;
  imageClass?: string;
  solidCaption?: boolean;
  mark?: string;
};

const items: ProofItem[] = [
  {
    href: '#projects',
    title: 'AutoFighterPro',
    mark: 'Roughly $500K',
    detail: 'Built at 13. Roughly $500K in revenue from automating RuneScape.',
  },
  {
    href: '#photos',
    title: photoTotals.viewLabel ?? 'Photos',
    detail: photoTotals.downloadLabel
      ? `${photoTotals.downloadLabel} on Unsplash and Pexels.`
      : 'Photos on Unsplash and Pexels.',
    image: photoStill?.image,
    imageAlt: photoStill?.title ?? 'Photo by Rodney Gainous Jr.',
  },
  ...(followStory && followAmount
    ? [{
        href: '#writing',
        title: 'At 16',
        mark: followAmount,
        detail: followStory.description,
      }]
    : []),
  ...(downloadStory && downloadAmount
    ? [{
        href: '#writing',
        title: 'High school',
        mark: downloadAmount.replace(/\s+downloads/i, ''),
        detail: downloadStory.description,
      }]
    : []),
  {
    href: '#experience',
    title: 'Founder',
    mark: 'Safe',
    detail: 'A venture-backed security startup. The Upfront Ventures residency led to an investment.',
  },
  {
    href: '#projects',
    title: 'ScreenHawk',
    detail: 'Select part of your screen and ask a question about what you see.',
    image: `${base}project-visuals/screenhawk-1.webp`,
    imageAlt: 'ScreenHawk website: Ask about what is on your screen',
    imageClass: 'origin-[92%_42%] scale-[1.7] object-[92%_42%]',
    solidCaption: true,
  },
  {
    href: '#podcast',
    title: 'Beat the Odds',
    detail: 'A podcast with Dre and Brylan.',
    image: episodes.coverArt.src,
    imageAlt: episodes.coverArt.alt,
    imageClass: 'object-[center_28%]',
  },
];

const ProofSequence = () => {
  return (
    <section aria-label="Highlights" className="shrink-0 px-3 pb-8 md:px-8 md:pb-12">
      <h2 className="sr-only">Highlights</h2>
      <ol className="mx-auto grid max-w-5xl list-none gap-3 p-0 md:grid-cols-2 md:gap-4">
        {items.map((item) => (
          <li key={item.title} className={item.image ? undefined : 'self-start'}>
            <a
              href={item.href}
              className={`relative block overflow-hidden rounded-[1.5rem] bg-neutral-950 text-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_16px_40px_rgba(0,0,0,0.12)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.12)] ${
                item.image ? 'aspect-[5/4] md:aspect-[4/3]' : 'p-5 sm:p-6'
              }`}
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.imageAlt ?? ''}
                  width={1200}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  sizes="(min-width: 768px) 32rem, calc(100vw - 1.5rem)"
                  className={`absolute inset-0 h-full w-full object-cover ${item.imageClass ?? ''}`}
                />
              ) : (
                <p className="text-[clamp(2.4rem,8vw,3.5rem)] font-semibold leading-none tracking-tight">{item.mark}</p>
              )}
              {item.image && !item.solidCaption ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.94)_0%,rgba(0,0,0,0.82)_26%,rgba(0,0,0,0.2)_48%,rgba(0,0,0,0)_70%)]"
                />
              ) : null}
              <div className={item.image ? `absolute inset-x-0 bottom-0 p-5 sm:p-6 ${item.solidCaption ? 'bg-neutral-950' : ''}` : 'mt-6'}>
                <h3 className="text-2xl font-semibold leading-none tracking-tight sm:text-3xl">{item.title}</h3>
                <p className="mt-2 max-w-xl text-sm leading-5 text-white/85 sm:text-base">{item.detail}</p>
              </div>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default ProofSequence;
