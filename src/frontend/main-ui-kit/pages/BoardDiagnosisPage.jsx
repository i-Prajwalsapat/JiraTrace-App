import React, { useEffect, useState } from 'react';
import { invoke } from '@forge/bridge';
import { Button, Heading, Inline, Select, Stack, Text, Textfield } from '@forge/react';
import DiagnosisFindingCard from '../components/DiagnosisFindingCard';
import DiagnosisSummary from '../components/DiagnosisSummary';
import EvidenceCard from '../components/EvidenceCard';
import LoadingState from '../components/LoadingState';

const BoardDiagnosisPage = ({ issueKey, onIssueKeyChange, diagnosis, onDiagnosis, onViewReport }) => {
  const [boards, setBoards] = useState([]);
  const [boardId, setBoardId] = useState('');
  const [loadingBoards, setLoadingBoards] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    invoke('getBoards').then((response) => {
      if (!active) return;
      if (response?.success) setBoards((response.data || []).map((board) => ({ label: `${board.name} - ${board.type}`, value: String(board.id) })));
      else setError(response?.error?.message || 'Could not load boards.');
    }).catch(() => { if (active) setError('Could not load boards.'); })
      .finally(() => { if (active) setLoadingBoards(false); });
    return () => { active = false; };
  }, []);

  const runDiagnosis = async () => {
    setRunning(true); setError(''); onDiagnosis(null);
    try {
      const response = await invoke('runBoardDiagnosis', { issueKey: issueKey.trim(), boardId });
      if (!response?.success) throw new Error(response?.error?.message || 'Diagnosis could not be completed.');
      onDiagnosis(response.data);
    } catch (err) { setError(err.message || 'Diagnosis could not be completed.'); }
    finally { setRunning(false); }
  };

  const report = diagnosis?.diagnosis;
  const findings = report?.findings || report?.items || [];
  return (
    <Stack space="space.300">
      <Stack space="space.100"><Heading size="xlarge">Board diagnosis</Heading><Text color="color.text.subtle">Check the board's saved filter and sprint context for an issue.</Text></Stack>
      <EvidenceCard title="Choose what to investigate">
        <Stack space="space.200">
          <Text>Issue key</Text>
          <Textfield name="issueKey" placeholder="For example, PROJ-123" value={issueKey} onChange={(event) => onIssueKeyChange(event.target.value)} />
          <Text>Jira board</Text>
          {loadingBoards ? <LoadingState message="Loading boards..." /> : <Select name="board" placeholder="Select a board" options={boards} value={boards.find((board) => board.value === boardId)} onChange={(option) => setBoardId(option?.value || '')} />}
          {error && <Text color="color.text.danger">{error}</Text>}
          <Inline space="space.100" shouldWrap>
            <Button appearance="primary" isDisabled={!issueKey.trim() || !boardId || running || loadingBoards} onClick={runDiagnosis}>{running ? 'Checking Jira...' : 'Run board diagnosis'}</Button>
            {report && <Button onClick={onViewReport}>View full report</Button>}
          </Inline>
        </Stack>
      </EvidenceCard>
      {running && <LoadingState message="Collecting board and issue evidence..." />}
      {report && <Stack space="space.200">
        <DiagnosisSummary diagnosis={diagnosis} />
        {findings.slice(0, 4).map((finding, index) => <DiagnosisFindingCard key={finding.id || index} finding={finding} />)}
        <Button appearance="subtle" onClick={onViewReport}>Open detailed report</Button>
      </Stack>}
    </Stack>
  );
};

export default BoardDiagnosisPage;
