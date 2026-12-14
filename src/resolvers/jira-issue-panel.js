// import Resolver from '@forge/resolver';

// const resolver = new Resolver();

// resolver.define('getText', (req) => {
//   console.log(req);
//   return 'Hello, world!';
// });

// export const handler = resolver.getDefinitions();


import Resolver from '@forge/resolver';

import { getIssueByKey } from '../services/issue-service';
import { execute } from './resolver-utils';

const resolver = new Resolver();

/**
 * Retrieves the issue currently displayed
 * in the Jira issue panel.
 */
resolver.define('getCurrentIssueDetails', async (req) => {
  return execute(() => {
    const { issueKey } = req.payload || {};

    return getIssueByKey(issueKey);
  });
});

export const handler = resolver.getDefinitions();
