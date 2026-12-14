import React from 'react';
import { Button, Heading, Inline, Stack, Text } from '@forge/react';
import DiagnosisFindingCard from '../components/DiagnosisFindingCard';
import DiagnosisSummary from '../components/DiagnosisSummary';
import EvidenceCard from '../components/EvidenceCard';
const value = (item) => item === undefined || item === null || item === '' ? 'Unavailable' : String(item);

const DiagnosisReportPage = ({ diagnosis, onBack }) => {
  if (!diagnosis) return <Stack space="space.200"><Heading size="xlarge">Latest report</Heading><Text>Run a board diagnosis to create a report with evidence and recommended next steps.</Text><Button appearance="primary" onClick={onBack}>Go to board diagnosis</Button></Stack>;
  const report = diagnosis.diagnosis || {};
  const findings = report.findings || report.items || [];
  return (
    <Stack space="space.300">
      <Inline alignBlock="center" space="space.200" shouldWrap><Stack space="space.050"><Heading size="xlarge">Diagnosis report</Heading><Text color="color.text.subtle">{diagnosis.issue?.key} - {diagnosis.board?.name}</Text></Stack><Button onClick={onBack}>Back to diagnosis</Button></Inline>
      <DiagnosisSummary diagnosis={diagnosis} />
      <EvidenceCard title="Findings">
        {findings.length ? <Stack space="space.150">{findings.map((finding, index) => <DiagnosisFindingCard key={finding.id || index} finding={finding} />)}</Stack> : <Text>The diagnosis engine did not return individual findings.</Text>}
      </EvidenceCard>
      <EvidenceCard title="Collected evidence">
        <Stack space="space.150"><Text>Issue: {value(diagnosis.issue?.key)} - {value(diagnosis.issue?.summary)}</Text><Text>Project: {value(diagnosis.issue?.project?.name)}</Text><Text>Board: {value(diagnosis.board?.name)} - {value(diagnosis.board?.type)}</Text><Text>Saved filter: {value(diagnosis.filter?.name)}</Text><Text>Filter JQL: {value(diagnosis.filter?.jql)}</Text><Text>Filter explanation: {value(diagnosis.filterCheck?.explanation)}</Text><Text>Sprint data: {value(diagnosis.issueSprintStatus)}; {value(diagnosis.sprintStatus)}</Text></Stack>
      </EvidenceCard>
    </Stack>
  );
};

export default DiagnosisReportPage;
