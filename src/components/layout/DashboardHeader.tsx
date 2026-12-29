import React from 'react';

export function DashboardHeader() {
  return (
    <div className="bg-gradient-to-r from-navy-900 to-navy-800 border-b border-navy-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-white">
            Turn vague requests into clear project briefs.
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
            Identify confirmed requirements, uncover missing details, and prepare your project
            before development begins.
          </p>
        </div>
      </div>
    </div>
  );
}
