import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { chromium, devices } from 'playwright-core';
import { createServer as createViteServer } from 'vite';

let vite;
let server;
let browser;
let url;

before(async () => {
  vite = await createViteServer({
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  server = createServer(vite.middlewares);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  await vite?.close();
  server?.close();
});

async function onPage(options, check) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(8_000);
  try {
    await page.route('**/*', (route) => {
      const requestUrl = route.request().url();
      // Keep tests independent of external image, video, and analytics hosts.
      if (!requestUrl.startsWith(url)) return route.abort();
      return route.continue();
    });
    await check(page);
  } finally {
    await page.context().close();
  }
}

async function expectSlide(page, index) {
  await page.waitForFunction((index) => {
    const deck = document.querySelector('.portfolio-deck');
    const status = document.querySelector('.portfolio-controls [aria-live]');
    return deck && status?.textContent.startsWith(`${index + 1} /`) &&
      Math.abs(deck.scrollLeft - index * deck.clientWidth) < 1;
  }, index);
}

test('wheel, arrows and native horizontal gestures snap one full-width slide at a time', async () => {
  await onPage({ viewport: { width: 1280, height: 900 } }, async (page) => {
    await page.goto(url);
    await expectSlide(page, 0);
    const deck = page.getByRole('main', { name: 'Portfolio slides' });
    const slides = deck.locator(':scope > .portfolio-slide');
    assert.equal(await slides.count(), 13);
    const [width, height, snapType] = await deck.evaluate((element) => [
      element.clientWidth, element.clientHeight, getComputedStyle(element).scrollSnapType,
    ]);
    assert.equal(width, 1280);
    assert.equal(snapType, 'x mandatory');
    assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), 900);
    for (const slide of await slides.all()) {
      assert.deepEqual(await slide.evaluate((element) => [element.offsetWidth, element.offsetHeight]), [width, height]);
    }

    await page.waitForFunction(() => {
      const hero = document.querySelector('.portfolio-slide');
      return hero.scrollHeight - hero.clientHeight > 1;
    });
    await page.mouse.move(640, 400);
    await page.mouse.wheel(0, 160);
    await expectSlide(page, 0);
    await page.keyboard.press('ArrowRight');
    await expectSlide(page, 1);
    await page.keyboard.press('ArrowRight');
    await expectSlide(page, 2);
    await page.keyboard.press('ArrowLeft');
    await expectSlide(page, 1);
    await page.getByRole('button', { name: 'Previous slide' }).click();
    await expectSlide(page, 0);

    await page.mouse.move(100, 250);
    const horizontal = await deck.evaluate((element) => element.dispatchEvent(
      new WheelEvent('wheel', { deltaX: 120, deltaY: 30, bubbles: true, cancelable: true }),
    ));
    assert.equal(horizontal, true);
    await page.mouse.wheel(width, 0);
    await expectSlide(page, 1);

    const previous = page.getByRole('button', { name: 'Previous slide' });
    await previous.click();
    await expectSlide(page, 0);
    const introduction = page.locator('.portfolio-slide[aria-label="Introduction"]');
    assert.equal(await introduction.locator('img[alt="Rodney Gainous Jr. smiling outdoors"]').count(), 1);
    assert.match(await introduction.innerText(), /AutoFighterPro/);
    assert.match(await introduction.innerText(), /ScreenHawk/);
    assert.equal(await introduction.locator('a[href="#podcast"]').count(), 1);
    assert.equal(await introduction.locator('a[href="#photos"]').count(), 1);
    assert.doesNotMatch(await introduction.innerText(), /I build/);
    await page.locator('header').getByRole('link', { name: 'Projects' }).click();
    await expectSlide(page, 2);
  });
});

