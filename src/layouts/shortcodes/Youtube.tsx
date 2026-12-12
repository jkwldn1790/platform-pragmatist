import React, { useState } from "react";

export default function Youtube({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  if (!/^[\w-]{11}$/.test(id)) return null;

  return playing ? (
    <iframe
      title={title}
      className="aspect-video w-full rounded-lg"
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
    />
  ) : (
    <button
      type="button"
      className="aspect-video w-full rounded-lg bg-ink text-lg font-bold text-cream"
      onClick={() => setPlaying(true)}
    >
      <span aria-hidden="true">▶ </span>{title}
    </button>
  );
}
