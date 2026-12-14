import React, { useState } from 'react';
import ForgeReconciler, { Box, Button, Inline, Stack } from '@forge/react';
import AppHeader from './components/AppHeader';
import { navigationStyles, pageShellStyles, surfaceStyles } from './styles/ui-styles';
import HomePage from './pages/HomePage';
import BoardDiagnosisPage from './pages/BoardDiagnosisPage';
import IssueAccessDiagnosisPage from './pages/IssueAccessDiagnosisPage';
import DiagnosisReportPage from './pages/DiagnosisReportPage';

const pages = [
  { id: 'home', label: 'Overview' },
  { id: 'board', label: 'Board diagnosis' },
  { id: 'access', label: 'Issue access' },
  { id: 'report', label: 'Latest report' },
];

function App() {
  const [page, setPage] = useState('home');
  const [issueKey, setIssueKey] = useState('');
  const [diagnosis, setDiagnosis] = useState(null);

  return (
    <Box xcss={pageShellStyles}>
      <Stack space="space.300">
        <AppHeader />

        <Box xcss={navigationStyles}>
          <Inline space="space.100" shouldWrap>
            {pages.map((item) => (
              <Button
                key={item.id}
                appearance={page === item.id ? 'primary' : 'subtle'}
                onClick={() => setPage(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </Inline>
        </Box>

        <Box xcss={surfaceStyles}>
          {page === 'home' && <HomePage onNavigate={setPage} issueKey={issueKey} onIssueKeyChange={setIssueKey} />}
          {page === 'board' && <BoardDiagnosisPage issueKey={issueKey} onIssueKeyChange={setIssueKey} diagnosis={diagnosis} onDiagnosis={setDiagnosis} onViewReport={() => setPage('report')} />}
          {page === 'access' && <IssueAccessDiagnosisPage issueKey={issueKey} onIssueKeyChange={setIssueKey} />}
          {page === 'report' && <DiagnosisReportPage diagnosis={diagnosis} onBack={() => setPage('board')} />}
        </Box>
      </Stack>
    </Box>
  );
}

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
