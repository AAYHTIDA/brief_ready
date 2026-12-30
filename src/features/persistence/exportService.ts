/**
 * Module 10: Export Service
 * Exports brief as Markdown, plain text, or JSON and triggers download
 */

import { SavedBriefSnapshot, ExportFormat } from './persistenceTypes';
import { exportBriefAsMarkdown, exportBriefAsText } from '../brief-generation/briefGenerationService';

function safeFilename(title: string): string {
  return title.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 50);
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportSnapshot(snapshot: SavedBriefSnapshot, format: ExportFormat): void {
  const base = safeFilename(snapshot.projectTitle);

  if (format === 'markdown') {
    const content = exportBriefAsMarkdown(snapshot.brief);
    triggerDownload(content, `${base}_brief.md`, 'text/markdown');
    return;
  }

  if (format === 'text') {
    const content = exportBriefAsText(snapshot.brief);
    triggerDownload(content, `${base}_brief.txt`, 'text/plain');
    return;
  }

  if (format === 'json') {
    const content = JSON.stringify(snapshot, null, 2);
    triggerDownload(content, `${base}_brief.json`, 'application/json');
  }
}

/** Copy brief text to clipboard, returns true on success */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