test('overflow scrolls vertically without advancing the deck, and section links still work', async () => {
  await onPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' }, async (page) => {
    await page.goto(`${url}/#projects`);
    await expectSlide(page, 2);
    const projects = page.locator('.portfolio-slide[aria-label="Projects"]');
    assert.equal(await projects.evaluate((element) => element.scrollTop), 0);
    await page.mouse.move(100, 300);
    await page.mouse.wheel(0, 500);
    await page.waitForFunction(() => document.querySelector('#projects').parentElement.scrollTop > 0);
    await expectSlide(page, 2);

    await projects.evaluate(async (element) => {
      const images = [...element.querySelectorAll('img')];
      images.forEach((image) => { image.loading = 'eager'; });
      await Promise.all(images.map((image) => image.decode().catch(() => {})));
      element.scrollTo({ top: element.scrollHeight, behavior: 'instant' });
    });
    await page.waitForFunction(() => {
      const element = document.querySelector('.portfolio-slide[aria-label="Projects"]');
      return Math.abs(element.scrollHeight - element.clientHeight - element.scrollTop) <= 1;
    });
    assert.ok(await projects.evaluate((element) =>
      Math.abs(element.scrollHeight - element.clientHeight - element.scrollTop) <= 1,
    ));
    // Even at the bottom, wheel input inside a tall slide stays in that slide.
    const prevented = await projects.evaluate((element) => !element.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 500, bubbles: true, cancelable: true }),
    ));
    assert.equal(prevented, false);
    await expectSlide(page, 2);

    await page.locator('header').getByRole('link', { name: 'Contact' }).click();
    await expectSlide(page, 12);
    assert.equal(new URL(page.url()).hash, '#contact');
    assert.equal(await page.getByRole('button', { name: 'Next slide' }).getAttribute('aria-disabled'), 'true');
  });
});

test('malformed hashes leave the portfolio on its first slide', async () => {
  for (const hash of ['#%', '#%E0%A4%A']) {
    await onPage({ viewport: { width: 1280, height: 900 } }, async (page) => {
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(`${url}/${hash}`);
      await expectSlide(page, 0);
      assert.deepEqual(errors, []);
    });
  }
});

test('direct section hashes select their containing slide during startup', async () => {
  await onPage({ viewport: { width: 1280, height: 720 } }, async (page) => {
    await page.goto(`${url}/#projects`, { waitUntil: 'networkidle' });
    await expectSlide(page, 2);
    for (const [hash, index] of [['#ai-research', 3], ['#contact', 12]]) {
      await page.goto(`${url}/${hash}`, { waitUntil: 'networkidle' });
      await expectSlide(page, index);
      assert.equal(new URL(page.url()).hash, hash);
    }
  });
});

test('tab focus moves the deck to the newly focused slide after project filters empty the current slide', async () => {
  await onPage({ viewport: { width: 390, height: 844 } }, async (page) => {
    await page.goto(`${url}/#projects`);
    await expectSlide(page, 2);

    const projects = page.locator('.portfolio-slide[aria-label="Projects"]');
    await page.getByRole('textbox', { name: 'Search projects' }).fill('no-project-should-match');
    await page.getByText('No projects found').waitFor();
    await page.keyboard.press('Escape');
    await projects.focus();

    for (let index = 0; index < 8; index += 1) await page.keyboard.press('Tab');

    const research = page.locator('.portfolio-slide[aria-label="AI Research"]');
    const focusState = await research.evaluate((slide) => {
      const rect = slide.getBoundingClientRect();
      return {
        focused: document.activeElement === slide,
        status: document.querySelector('.portfolio-controls [aria-live]').textContent,
        scrollLeft: document.querySelector('.portfolio-deck').scrollLeft,
        rect: [Math.round(rect.left), Math.round(rect.right)],
      };
    });
    assert.equal(focusState.focused, true);
    assert.equal(focusState.status, '4 / 13 · AI Research');
    assert.equal(focusState.scrollLeft, 3 * 390);
    assert.deepEqual(focusState.rect, [0, 390]);
  });
});

