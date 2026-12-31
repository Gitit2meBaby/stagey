"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sortedSongs, encodeSetSlug, MAX_SETS } from "../lib/sets";

const songs = sortedSongs();
const titleOf = (slug) => songs.find((s) => s.slug === slug).title;

export default function NewSetPage() {
  const router = useRouter();
  const [setTitle, setSetTitle] = useState("");
  const [order, setOrder] = useState([]); // current set: song slugs, in tap order
  const [savedSets, setSavedSets] = useState([]); // finished sets

  const usedSlugs = savedSets.flat();
  const available = songs.filter((song) => !usedSlugs.includes(song.slug));
  const allSetsSaved = savedSets.length === MAX_SETS;

  function toggleSong(slug) {
    setOrder((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      return [...prev, slug];
    });
  }

  function handleSaveSet() {
    if (order.length === 0 || allSetsSaved) return;
    setSavedSets((prev) => [...prev, order]);
    setOrder([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Puts the last saved set back into the picker so it can be changed
  function handleEditLastSet() {
    const last = savedSets[savedSets.length - 1];
    setSavedSets((prev) => prev.slice(0, -1));
    setOrder((prev) => [...last, ...prev]);
  }

  function handleSaveGig() {
    // songs picked but not yet saved become the final set
    const sets = order.length > 0 ? [...savedSets, order] : savedSets;
    if (sets.length === 0) return;
    const title = setTitle.trim() || "Untitled Gig";
    router.push(`/sets/${encodeSetSlug(title, sets)}`);
  }

  return (
    <main className="song-list-page">
      <div className="flag-rule" />
      <h1 className="page-title">New Set</h1>

      <input
        type="text"
        className="set-title-input"
        placeholder="Gig name (e.g. Friday Gig)"
        value={setTitle}
        onChange={(e) => setSetTitle(e.target.value)}
      />

      {savedSets.map((set, i) => (
        <div key={i} className="saved-set">
          <h2 className="section-label">Set {i + 1} ✓</h2>
          <p>{set.map(titleOf).join(" · ")}</p>
        </div>
      ))}

      {savedSets.length > 0 && (
        <button
          type="button"
          className="edit-set-button"
          onClick={handleEditLastSet}
        >
          Edit Set {savedSets.length}
        </button>
      )}

      {!allSetsSaved && (
        <h2 className="section-label">Picking Set {savedSets.length + 1}</h2>
      )}

      <div className="song-list">
        {!allSetsSaved && available.map((song) => {
          const position = order.indexOf(song.slug);
          const selected = position !== -1;
          return (
            <button
              key={song.slug}
              type="button"
              onClick={() => toggleSong(song.slug)}
              className={`song-button set-pick-button${selected ? " selected" : ""}`}
            >
              <span>{song.title}</span>
              {selected && (
                <span className="set-pick-number">{position + 1}</span>
              )}
            </button>
          );
        })}
      </div>

      {!allSetsSaved && (
        <button
          type="button"
          className="save-set-button"
          disabled={order.length === 0}
          onClick={handleSaveSet}
        >
          Save Set {savedSets.length + 1}
        </button>
      )}

      <button
        type="button"
        className="create-set-button"
        disabled={order.length === 0 && savedSets.length === 0}
        onClick={handleSaveGig}
      >
        Save Gig
      </button>
    </main>
  );
}
