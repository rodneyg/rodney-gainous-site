export function hashIdFromLocation(hash = window.location.hash): string {
  if (!hash || hash === '#') return '';
  const raw = hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

// The header is a grid row above the slides. Only an overlap (sticky or fixed) needs an offset.
function headerCover(slide: HTMLElement): number {
  const header = document.querySelector('header');
  if (!(header instanceof HTMLElement)) return 0;
  const overlap = header.getBoundingClientRect().bottom - slide.getBoundingClientRect().top;
  return overlap > 0 ? overlap : 0;
}

function jumpTo(deck: HTMLElement, left: number) {
  deck.style.scrollSnapType = 'none';
  deck.scrollLeft = left;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (deck.style.scrollSnapType === 'none') deck.style.scrollSnapType = '';
    });
  });
}

// Put the hashed section's slide in view, then pin that section to the top of the slide.
// Assigning scrollLeft avoids ScrollBehavior "instant", which throws in some Safari versions,
// and it ignores the page-wide smooth scroll rule.
export function alignPortfolioToHash(deck: HTMLElement): number | null {
  const id = hashIdFromLocation();
  if (!id) return null;
  const target = document.getElementById(id);
  if (!(target instanceof HTMLElement) || !deck.contains(target)) return null;
  const slide = target.closest<HTMLElement>('.portfolio-slide');
  if (!slide) return null;
  const index = Array.from(deck.children).indexOf(slide);
  if (index < 0 || deck.clientWidth <= 0) return null;

  if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);

  const left = index * deck.clientWidth;
  if (Math.abs(deck.scrollLeft - left) >= 1) jumpTo(deck, left);

  const delta = target.getBoundingClientRect().top - slide.getBoundingClientRect().top - headerCover(slide);
  if (Math.abs(delta) > 1) slide.scrollTop += delta;

  return index;
}
