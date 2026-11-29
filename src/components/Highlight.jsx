import React from 'react';

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Wraps every case-insensitive occurrence of `query` in `text` with <mark>.
export default function Highlight({ text, query }) {
  const q = query?.trim();
  if (!q || !text) return text ?? null;

  const parts = String(text).split(new RegExp(`(${escapeRegExp(q)})`, 'gi'));
  const lower = q.toLowerCase();

  return parts.map((part, i) =>
    part.toLowerCase() === lower ? (
      <mark key={i} className='search-highlight'>
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );
}
