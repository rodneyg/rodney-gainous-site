const base = import.meta.env.BASE_URL;
const portraitJpeg = `${base}temp-avatar.jpg`;
const portraitWebp = `${base}rodney-portrait.webp`;
const portraitSizes = '(min-width: 768px) 40rem, calc(100vw - 1.5rem)';

const Hero = () => {
  return (
    <section className="relative min-h-0 w-full shrink-0 basis-[calc(100%-4.75rem)] overflow-hidden">
      <div className="absolute inset-3 overflow-hidden rounded-[1.75rem] bg-neutral-950 shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_18px_40px_rgba(0,0,0,0.12)] md:inset-y-6 md:inset-x-auto md:left-1/2 md:w-[min(40rem,calc(100%-3rem))] md:-translate-x-1/2 md:rounded-[2rem] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_18px_40px_rgba(0,0,0,0.45)]">
        <picture>
          <source type="image/webp" srcSet={`${portraitWebp} 483w`} sizes={portraitSizes} />
          <img
            src={portraitJpeg}
            srcSet={`${portraitJpeg} 483w`}
            sizes={portraitSizes}
            width={483}
            height={483}
            alt="Rodney Gainous Jr. smiling outdoors"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </picture>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(0,0,0,0.74) 0%, rgba(0,0,0,0.4) 18%, rgba(0,0,0,0.08) 38%, rgba(0,0,0,0) 56%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-5 sm:px-7 sm:pb-7">
          <h2 className="text-[1.75rem] font-semibold leading-none tracking-tight text-white sm:text-4xl [text-shadow:0_1px_16px_rgba(0,0,0,0.35)]">
            Rodney Gainous Jr.
          </h2>
          <p className="mt-2 text-sm font-medium text-white/85 sm:text-base [text-shadow:0_1px_10px_rgba(0,0,0,0.35)]">
            AI engineer
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
