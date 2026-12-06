import React, { Fragment } from 'react';
import { motion } from 'framer-motion';
import { Download, ExternalLink, Eye } from 'lucide-react';
import unsplashData from '@/data/unsplash-photos.json';
import pexelsData from '@/data/pexels-photos.json';
import photoMatches from '@/data/photo-matches.json';
import { mergePhotoSets } from '@/lib/photo-merge';
import { combineTotals, labeledTotals } from '@/lib/photo-stats';

const combined = labeledTotals(combineTotals(unsplashData.profile, pexelsData.profile));
const photos = mergePhotoSets(unsplashData.photos, pexelsData.photos, photoMatches);

const creditLinks = (photo: (typeof photos)[number]) =>
  photo.sources.map((source, index) => (
    <Fragment key={source.name}>
      {index > 0 ? ' and ' : null}
      <a
        href={source.href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline-offset-2 hover:underline"
      >
        {source.name}
      </a>
    </Fragment>
  ));

const UnsplashSection = () => {
  return (
    <section id="photos" className="px-6 py-24 md:py-32">
      <motion.div
        className="mx-auto max-w-6xl"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <motion.p
              className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              Photos
            </motion.p>
            <motion.h2
              className="text-balance text-4xl font-bold md:text-6xl"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              Unsplash and Pexels
            </motion.h2>
            <motion.p
              className="mt-4 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Photos I have shared on Unsplash and Pexels.
            </motion.p>
          </div>

          <motion.div
            className="flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {combined.viewLabel ? (
              <span className="inline-flex min-h-10 items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium">
                <Eye className="size-4 text-muted-foreground" aria-hidden="true" />
                {combined.viewLabel}
              </span>
            ) : null}
            {combined.downloadLabel ? (
              <span className="inline-flex min-h-10 items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium">
                <Download className="size-4 text-muted-foreground" aria-hidden="true" />
                {combined.downloadLabel}
              </span>
            ) : null}
          </motion.div>
        </div>

        <motion.div
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {photos.map((photo) => {
            const merged = photo.sources.length > 1;
            const Card = merged ? motion.article : motion.a;
            const cardProps = merged
              ? {}
              : {
                  href: photo.sources[0].href,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                };

            return (
              <Card
                key={photo.id}
                {...cardProps}
                className="surface-card group block overflow-hidden rounded-xl"
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <div className="aspect-[4/5] overflow-hidden bg-muted">
                  {merged ? (
                    <a
                      href={photo.sources[0].href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full w-full"
                    >
                      <img
                        src={photo.image}
                        alt={photo.title}
                        className="media-outline h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </a>
                  ) : (
                    <img
                      src={photo.image}
                      alt={photo.title}
                      className="media-outline h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">
                      Photo by Rodney Gainous Jr on {merged ? creditLinks(photo) : photo.sources[0].name}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-muted-foreground">
                      {photo.viewLabel ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Eye className="size-3.5" aria-hidden="true" />
                          {photo.viewLabel}
                        </span>
                      ) : null}
                      {photo.downloadLabel ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Download className="size-3.5" aria-hidden="true" />
                          {photo.downloadLabel}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  {merged ? null : <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
                </div>
              </Card>
            );
          })}
        </motion.div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={unsplashData.profile.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-4 py-2 font-medium transition-[background-color,border-color] hover:border-primary/30 hover:bg-muted/50"
          >
            View Unsplash
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
          <a
            href={pexelsData.profile.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-4 py-2 font-medium transition-[background-color,border-color] hover:border-primary/30 hover:bg-muted/50"
          >
            View Pexels
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </motion.div>
    </section>
  );
};

export default UnsplashSection;
