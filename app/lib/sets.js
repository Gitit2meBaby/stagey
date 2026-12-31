// lib/sets.js

// The one list of songs: All Songs and the set picker both read it.
// Add a new song here, with a chart page at app/<slug>/page.js.
export const ALL_SONGS = [
  { title: "54:46", slug: "54-46" },
  { title: "ADFE Funk", slug: "adfe-funk" },
  { title: "Africa Unite", slug: "africa-unite" },
  { title: "All Day All Night", slug: "all-day-all-night" },
  { title: "Ambush in the Night", slug: "ambush-in-the-night" },
  { title: "Bounce", slug: "bounce" },
  { title: "Buffalo Soldier", slug: "buffalo-soldier" },
  { title: "Burnin' and Lootin'", slug: "burnin-and-lootin" },
  { title: "Calling Card", slug: "calling-card" },
  { title: "Caution", slug: "caution" },
  { title: "Coming in from the Cold", slug: "coming-in-from-the-cold" },
  { title: "Concrete Jungle", slug: "concrete-jungle" },
  { title: "Crazy Baldhead", slug: "crazy-baldhead" },
  { title: "Crazy Bear", slug: "crazy-bear" },
  { title: "Dancing in the Moonlight", slug: "dancing-in-the-moonlight" },
  { title: "Do It Twice", slug: "do-it-twice" },
  { title: "Do You Love", slug: "do-you-love" },
  { title: "Exodus", slug: "exodus" },
  { title: "Fussing and Fighting", slug: "fussing-and-fighting" },
  { title: "Ganja Gun", slug: "ganja-gun" },
  { title: "Get Up Stand Up", slug: "get-up-stand-up" },
  { title: "Have a Good Time", slug: "have-a-good-time" },
  { title: "Heathen", slug: "heathen" },
  { title: "I Shot the Sheriff", slug: "i-shot-the-sheriff" },
  { title: "I Wanna Dance", slug: "i-wanna-dance" },
  { title: "It's a Man's World", slug: "its-a-mans-world" },
  { title: "Jah Works", slug: "jah-works" },
  { title: "Jamming", slug: "jamming" },
  { title: "Johnny Be Good", slug: "johnny-be-good" },
  { title: "King Bee", slug: "king-bee" },
  { title: "Kinky Reggae", slug: "kinky-reggae" },
  { title: "Lively Up Yourself", slug: "lively-up-yourself" },
  { title: "Long Train Runnin", slug: "long-train-runnin" },
  { title: "Midnight Ravers", slug: "midnight-ravers" },
  { title: "Natty Dread", slug: "natty-dread" },
  { title: "Natural Mystic", slug: "natural-mystic" },
  { title: "New Day", slug: "new-day" },
  { title: "No More Trouble", slug: "no-more-trouble" },
  { title: "No Woman, No Cry", slug: "no-woman-no-cry" },
  { title: "One Love", slug: "one-love" },
  { title: "People Say", slug: "people-say" },
  { title: "Positive Vibration", slug: "positive-vibration" },
  { title: "Prithivi", slug: "prithivi" },
  { title: "Punky Reggae Party", slug: "punky-reggae-party" },
  { title: "Real Situation", slug: "real-situation" },
  { title: "Rebel Music", slug: "rebel-music" },
  { title: "Red Eyes", slug: "red-eyes" },
  { title: "Red Gold and Green", slug: "red-gold-and-green" },
  { title: "Redemption Song", slug: "redemption-song" },
  { title: "Reggae Rockers", slug: "reggae-rockers" },
  { title: "Rock It Baby", slug: "rock-it-baby" },
  { title: "Roots Rock Reggae", slug: "roots-rock-reggae" },
  { title: "Running Away", slug: "running-away" },
  { title: "Shes Crazy", slug: "shes-crazy" },
  { title: "Soul Rebel", slug: "soul-rebel" },
  { title: "Stir It Up", slug: "stir-it-up" },
  { title: "Sugar Man", slug: "sugar-man" },
  { title: "Sun Is Shining", slug: "sun-is-shining" },
  { title: "Them Belly Full", slug: "them-belly-full" },
  { title: "This Morning", slug: "this-morning" },
  { title: "Time", slug: "time" },
  { title: "True to Myself", slug: "true-to-myself" },
  { title: "Waiting in Vain", slug: "waiting-in-vain" },
  { title: "War", slug: "war" },
  { title: "World A Reggae Music", slug: "world-a-reggae-music" },
];

export function sortedSongs() {
  return [...ALL_SONGS].sort((a, b) => a.title.localeCompare(b.title));
}

function titleToSlug(title) {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// Greedily match known song slugs out of the joined song-slug segment,
// longest-slug-first so e.g. "do-it-twice" isn't mistaken for a prefix
// of another slug that happens to start the same way.
function splitSongSlugs(joined) {
  const known = [...ALL_SONGS]
    .map((s) => s.slug)
    .sort((a, b) => b.length - a.length);

  const result = [];
  let remaining = joined;

  while (remaining.length > 0) {
    const match = known.find(
      (slug) => remaining === slug || remaining.startsWith(slug + "-"),
    );
    if (!match) break; // unrecognized leftover — stop rather than guess
    result.push(match);
    remaining = remaining.slice(match.length).replace(/^-/, "");
  }

  return result;
}

// A gig lives in the URL: "title--set1songs--set2songs". "--" separates
// the parts, so a link with a single set looks just like the old ones.
export const MAX_SETS = 4;

export function encodeSetSlug(title, sets) {
  const titleSlug = titleToSlug(title).replace(/^-+|-+$/g, "") || "set";
  return [titleSlug, ...sets.map((songSlugs) => songSlugs.join("-"))].join("--");
}

// ---------------------------------------------------------------------
// Saved-sets shortcuts (client-side only)
//
// The set's content always lives in the URL slug — this just remembers
// *which* set links have been created on this device, so the homepage
// can show them as shortcuts instead of the singer re-typing/re-picking
// the same set every night. Safe to call on the server; it no-ops there.
// ---------------------------------------------------------------------
const SAVED_SETS_KEY = "stagey:saved-sets";

export function getSavedSets() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_SETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSetLink(title, slug) {
  if (typeof window === "undefined") return;
  try {
    const existing = getSavedSets();
    const withoutDupe = existing.filter((s) => s.slug !== slug);
    const updated = [{ title, slug }, ...withoutDupe];
    window.localStorage.setItem(SAVED_SETS_KEY, JSON.stringify(updated));
  } catch {
    // localStorage unavailable (private mode, etc) — fail silently,
    // the set link still works, it just won't show as a shortcut
  }
}

export function decodeSetSlug(slug) {
  const [titleSlug, ...songParts] = slug.split(/-{2,}/);

  const title = titleSlug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const sets = songParts
    .map((part) =>
      splitSongSlugs(part).map((songSlug) =>
        ALL_SONGS.find((s) => s.slug === songSlug),
      ),
    )
    .filter((set) => set.length > 0);

  return { title, sets };
}
