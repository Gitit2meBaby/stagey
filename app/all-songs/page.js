// app/all-songs/page.js

import Link from "next/link";
import { sortedSongs } from "../lib/sets";

const songs = sortedSongs();

export default function AllSongsPage() {
  return (
    <main className="song-list-page">
      <div className="flag-rule" />
      <h1 className="page-title">All Songs</h1>

      <div className="song-list">
        {songs.map((song) => (
          <Link key={song.slug} href={`/${song.slug}`} className="song-button">
            {song.title}
          </Link>
        ))}
      </div>
    </main>
  );
}