test('Ask Rodney question input meets the mobile touch target minimum', async () => {
  await onPage({ viewport: { width: 390, height: 844 } }, async (page) => {
    await page.goto(`${url}/#ai-engineer`);
    await expectSlide(page, 4);

    const input = await page.getByRole('textbox', { name: 'Ask a question' }).boundingBox();
    assert.ok(input && input.height >= 24, `expected a touch target at least 24px high, received ${input?.height}px`);
  });
});

test('Ask Rodney uses a small avatar asset for its small chat portrait', async () => {
  await onPage({ viewport: { width: 390, height: 844 } }, async (page) => {
    await page.goto(`${url}/#ai-engineer`);
    await expectSlide(page, 4);
    const avatar = page.locator('#ai-engineer img[alt="Rodney"]').first();
    await avatar.evaluate((image) => image.decode());
    const dimensions = await avatar.evaluate((image) => [image.naturalWidth, image.naturalHeight]);
    assert.deepEqual(dimensions, [64, 64]);
    assert.match(await avatar.getAttribute('src'), /rodney-avatar-64\.jpg$/);
  });
});

test('mobile swipes and menu links navigate the same deck', async () => {
  await onPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' }, async (page) => {
    await page.goto(url);
    await expectSlide(page, 0);
    const session = await page.context().newCDPSession(page);
    const touch = (type, x) => session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: x === undefined ? [] : [{ x, y: 280 }],
    });
    await touch('touchStart', 350);
    for (let x = 320; x >= 30; x -= 30) await touch('touchMove', x);
    await touch('touchEnd');
    await expectSlide(page, 1);

    const trigger = page.getByRole('button', { name: 'Open navigation menu' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Navigation' });
    await dialog.evaluate(async (element) => {
      await Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => {})));
    });
    const close = dialog.getByRole('button', { name: 'Close', exact: true });
    const closeTarget = await close.boundingBox();
    assert.ok(closeTarget && closeTarget.width >= 44 && closeTarget.height >= 44);
    const themeTarget = await dialog.getByRole('button', { name: 'Toggle theme' }).boundingBox();
    assert.ok(themeTarget && themeTarget.x + themeTarget.width <= closeTarget.x);

    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Open navigation menu');

    await trigger.click();
    await dialog.getByRole('link', { name: 'Writing' }).click();
    await expectSlide(page, 7);
    assert.equal(new URL(page.url()).hash, '#writing');
  });
});

test('all three sample AI prototypes update independently on desktop and mobile', async () => {
  for (const options of [
    { viewport: { width: 1280, height: 900 } },
    devices['iPhone 13'],
  ]) {
    await onPage({ ...options, reducedMotion: 'reduce' }, async (page) => {
      await page.goto(`${url}/#ai-research`);
      await expectSlide(page, 3);
      const lab = page.getByRole('region', { name: 'AI Prototype Lab' });
      assert.equal(await lab.getByRole('article').count(), 3);
      assert.ok(await lab.getByText('Try three interactive simulations with sample data.').isVisible());

      const cases = [
        ['Test report', 'Release still on hold', 'Release notes', 'Ready for review'],
        ['Approve once', 'Approved in simulation', 'Preview plan', 'Waiting for approval'],
        ['Higher accuracy', 'Careful profile', 'Faster replies', 'Fast profile'],
      ];
      for (const [alternate, result] of cases) {
        const button = lab.getByRole('button', { name: alternate });
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        assert.ok(await lab.getByRole('status').filter({ hasText: result }).isVisible());
        await expectSlide(page, 3);
      }
      for (const [alternate, result, initial, initialResult] of cases) {
        assert.ok(await lab.getByRole('status').filter({ hasText: result }).isVisible());
        await lab.getByRole('button', { name: initial }).press('Enter');
        assert.equal(await lab.getByRole('button', { name: alternate }).getAttribute('aria-pressed'), 'false');
        assert.ok(await lab.getByRole('status').filter({ hasText: initialResult }).isVisible());
      }
    });
  }
});

