import React from 'react';
import { Box, Button, Heading, Stack, Text } from '@forge/react';
import { cardStyles } from '../styles/ui-styles';

const NavigationCard = ({ eyebrow, title, description, action, onClick }) => (
  <Box xcss={cardStyles}>
    <Stack space="space.150">
      {eyebrow && <Text color="color.text.subtle">{eyebrow}</Text>}
      <Heading size="medium">{title}</Heading>
      <Text color="color.text.subtle">{description}</Text>
      <Button appearance="primary" onClick={onClick}>{action}</Button>
    </Stack>
  </Box>
);

export default NavigationCard;
