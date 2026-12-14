import React, { useState } from 'react';
import { invoke } from '@forge/bridge';
import { Box, Button, Heading, Inline, Stack, Text, Textfield } from '@forge/react';
import EvidenceCard from '../components/EvidenceCard';
import LoadingState from '../components/LoadingState';
import UserSearch from '../components/UserSearch';
import { cardStyles } from '../styles/ui-styles';

const getUserSearchErrorMessage = (error) => {
  const message = error?.message || '';
  const normalized = message.toLowerCase();

  if (normalized.includes('failed to fetch') || normalized.includes('network')) {
    return 'JiraTrace could not reach Jira to search users. Check your connection and try again. If this continues, ask an administrator to verify Jira user search access.';
  }

  if (normalized.includes('permission') || normalized.includes('403')) {
    return 'Jira denied the user search. Ask a Jira administrator to verify your user directory access and the app permissions.';
  }

  return message ? `User search could not be completed: ${message}` : 'User search could not be completed. Try again or ask a Jira administrator to check user search access.';
};

const IssueAccessDiagnosisPage = ({ issueKey, onIssueKeyChange }) => {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [stage, setStage] = useState('');

  const searchUsers = async () => {
    setBusy(true); setError(''); setUsers([]); setResult(null); setStage('Searching users...');
    try {
      const response = await invoke('searchJiraUsers', { searchText: query.trim() });
      if (!response?.success) throw new Error(response?.error?.message || 'User search failed.');
      setUsers(response.data || []);
      if (!(response.data || []).length) setError('No visible active Jira user matched that name or email. Check the spelling or try another identifier. Your Jira site may also restrict which users can be searched.');
    } catch (err) { setError(getUserSearchErrorMessage(err)); }
    finally { setBusy(false); setStage(''); }
  };

  const checkAccess = async () => {
    setBusy(true); setError(''); setResult(null); setStage('Checking permissions...');
    try {
      const response = await invoke('checkAffectedUserPermissions', { issueKey: issueKey.trim(), accountId: selected.accountId });
      if (!response?.success) throw new Error(response?.error?.message || 'Permission check failed.');
      setResult(response.data);
    } catch (err) { setError(err.message || 'Permission check failed.'); }
    finally { setBusy(false); setStage(''); }
  };

  return (
    <Stack space="space.300">
      <Stack space="space.100"><Heading size="xlarge">Issue access</Heading><Text color="color.text.subtle">Check whether a selected user has project and issue permissions for a Jira issue.</Text></Stack>
      <EvidenceCard title="Issue and user" description="Choose the issue, then search for the affected Jira account.">
        <Stack space="space.200">
          <Text>Issue key</Text>
          <Textfield name="issueKey" placeholder="For example, PROJ-123" value={issueKey} onChange={(event) => { onIssueKeyChange(event.target.value); setResult(null); }} />
          <UserSearch query={query} onQueryChange={setQuery} users={users} selectedUser={selected} onSelectUser={(user) => { setSelected(user); setResult(null); }} onSearch={searchUsers} searching={busy && stage.startsWith('Searching')} disabled={busy} />
          {selected && <Inline alignBlock="center" space="space.200" shouldWrap><Text>Checking as: {selected.displayName}</Text><Button appearance="primary" isDisabled={!issueKey.trim() || busy} onClick={checkAccess}>Check issue permissions</Button></Inline>}
          {busy && <LoadingState message={stage} />}
          {error && <Text color="color.text.danger">{error}</Text>}
        </Stack>
      </EvidenceCard>
      {result && <EvidenceCard title="Permission results" description="Project and issue permissions are shown independently.">
        <Stack space="space.200">
          {(result.results || []).map((item) => {
            const denied = !item.projectGranted || !item.issueGranted;
            return <Box key={item.permission} xcss={cardStyles}><Stack space="space.100"><Heading size="small">{item.permission.replace(/_/g, ' ')}</Heading><Stack space="space.050"><Text>Project: {item.projectGranted ? 'Granted' : 'Not granted'}</Text><Text>Issue: {item.issueGranted ? 'Granted' : 'Not granted'}</Text></Stack>{denied && <Text color="color.text.warning">This permission check did not grant access at the indicated level.</Text>}</Stack></Box>;
          })}
          <EvidenceCard title="Other visibility checks"><Text>Issue security membership and project or app access rules are not returned by this permission check. JiraTrace cannot confirm those causes from this result, so an administrator may need to verify them in Jira.</Text></EvidenceCard>
        </Stack>
      </EvidenceCard>}
    </Stack>
  );
};

export default IssueAccessDiagnosisPage;