test('the code review research card links to the current demo', async () => {
  await onPage({ reducedMotion: 'reduce' }, async (page) => {
    await page.goto(`${url}/#ai-research`);
    await expectSlide(page, 3);
    const research = page.getByRole('region', { name: 'AI Research', exact: true });
    const simulation = research.getByRole('heading', { name: 'Code Review Signal vs Noise' })
      .locator('xpath=../..').getByRole('link', { name: 'Visit', exact: true });
    assert.equal(await simulation.getAttribute('href'), 'https://ai-code-review-demo.vercel.app/');
  });
});

test('the deck fetches Shorts on first visit to each media slide', async () => {
  await onPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }, async (page) => {
    const requestedChannels = [];
    await page.route('**/api/top-youtube-shorts?*', async (route) => {
      const channel = new URL(route.request().url()).searchParams.get('channel');
      requestedChannels.push(channel);
      await route.fulfill({ json: { shorts: [{
        id: 'fixture1234',
        title: `Live ${channel} Short`,
        views: 300,
        viewLabel: '300 views',
        href: 'https://www.youtube.com/shorts/fixture1234',
        thumbnail: 'https://i.ytimg.com/vi/fixture1234/frame0.jpg',
      }] } });
    });

    await page.goto(url);
    await expectSlide(page, 0);
    await page.locator('header').getByRole('link', { name: 'Projects' }).click();
    await expectSlide(page, 2);
    assert.deepEqual(requestedChannels, []);

    await page.locator('header').getByRole('link', { name: 'Podcast' }).click();
    await expectSlide(page, 8);
    const podcastShort = page.getByRole('link', { name: /Live podcast Short/ });
    await podcastShort.waitFor();
    assert.deepEqual(requestedChannels, ['podcast']);

    const next = page.getByRole('button', { name: 'Next slide' });
    const previous = page.getByRole('button', { name: 'Previous slide' });
    await next.click();
    await expectSlide(page, 9);
    await page.getByRole('link', { name: /Live personal Short/ }).waitFor();
    await previous.click();
    await expectSlide(page, 8);
    await podcastShort.waitFor();
    assert.deepEqual(requestedChannels, ['podcast', 'personal']);
  });
});

test('the YouTube slide stays available when the Shorts response contains an invalid row', async () => {
  await onPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }, async (page) => {
    const liveShort = {
      id: 'fixture1234',
      title: 'Fixture live Short',
      views: 300,
      viewLabel: '300 views',
      href: 'https://www.youtube.com/shorts/fixture1234',
      thumbnail: 'https://i.ytimg.com/vi/fixture1234/frame0.jpg',
    };
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    let payload = { shorts: [null, { ...liveShort, title: {} }, liveShort] };
    await page.route('**/api/top-youtube-shorts?channel=personal', (route) =>
      route.fulfill({ json: payload }),
    );

    const openYouTube = async (navigate) => {
      await Promise.all([
        page.waitForResponse((response) => response.url().endsWith('/api/top-youtube-shorts?channel=personal')),
        navigate(),
      ]);
      await expectSlide(page, 9).catch((error) => {
        assert.deepEqual(pageErrors, []);
        throw error;
      });
    };

    await openYouTube(() => page.goto(`${url}/#youtube`));
    const youtube = page.getByRole('region', { name: 'YouTube', exact: true });
    const short = youtube.getByRole('link', { name: /Fixture live Short/ });
    await short.waitFor();
    assert.equal(await short.getAttribute('href'), liveShort.href);

    for (const response of [{ shorts: [null] }, null, { shorts: 'unavailable' }]) {
      payload = response;
      await openYouTube(() => page.reload());
      await youtube.getByRole('link', { name: /Still pasting code into ChatGPT/ }).waitFor();
    }
    assert.deepEqual(pageErrors, []);
  });
});

