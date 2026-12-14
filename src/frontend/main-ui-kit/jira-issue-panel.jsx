
import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Heading,
  Stack,
  Spinner,
  Box,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { useProductContext } from '@forge/react';

const App = () => {
  const context = useProductContext();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadIssue = async () => {
      const issueKey = context?.extension?.issue?.key;

      if (!issueKey) {
        setError('Unable to identify the current Jira issue.');
        setLoading(false);
        return;
      }

      const response = await invoke('getCurrentIssueDetails', {
        issueKey,
      });

      if (response.success) {
        setIssue(response.data);
      } else {
        setError(response.error.message);
      }

      setLoading(false);
    };

    if (context) {
      loadIssue();
    }
  }, [context]);

  return (
    <Box padding="space.200">
      <Stack space="space.200">
        <Heading size="medium">JiraTrace</Heading>

        {loading ? (
          <Spinner />
        ) : error ? (
          <Text>{error}</Text>
        ) : issue ? (
          <>
            <Text>Issue: {issue.key}</Text>
            <Text>Summary: {issue.summary}</Text>
            <Text>
              Status: {issue.status?.name || 'Not available'}
            </Text>
            <Text>
              Project: {issue.project?.name || 'Not available'}
            </Text>
            <Text>
              Issue Type: {issue.issueType?.name || 'Not available'}
            </Text>
          </>
        ) : null}
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
