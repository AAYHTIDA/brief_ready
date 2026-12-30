/**
 * Module 10: Saved Briefs Page
 * Lists all locally saved brief snapshots with export and delete actions
 */

import { useState } from 'react';
import { FolderOpen, Trash2, Download, Copy, CheckCircle, AlertTriangle } from 'lucide-react';
import { usePersistenceStore } from '../features/persistence/persistenceStore';
import { exportSnapshot, copyToClipboard } from '../features/persistence/exportService';
import { exportBriefAsMarkdown } from '../features/brief-generation/briefGenerationService';
import { SavedBriefSnapshot, ExportFormat } from '../features/persistence/persistenceTypes';

function BriefCard({
  snapshot,
  onDelete,
}: {
  snapshot: SavedBriefSnapshot;
  onDelete: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleCopy = async () => {
    const text = exportBriefAsMarkdown(snapshot.brief);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExport = (format: ExportFormat) => {
    exportSnapshot(snapshot, format);
  };

  const readinessColor =
    snapshot.readinessPercentage >= 70
      ? 'text-green-600'
      : snapshot.readinessPercentage >= 40
      ? 'text-yellow-600'
      : 'text-red-500';

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4">
      {/* Title row */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-gray-900">{snapshot.projectTitle}</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Saved {new Date(snapshot.savedAt).toLocaleString()}
          </p>
        </div>
        <span className={`text-sm font-bold ${readinessColor}`}>
          {snapshot.readinessPercentage}% ready
        </span>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-xs text-gray-600">
        <span className="text-green-700 font-medium">✓ {snapshot.confirmedCount} confirmed</span>
        <span className="text-yellow-700 font-medium">~ {snapshot.unclearCount} unclear</span>
        <span className="text-red-600 font-medium">✗ {snapshot.missingCount} missing</span>
        {snapshot.loopIterationCount > 0 && (
          <span className="text-blue-600 font-medium">↺ {snapshot.loopIterationCount} loop{snapshot.loopIterationCount > 1 ? 's' : ''}</span>
        )}
      </div>

      {/* Original request preview */}
      <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 line-clamp-2 italic">
        "{snapshot.originalRequestText.substring(0, 150)}{snapshot.originalRequestText.length > 150 ? '…' : ''}"
      </p>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy MD'}
        </button>

        <button
          onClick={() => handleExport('markdown')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Download className="w-3.5 h-3.5" /> .md
        </button>

        <button
          onClick={() => handleExport('text')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Download className="w-3.5 h-3.5" /> .txt
        </button>

        <button
          onClick={() => handleExport('json')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Download className="w-3.5 h-3.5" /> .json
        </button>

        <div className="ml-auto">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-600">Delete?</span>
              <button
                onClick={() => onDelete(snapshot.id)}
                className="px-2 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                No
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function SavedBriefs() {
  const { savedBriefs, deleteBrief, clearAll } = usePersistenceStore();
  const [confirmClear, setConfirmClear] = useState(false);

  if (savedBriefs.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="bg-gray-100 p-6 rounded-full">
              <FolderOpen className="w-16 h-16 text-gray-400" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">Saved Briefs</h1>
            <p className="text-gray-600 max-w-xl mx-auto">
              No briefs saved yet. Analyse a request on the Dashboard and click{' '}
              <strong>Save Brief</strong> to store it here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Briefs</h1>
          <p className="text-sm text-gray-500 mt-1">{savedBriefs.length} saved brief{savedBriefs.length !== 1 ? 's' : ''}</p>
        </div>

        <div>
          {confirmClear ? (
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <span className="text-sm text-red-600">Delete all?</span>
              <button onClick={() => { clearAll(); setConfirmClear(false); }} className="px-3 py-1.5 text-sm font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700">Yes, clear all</button>
              <button onClick={() => setConfirmClear(false)} className="px-3 py-1.5 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
            </div>
          ) : (
            <button onClick={() => setConfirmClear(true)} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium border border-red-200 text-red-600 rounded-lg hover:bg-red-50">
              <Trash2 className="w-4 h-4" /> Clear all
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {savedBriefs.map((s) => (
          <BriefCard key={s.id} snapshot={s} onDelete={deleteBrief} />
        ))}
      </div>
    </div>
  );
}
