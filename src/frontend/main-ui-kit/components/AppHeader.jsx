import React from 'react';
import { Heading, Stack, Text } from '@forge/react';

const AppHeader = () => (
  <Stack space="space.050">
    <Heading size="large">JiraTrace</Heading>
    <Text color="color.text.subtle">Find what is blocking an issue and see the evidence.</Text>
  </Stack>
);

export default AppHeader;
