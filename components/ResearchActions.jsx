'use client';

import { useState } from 'react';
import Icon from './Icon';

export default function ResearchActions({ title, year, url, pdfUrl }) {
  const [copied, setCopied] = useState(false);

  async function copyCitation() {
    const text = `Rugamba, K. (${year || 'n.d.'}). ${title} [Research preprint].${url ? ` ResearchGate. ${url}` : ''}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <div className="research-actions" role="group" aria-label="Research actions">
      {url && (
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-small">
          <Icon name="external" size={15} /> ResearchGate
        </a>
      )}
      {pdfUrl && (
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-small">
          <Icon name="download" size={15} /> PDF
        </a>
      )}
      <button type="button" className="btn btn-ghost btn-small" onClick={copyCitation}>
        <Icon name={copied ? 'check' : 'copy'} size={15} /> {copied ? 'Copied' : 'Cite'}
      </button>
      <button type="button" className="btn btn-ghost btn-small" onClick={() => window.print()}>
        <Icon name="external" size={15} /> Print
      </button>
    </div>
  );
}
