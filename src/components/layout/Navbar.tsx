import React from 'react';
import { FileText, Plus } from 'lucide-react';
import { Button } from '../common/Button';

interface NavbarProps {
  currentPage: 'dashboard' | 'saved' | 'about';
  onNavigate: (page: 'dashboard' | 'saved' | 'about') => void;
  onNewBrief: () => void;
}

export function Navbar({ currentPage, onNavigate, onNewBrief }: NavbarProps) {
  return (
    <nav className="bg-navy-900 border-b border-navy-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-8">
            <button
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="bg-blue-600 p-2 rounded-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">BriefReady</span>
            </button>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-1">
              <button
                onClick={() => onNavigate('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-smooth ${
                  currentPage === 'dashboard'
                    ? 'bg-navy-800 text-white'
                    : 'text-gray-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => onNavigate('saved')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-smooth ${
                  currentPage === 'saved'
                    ? 'bg-navy-800 text-white'
                    : 'text-gray-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                Saved Briefs
              </button>
              <button
                onClick={() => onNavigate('about')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-smooth ${
                  currentPage === 'about'
                    ? 'bg-navy-800 text-white'
                    : 'text-gray-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                About
              </button>
            </div>
          </div>

          {/* New Brief Button */}
          <Button
            variant="primary"
            size="sm"
            onClick={onNewBrief}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Brief</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}
