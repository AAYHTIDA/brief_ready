import React from 'react';
import { FileText, Users, Target, Lightbulb } from 'lucide-react';

export function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="bg-blue-600 p-4 rounded-xl">
            <FileText className="w-12 h-12 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-gray-900">About BriefReady</h1>
        <p className="text-xl text-gray-600">
          Transform vague client requests into clear, actionable project briefs.
        </p>
      </div>

      {/* Problem Statement */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-red-100 p-2 rounded-lg">
            <Target className="w-6 h-6 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">The Problem</h2>
        </div>
        
        <p className="text-gray-700 leading-relaxed">
          Freelancers, small agencies, small businesses, and student teams often receive project
          requests through informal messages, chats, and emails. These requests frequently lack:
        </p>
        
        <ul className="space-y-2 ml-6">
          <li className="text-gray-700 flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Clearly defined deliverables</span>
          </li>
          <li className="text-gray-700 flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Required pages and features</span>
          </li>
          <li className="text-gray-700 flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Design preferences and constraints</span>
          </li>
          <li className="text-gray-700 flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Exact deadlines and milestones</span>
          </li>
          <li className="text-gray-700 flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Content ownership and responsibilities</span>
          </li>
          <li className="text-gray-700 flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Clear acceptance criteria</span>
          </li>
        </ul>
        
        <p className="text-gray-700 leading-relaxed pt-2">
          This leads to misunderstandings, scope changes, delays, and costly rework.
        </p>
      </div>

      {/* Solution */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-green-100 p-2 rounded-lg">
            <Lightbulb className="w-6 h-6 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">The Solution</h2>
        </div>
        
        <p className="text-gray-700 leading-relaxed">
          BriefReady helps you transform informal client requests into structured, evidence-linked
          project briefs. The application will analyze your client's request and identify:
        </p>
        
        <div className="grid md:grid-cols-2 gap-4 pt-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">✓ Confirmed Requirements</h3>
            <p className="text-sm text-gray-700">What the client explicitly stated</p>
          </div>
          
          <div className="bg-yellow-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">? Unclear Requirements</h3>
            <p className="text-sm text-gray-700">What needs further clarification</p>
          </div>
          
          <div className="bg-red-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">⚠ Missing Information</h3>
            <p className="text-sm text-gray-700">Important details not yet specified</p>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">📊 Project Readiness</h3>
            <p className="text-sm text-gray-700">How clearly the project is defined</p>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">📝 Draft Brief</h3>
            <p className="text-sm text-gray-700">Structured project scope summary</p>
          </div>
          
          <div className="bg-indigo-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">✅ Deliverables Checklist</h3>
            <p className="text-sm text-gray-700">Identified deliverables and decisions</p>
          </div>
        </div>
      </div>

      {/* Target Audience */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Who Is This For?</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Freelancers</h3>
            <p className="text-sm text-gray-700">
              Turn client messages into professional project briefs before starting work.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Small Agencies</h3>
            <p className="text-sm text-gray-700">
              Standardize intake processes and reduce miscommunication with clients.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Small Businesses</h3>
            <p className="text-sm text-gray-700">
              Clarify project requirements before engaging with contractors or vendors.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Student Teams</h3>
            <p className="text-sm text-gray-700">
              Practice professional project scoping and requirement analysis.
            </p>
          </div>
        </div>
      </div>

      {/* Current Status */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-3">Development Status</h2>
        <p className="text-gray-700 mb-4">
          <span className="font-semibold">Phase 1 Complete:</span> UI, Dashboard, and Request Intake
          functionality are now operational.
        </p>
        <p className="text-gray-700">
          <span className="font-semibold">Coming Next:</span> The requirement analysis engine will
          be implemented in Phase 2 to provide intelligent project brief generation and gap
          analysis.
        </p>
      </div>
    </div>
  );
}
