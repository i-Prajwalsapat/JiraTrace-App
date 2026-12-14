import React from 'react';
import { Box, Button, Inline, Stack, Text, Textfield } from '@forge/react';
import { cardStyles, fieldColumnStyles } from '../styles/ui-styles';

const UserSearch = ({ query, onQueryChange, users, selectedUser, onSelectUser, onSearch, searching, disabled }) => (
  <Stack space="space.150">
    <Box xcss={fieldColumnStyles}>
      <Text>Find a Jira user</Text>
      <Textfield name="userSearch" placeholder="Name or email address" value={query} onChange={(event) => onQueryChange(event.target.value)} />
    </Box>
    <Button isDisabled={disabled || searching || query.trim().length < 2} onClick={onSearch}>{searching ? 'Searching…' : 'Search users'}</Button>
    {users.map((user) => (
      <Box key={user.accountId} xcss={cardStyles}>
        <Inline alignBlock="center" space="space.200" shouldWrap>
          <Stack space="space.050"><Text>{user.displayName}</Text><Text color="color.text.subtle">{user.emailAddress || 'Email not available'}</Text></Stack>
          <Button appearance={selectedUser?.accountId === user.accountId ? 'primary' : 'subtle'} onClick={() => onSelectUser(user)}>{selectedUser?.accountId === user.accountId ? 'Selected' : 'Select user'}</Button>
        </Inline>
      </Box>
    ))}
  </Stack>
);

export default UserSearch;
