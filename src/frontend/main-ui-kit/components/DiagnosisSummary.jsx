import React from 'react';
import { Box, Heading, Stack, Text } from '@forge/react';
import { cardStyles } from '../styles/ui-styles';

const DiagnosisSummary = ({ diagnosis }) => {
  const report = diagnosis?.diagnosis || {};
  const metrics = [
    { label: 'Overall result', value: report.overallStatus },
    { label: 'Filter', value: diagnosis?.filterCheck?.status },
    { label: 'Sprint membership', value: diagnosis?.issueSprintMembership?.membershipStatus },
  ];
  return (
    <Box xcss={cardStyles}>
      <Stack space="space.200">
        <Stack space="space.050">
          <Heading size="medium">{diagnosis?.issue?.key || 'Diagnosis complete'}</Heading>
          <Text color="color.text.subtle">{diagnosis?.board?.name || 'Selected board'} · {diagnosis?.issue?.summary || 'Issue diagnosis results'}</Text>
        </Stack>
        <Stack space="space.100">
          {metrics.map((metric) => (
            <Text key={metric.label}>{metric.label}: {String(metric.value || 'Unavailable').replace(/_/g, ' ')}</Text>
          ))}
        </Stack>
      </Stack>
    </Box>
  );
};

export default DiagnosisSummary;
