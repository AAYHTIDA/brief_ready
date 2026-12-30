import React, { useState } from 'react';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Navbar } from './components/layout/Navbar';
import { Dashboard } from './pages/Dashboard';
import { SavedBriefs } from './pages/SavedBriefs';
import { About } from './pages/About';
import { ConfirmationDialog } from './components/common/ConfirmationDialog';
import { useRequestStore } from './features/request-intake/requestStore';
import { useAnalysisStore } from './features/requirement-analysis/analysisStore';

type Page = 'dashboard' | 'saved' | 'about';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [showNewBriefDialog, setShowNewBriefDialog] = useState(false);
  
  const { currentRequest, inputText, createNewBrief } = useRequestStore();
  const { resetAnalysis } = useAnalysisStore();

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
  };

  const handleNewBrief = () => {
    // If there's active content, show confirmation dialog
    if (currentRequest !== null || inputText.trim().length > 0) {
      setShowNewBriefDialog(true);
    } else {
      // No active content, just navigate to dashboard
      createNewBrief();
      resetAnalysis();
      setCurrentPage('dashboard');
    }
  };

  const handleConfirmNewBrief = () => {
    createNewBrief();
    resetAnalysis();
    setShowNewBriefDialog(false);
    setCurrentPage('dashboard');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'saved':
        return <SavedBriefs />;
      case 'about':
        return <About />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <DashboardLayout>
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onNewBrief={handleNewBrief}
      />
      {renderPage()}
      
      <ConfirmationDialog
        isOpen={showNewBriefDialog}
        title="Start New Brief?"
        message="This will clear your current work. Any unsaved changes will be lost."
        confirmText="Start New"
        cancelText="Cancel"
        onConfirm={handleConfirmNewBrief}
        onCancel={() => setShowNewBriefDialog(false)}
        variant="warning"
      />
    </DashboardLayout>
  );
}

export default App;
