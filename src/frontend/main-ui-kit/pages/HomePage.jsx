import React from 'react';
import { Box, Button, Heading, Inline, Stack, Text } from '@forge/react';
import EvidenceCard from '../components/EvidenceCard';
import NavigationCard from '../components/NavigationCard';
import { fieldColumnStyles } from '../styles/ui-styles';

const HomePage = ({ onNavigate, issueKey }) => (
  <Stack space="space.300">
    <Stack space="space.100">
      <Heading size="xlarge">Issue visibility, explained</Heading>
      <Text color="color.text.subtle">Trace board filters and sprint rules, then inspect a user’s Jira permissions for an issue.</Text>
    </Stack>
    <Inline space="space.200" shouldWrap alignBlock="stretch">
      <NavigationCard eyebrow="01 · Board diagnosis" title="Why is it missing from a board?" description="Check the board filter, sprint membership, and supporting evidence." action="Diagnose a board" onClick={() => onNavigate('board')} />
      <NavigationCard eyebrow="02 · Issue access" title="Can this user access it?" description="Compare project and issue permission results for a selected Jira user." action="Check issue access" onClick={() => onNavigate('access')} />
    </Inline>
    <EvidenceCard title="Start with an issue" description="The issue key is shared between the diagnosis pages.">
      <Stack space="space.150">
        <Inline space="space.100" shouldWrap>
          <Box xcss={fieldColumnStyles}>
            <Text>Current issue: {issueKey || 'Not set yet'}</Text>
          </Box>
          <Button onClick={() => onNavigate('board')}>Open board diagnosis</Button>
          <Button onClick={() => onNavigate('access')}>Open access check</Button>
        </Inline>
        <Text color="color.text.subtle">Enter or update the issue key on either diagnosis page.</Text>
      </Stack>
    </EvidenceCard>
  </Stack>
);

export default HomePage;