test('Ask Rodney is reachable in the deck and answers without advancing the slide', async () => {
  await onPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' }, async (page) => {
    await page.goto(`${url}/#ai-engineer`);
    await expectSlide(page, 4);

    const showcase = page.getByRole('region', { name: 'Ask Rodney', exact: true });
    await showcase.getByText(/Hey.*I'm Rodney's AI/).waitFor({ timeout: 20_000 });
    await showcase.getByRole('button', { name: 'What have you built?' }).click();
    await showcase.getByText(/AI safety simulations, bias detection systems/).waitFor();
    await showcase.getByRole('button', { name: "What's your best work?" }).waitFor({ timeout: 20_000 });

    const input = showcase.getByRole('textbox', { name: 'Ask a question' });
    assert.equal(await input.getAttribute('placeholder'), 'Ask anything…');
    const send = showcase.getByRole('button', { name: 'Send' });
    const sendBox = await send.boundingBox();
    assert.ok(sendBox.width >= 44 && sendBox.height >= 44, 'Send button meets the 44px touch target');
    await input.fill('   ');
    assert.equal(await send.isDisabled(), true);
    await input.press('Enter');
    assert.equal(await input.inputValue(), '   ');
    const question = 'What is your tech stack?';
    await input.fill(`  ${question}  `);
    assert.equal(await send.isEnabled(), true);
    await input.press('ArrowLeft');
    await expectSlide(page, 4);
    assert.equal(await input.evaluate((element) => element.selectionStart), question.length + 3);
    await input.press('Enter');
    await showcase.getByText(question, { exact: true }).waitFor();
    await showcase.getByText(/Claude Code for agentic sessions, Cursor for in-editor flow/).waitFor();
    await showcase.getByRole('button', { name: 'How do you approach automation?' }).waitFor();
    assert.equal(await input.inputValue(), '');
    await expectSlide(page, 4);
    await page.getByRole('button', { name: 'Next slide' }).click();
    await expectSlide(page, 5);
  });
});

test('the Podcast slide is media first and keeps the listen links and clips', async () => {
  await onPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }, async (page) => {
    await page.goto(`${url}/#podcast`);
    await expectSlide(page, 8);
    const podcast = page.getByRole('region', { name: 'Podcast', exact: true });

    await podcast.getByRole('heading', { name: 'Beat The Odds', exact: true }).waitFor();
    await podcast.getByText('with Dre, Rodney, and Brylan', { exact: true }).waitFor();
    assert.equal(await podcast.getByText('I co-host Beat The Odds').count(), 0);
    assert.equal(await podcast.getByText('We started it in 2022').count(), 0);

    const links = [
      ['Apple Podcasts', 'https://podcasts.apple.com/us/podcast/beat-the-odds-with-dre-rodney-brylan/id1639175138'],
      ['Spotify', 'https://open.spotify.com/show/1ZgWdURhqi0S2q2SExfqbW'],
      ['YouTube', 'https://www.youtube.com/@beattheoddspod'],
      ['Patreon', 'https://www.patreon.com/BeatTheOddsPod'],
      ['Instagram', 'https://www.instagram.com/btopodofficial/'],
    ];
    for (const [name, href] of links) {
      const link = podcast.getByRole('link', { name: new RegExp(`^${name}`) });
      assert.equal(await link.getAttribute('href'), href);
    }

    await podcast.getByRole('button', { name: /Play Anthropic/ }).click();
    const youtube = podcast.locator('iframe[src*="youtube.com/embed/3JFbudnWiB8"]');
    await youtube.waitFor();
    assert.match(await youtube.getAttribute('src'), /https:\/\/www\.youtube\.com\/embed\/3JFbudnWiB8/);

    const spotify = podcast.locator('iframe[title^="Spotify:"]');
    const apple = podcast.locator('iframe[title^="Apple Podcasts:"]');
    assert.equal(await spotify.getAttribute('src'), 'https://open.spotify.com/embed/episode/0WxjNo1pTiV3qE4F0Lt4DB');
    assert.equal(await apple.getAttribute('src'), 'https://embed.podcasts.apple.com/us/podcast/id1639175138?i=1000804241190');
    assert.equal(await spotify.getAttribute('loading'), 'lazy');
    assert.equal(await apple.getAttribute('loading'), 'lazy');

    await podcast.getByRole('link', { name: /AI Trust Breakdown Is Coming/ }).waitFor();
  });
});

