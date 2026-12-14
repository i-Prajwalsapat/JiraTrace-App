import React from 'react';
import { Box, Heading, Stack, Text } from '@forge/react';
import { cardStyles } from '../styles/ui-styles';

const EvidenceCard = ({ title, description, children }) => (
  <Box xcss={cardStyles}>
    <Stack space="space.200">
      {title && <Heading size="medium">{title}</Heading>}
      {description && <Text color="color.text.subtle">{description}</Text>}
      {children}
    </Stack>
  </Box>
);

export default EvidenceCard;
