import React from 'react';
import { FolderOpen } from 'lucide-react';

export function SavedBriefs() {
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
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your saved project briefs will appear here. Project persistence will be implemented in
            a future module.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-2xl mx-auto">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Coming soon:</span> Save your project briefs locally,
            export to multiple formats, and manage your project analysis history.
          </p>
        </div>
      </div>
    </div>
  );
}