test('the AutoFighterPro card links to four verified demo videos and the repo', async () => {
  await onPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }, async (page) => {
    await page.goto(`${url}/#projects`);
    await expectSlide(page, 2);
    const projects = page.getByRole('region', { name: 'Projects', exact: true });
    const heading = projects.getByRole('heading', { name: 'AutoFighterPro', exact: true });
    await heading.scrollIntoViewIfNeeded();
    const card = heading.locator('xpath=ancestor::div[contains(@class,"enhanced-card")][1]');

    // The card leads with the V4 Dagganoth video; the other clips sit in the details layer.
    const lead = card.locator('.project-media > a');
    assert.equal(await lead.getAttribute('href'), 'https://www.youtube.com/watch?v=QLvFNIMU-_k');
    assert.equal(await card.getByRole('link', { name: 'Watch on YouTube', exact: true }).getAttribute('href'), 'https://www.youtube.com/watch?v=QLvFNIMU-_k');
    await card.locator('.project-expand').click();
    await page.waitForTimeout(300);

    const videos = [
      ['RsBots promo', 'https://www.youtube.com/watch?v=4Rs5LXbJPMg'],
      ['Three bots running', 'https://www.youtube.com/watch?v=I4TMz2Kw1x4'],
      ['75k exp / hour', 'https://www.youtube.com/watch?v=3xbhfX58D7A'],
    ];
    for (const [name, href] of videos) {
      assert.equal(await card.getByRole('link', { name }).getAttribute('href'), href);
    }

    const source = card.getByRole('link', { name: 'Source' });
    assert.equal(await source.getAttribute('href'), 'https://github.com/rodneyg/AutoFighterPro');
  });
});

test('fresh section links land on the section after images load', async () => {
  const sections = [
    ['#projects', 2, 'Selected Projects', 'Projects'],
    ['#experience', 6, 'Professional Journey', 'Experience'],
    ['#writing', 7, 'Writing', 'Writing'],
    ['#podcast', 8, 'Beat The Odds', 'Podcast'],
    ['#about', 11, 'About Me', 'About'],
  ];

  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await onPage({ viewport, reducedMotion: 'reduce' }, async (page) => {
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);

      for (const [hash, index, heading, label] of sections) {
        await page.goto(`${url}/${hash}`);
        await expectSlide(page, index);
        const title = page.getByRole('heading', { name: heading, exact: true });
        await title.waitFor();
        const place = await page.evaluate((sectionId) => {
          const header = document.querySelector('header').getBoundingClientRect();
          const section = document.getElementById(sectionId);
          const slide = section.closest('.portfolio-slide').getBoundingClientRect();
          const headingBox = section.querySelector('h2, h3').getBoundingClientRect();
          return {
            headerBottom: header.bottom,
            headingTop: headingBox.top,
            headingBottom: headingBox.bottom,
            slideTop: slide.top,
            slideBottom: slide.bottom,
            slideLeft: slide.left,
            slideRight: slide.right,
          };
        }, hash.slice(1));
        assert.ok(place.slideLeft > -2 && place.slideLeft < 2, `${hash} slide is in view`);
        assert.ok(place.headingTop >= place.headerBottom - 1, `${hash} heading is below the header`);
        assert.ok(place.headingBottom <= place.slideBottom, `${hash} heading is inside the slide`);
        assert.equal(await page.getByRole('button', { name: `Copy link to ${label}` }).count(), 1);

        await page.reload();
        await expectSlide(page, index);
      }

      await page.goto(`${url}/#podcast`);
      await expectSlide(page, 8);
      const copy = page.getByRole('button', { name: 'Copy link to Podcast' });
      await copy.waitFor();
      const copyBox = await copy.boundingBox();
      assert.ok(
        copyBox && copyBox.width >= 44 && copyBox.height >= 44,
        `copy control is ${copyBox?.width} by ${copyBox?.height}`,
      );

      await page.evaluate(() => {
        const deck = document.querySelector('.portfolio-deck');
        deck.scrollLeft = 0;
        document.querySelector('#podcast img').dispatchEvent(new Event('load'));
      });
      await expectSlide(page, 8);

      await copy.click();
      await page.getByRole('button', { name: 'Copied link to Podcast' }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${url}/#podcast`);
      await expectSlide(page, 8);

      await page.getByRole('button', { name: 'Next slide' }).click();
      await expectSlide(page, 9);
      await page.evaluate(() => {
        document.querySelector('#podcast img').dispatchEvent(new Event('load'));
      });
      await expectSlide(page, 9);
    });
  }
});

