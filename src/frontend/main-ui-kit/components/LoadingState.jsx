import React from 'react';
import { Inline, Spinner, Text } from '@forge/react';

const LoadingState = ({ message = 'Loading…' }) => (
  <Inline alignBlock="center" space="space.100">
    <Spinner />
    <Text color="color.text.subtle">{message}</Text>
  </Inline>
);

export default LoadingState;
