# 讀島 · 臺灣華語閱讀

An offline-first reading app for adults who already speak Mandarin and want to recognize Traditional Chinese as used in Taiwan. Menus, settings, and practice instructions are in English. Examples and readings use Traditional Chinese. Tap **Show English** in an original reading to see its translation, or tap individual words for pronunciation and meanings. **Learn → Practice Zhuyin** includes all 37 symbols, tone examples, and a quiz that matches the symbols to Pinyin spellings.

## Install on iPhone

1. Open the deployed site in **Safari** while connected to the internet.
2. Tap **Share → Add to Home Screen**. If Safari shows an **Open as Web App** option, leave it on. Tap **Add**.
3. Open **讀島** from the Home Screen while you’re still online. When the header shows **Ready offline**, the initial offline download is complete.

Practice is saved in the app’s IndexedDB. In **Settings → Progress backup**, choose **Export backup** to keep a JSON copy. On the other device, choose **Import backup** and confirm replacement. Safari and the installed app can use separate storage containers, so start practicing in the Home Screen app or transfer a backup after installing.

## Run and verify

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The production output is `dist/`. To test offline manually, serve it with `npm run preview`, open the app online, wait for **Ready offline**, switch the browser offline, and reload. The development server intentionally skips service-worker registration. Playwright runs the built app, so rebuild before running the browser suite. To use system Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its absolute path.

## Update content and redeploy

- Edit `data/course.tsv` for editorial course content and `src/data/passages.ts` for graded passages. Each passage specifies word boundaries for reliable definitions in context.
- See [data sources, terms and regeneration steps](data/SOURCES.md) for all upstream files, checksums and attribution. Run `python3 scripts/build-data.py /path/to/snapshots` and commit the updated JSON alongside its inputs. Check all course and passage changes for Taiwan readings and Traditional forms.
- Push to `main` or run **Deploy to GitHub Pages** from the repository’s **Actions** tab. The workflow builds the relative-path PWA and deploys the artifact. In **Settings → Pages**, set the build source to **GitHub Actions** once per repository. Repository settings require an account with Pages administration.
- Workbox replaces its precache on deployment. Keep stable card headwords across content updates so returning learners retain scheduling history. Backup schema changes should include a migration or version-aware importer.

## Design decisions

- **Four practical bands.** A1–B2 loosely follow TOCFL bands. The app starts with an editorial core and fills each band with frequently occurring characters and containing words. These bands are independent of official TOCFL exam lists.
- **One card per headword.** Text recall, listening discrimination and contextual meaning prompts share a schedule. The scheduler uses SM-2 with first successful reviews at one and six calendar days, an ease floor of 1.3, and a ten-minute retry for misses. Context prompts use headwords that have an editorial example. New cards count against the limit only when first graded. Due cards stay eligible across bands.
- **Progress.** A known character is a single-character card with at least two consecutive successful reviews. Coverage measures the weighted character occurrences represented by those known cards in the filtered Traditional Chinese subtitle list. Streaks use the device calendar and remain active through the day following the most recent practice.
- **Local-first storage.** There is no server, tracking, or authentication. IndexedDB transactions serialize updates. Import validates the version, shape and form of saved cards and replaces the stored record in a single transaction after confirmation.
- **Client-side segmentation.** Original passages use editorial boundaries. Pasted text uses a lightweight dictionary-based segmenter that preserves spaces, punctuation and unknown characters. Pasted text is held in memory until you leave the screen.
- **Performance.** The dashboard loads the course index first. Dictionary and stroke data load when needed. The production service worker downloads the static chunks in the background for offline use after the first online visit.

## Known limitations and possible next features

- **Audio.** The 37 Zhuyin symbols use official Taiwan Ministry of Education recordings. The five tone examples and selected words also have bundled recordings, so they can play offline without an installed voice. Other terms and pasted text use Web Speech and prefer a Taiwan Mandarin voice. Device-voice coverage and offline availability depend on iOS voice settings. See the [audio sources and licenses](data/SOURCES.md).
- **Stroke order and script.** Hanzi Writer renders Traditional glyphs when supplied with Traditional stroke data. The app ships animations only when the upstream stroke count matches the Taiwan MOE entry. Some characters have no animation, and some available shapes or sequences may still differ from Taiwan classroom conventions. Variant filtering is conservative and shared forms are retained. A Taiwan-standard, openly licensed stroke dataset and additional editorial review would improve coverage.
- **Dictionary depth.** Lookup generally presents one reading and gloss per headword. Some glosses are English. Segmentation may split names, idioms or unfamiliar terms unexpectedly. Multiple senses and more native-speaker-reviewed context cards would improve both.
- **Coverage estimate.** Subtitles approximate common dialogue. Coverage depends on genre and cannot predict comprehension of arbitrary menus or news. A larger Taiwan reading corpus and more scaffolded passages would improve the estimate and the learning path.
- **Device testing.** Browser tests cover 320–430 CSS-pixel widths in Chromium. Physical iPhone installation, VoiceOver, device voice output, and the exact startup image on each model need device verification. Legacy iPhones without current Safari support may have limited PWA behavior.
- **Storage.** Clearing website data or storage eviction can remove progress. Keep a backup and restore it from settings when needed.

All bundled data attribution is listed in [the source register](data/SOURCES.md) and the app’s **About 讀島** screen.