test('project cards lead with media and keep details behind hover, focus, or Details', async () => {
  const shown = ['Vouch', 'ScreenHawk', 'SeenClearly', 'Reddit Post Time Analyzer', 'AutoFighterPro', 'Did TikTok Get Banned?', 'TempleToss'];
  await onPage({ viewport: { width: 1280, height: 900 } }, async (page) => {
    await page.goto(url + '/#projects');
    await expectSlide(page, 2);
    const projects = page.locator('#projects');
    const titles = await projects.locator('.project-media-card h3').allTextContents();
    assert.deepEqual(titles, shown);
    const text = await projects.textContent();
    for (const removed of ['SafeDose', 'Phantom Audio Lab', 'Nearby Awareness']) {
      assert.ok(!text.includes(removed), removed + ' is not shown in Projects');
    }
    for (const name of shown) {
      const card = projects.locator('[data-project-card="' + name + '"]');
      const media = card.locator('.project-media img');
      assert.equal(await media.count(), 1, name + ' leads with one media element');
      await media.scrollIntoViewIfNeeded();
      if ((await media.getAttribute('src')).startsWith('/')) {
        await page.waitForFunction((el) => el.complete && el.naturalWidth > 0, await media.elementHandle());
      }
      assert.ok((await media.getAttribute('alt')).length > 10, name + ' media has alt text');
      assert.ok(await media.isVisible(), name + ' media is visible');
      assert.ok(await card.locator('h3').isVisible(), name + ' shows its name');
      assert.equal(await card.locator('.project-caption').count(), 1, name + ' has one caption');
      assert.ok(await card.locator('.project-caption').isVisible(), name + ' caption is visible');
      const links = card.locator('a[href^="https://"]');
      assert.ok((await links.count()) >= 1, name + ' has a link');
      assert.equal(await card.locator('.project-media-description').isVisible(), false, name + ' hides its description by default');
    }
    const vouch = projects.locator('[data-project-card="Vouch"]');
    await vouch.hover();
    await page.waitForTimeout(300);
    assert.equal(await vouch.locator('.project-media-description').isVisible(), true, 'hover shows the description on desktop');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    assert.equal(await vouch.locator('.project-media-description').isVisible(), false, 'description hides again after hover');
    await vouch.getByRole('button', { name: 'Details' }).focus();
    await page.waitForTimeout(300);
    assert.equal(await vouch.locator('.project-media-description').isVisible(), true, 'keyboard focus shows the description on desktop');
    const hawk = projects.locator('[data-project-card="ScreenHawk"]');
    assert.equal(await hawk.getByRole('link', { name: 'Install from source', exact: true }).getAttribute('href'), 'https://github.com/rodneyg/ScreenHawk');
  });

  await onPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page) => {
    await page.goto(url + '/#projects');
    await expectSlide(page, 2);
    const vouch = page.locator('#projects [data-project-card="Vouch"]');
    await vouch.scrollIntoViewIfNeeded();
    const toggle = vouch.locator('.project-expand');
    assert.ok(await toggle.isVisible(), 'touch screens show a Details button');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await vouch.locator('.project-media-description').isVisible(), false, 'description is hidden on mobile by default');
    await toggle.tap();
    await page.waitForTimeout(300);
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(await vouch.locator('.project-media-description').isVisible(), true, 'Details shows the description on mobile');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, 'no horizontal overflow at 390 px');
  });
});

