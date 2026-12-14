import React from 'react';
import { Box, Heading, Inline, Stack, Text } from '@forge/react';
import { cardStyles } from '../styles/ui-styles';

const DiagnosisFindingCard = ({ finding }) => (
  <Box xcss={cardStyles}>
    <Stack space="space.100">
      <Inline alignBlock="center" space="space.100" shouldWrap>
        <Heading size="small">{finding.title || finding.name || 'Finding'}</Heading>
        <Text color={finding.severity === 'critical' ? 'color.text.danger' : finding.severity === 'warning' ? 'color.text.warning' : 'color.text.subtle'}>
          {String(finding.status || finding.severity || 'Information').replace(/_/g, ' ')}
        </Text>
      </Inline>
      <Text>{finding.explanation || finding.message || 'No explanation was returned.'}</Text>
      <Text color="color.text.subtle">Evidence: {finding.evidence || 'Unavailable'}</Text>
      <Text color="color.text.subtle">Recommended action: {finding.recommendation || 'No action provided.'}</Text>
    </Stack>
  </Box>
);

export default DiagnosisFindingCard;