test('the photography slide shows Pexels photos and combined Unsplash and Pexels totals', async () => {
  const unsplashData = JSON.parse(await import('node:fs/promises').then((fs) => fs.readFile(new URL('../src/data/unsplash-photos.json', import.meta.url), 'utf8')));
  const pexelsData = JSON.parse(await import('node:fs/promises').then((fs) => fs.readFile(new URL('../src/data/pexels-photos.json', import.meta.url), 'utf8')));
  const photoMatches = JSON.parse(await import('node:fs/promises').then((fs) => fs.readFile(new URL('../src/data/photo-matches.json', import.meta.url), 'utf8')));
  const { combineTotals, labeledTotals } = await import('../scripts/photo-stats.mjs');
  const { mergePhotoSets } = await import('../scripts/photo-merge.mjs');
  const combined = labeledTotals(combineTotals(unsplashData.profile, pexelsData.profile));
  const gallery = mergePhotoSets(unsplashData.photos, pexelsData.photos, photoMatches);
  const merged = gallery.filter((photo) => photo.sources.length > 1);

  await onPage({ viewport: { width: 390, height: 844 } }, async (page) => {
    await page.goto(`${url}/#photos`, { waitUntil: 'networkidle' });
    await expectSlide(page, 10);
    const slide = page.locator('.portfolio-slide[aria-label="Photography"]');
    assert.equal(await slide.getByRole('heading', { name: 'Unsplash and Pexels' }).count(), 1);
    assert.equal(await slide.getByText(combined.viewLabel, { exact: true }).count(), 1);
    assert.equal(await slide.getByText(combined.downloadLabel, { exact: true }).count(), 1);
    assert.equal(await slide.getByRole('link', { name: 'View Pexels' }).count(), 1);
    const images = await slide.locator('.surface-card img').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('src')));
    assert.equal(images.length, gallery.length);
    assert.equal(new Set(images).size, images.length);
    assert.equal(await slide.locator('a[href*="pexels.com/photo/"]').count(), pexelsData.photos.length);
    assert.ok(await slide.getByText('Photo by Rodney Gainous Jr on Pexels').count() >= 1);
    for (const photo of merged) {
      const unsplashHref = photo.sources.find((source) => source.name === 'Unsplash').href;
      const pexelsHref = photo.sources.find((source) => source.name === 'Pexels').href;
      const card = slide.locator('.surface-card').filter({ has: page.locator(`img[src="${photo.image}"]`) });
      assert.equal(await card.locator(`a[href="${unsplashHref}"]`).count(), 2);
      assert.equal(await card.locator(`a[href="${pexelsHref}"]`).count(), 1);
      assert.equal(await card.getByRole('link', { name: 'Unsplash', exact: true }).count(), 1);
      assert.equal(await card.getByRole('link', { name: 'Pexels', exact: true }).count(), 1);
      assert.ok(await card.getByText(photo.viewLabel, { exact: true }).count() >= 1);
      assert.ok(await card.getByText(photo.downloadLabel, { exact: true }).count() >= 1);
    }
  });
});
