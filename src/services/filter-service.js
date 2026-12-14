import { route } from '@forge/api';
import { requestJira } from './jira-api';

/**
 * Validates a Jira filter ID.
 *
 * Filter IDs must be positive integers.
 */
function validateFilterId(filterId) {
  const normalizedId = Number(filterId);

  if (
    !Number.isSafeInteger(normalizedId) ||
    normalizedId <= 0
  ) {
    throw new Error('Invalid Jira filter ID.');
  }

  return normalizedId;
}

/**
 * Retrieves a saved Jira filter by its ID.
 *
 * Uses the current user's Jira permissions.
 *
 * @param {number|string} filterId - Jira filter ID.
 * @returns {Promise<object>}
 */
export async function getFilterById(filterId) {
  const validatedFilterId = validateFilterId(filterId);

  const filter = await requestJira(
    route`/rest/api/3/filter/${validatedFilterId}`
  );

  if (
    !filter ||
    filter.id === undefined ||
    typeof filter.jql !== 'string'
  ) {
    throw new Error('Jira returned an invalid filter response.');
  }

  return {
    id: filter.id,
    name: filter.name,
    jql: filter.jql,
    owner: filter.owner,
    favourite: filter.favourite,
    viewUrl: filter.viewUrl,
  };
}

/**
 * Checks whether a Jira issue matches a saved filter's JQL.
 */
export async function checkIssueAgainstJql(issueId, jql) {
  const normalizedIssueId = Number(issueId);

  if (
    !Number.isSafeInteger(normalizedIssueId) ||
    normalizedIssueId <= 0
  ) {
    throw new Error('Invalid Jira issue ID.');
  }

  if (typeof jql !== 'string' || !jql.trim()) {
    throw new Error('Saved filter JQL is missing.');
  }

  const response = await requestJira(
    route`/rest/api/3/jql/match`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        issueIds: [normalizedIssueId],
        jqls: [jql],
      }),
    }
  );

  if (
    !response ||
    !Array.isArray(response.matches) ||
    !response.matches[0]
  ) {
    throw new Error(
      'Jira returned an invalid JQL matching response.'
    );
  }

  const result = response.matches[0];

  if (result.errors?.length > 0) {
    return {
      status: 'inconclusive',
      matched: null,
      explanation: 'Jira could not evaluate the saved filter JQL.',
      errors: result.errors,
    };
  }

  const matched = Array.isArray(result.matchedIssues) &&
    result.matchedIssues.some(
      (matchedId) => Number(matchedId) === normalizedIssueId
    );

  return {
    status: matched ? 'included' : 'excluded',
    matched,
    explanation: matched
      ? 'The issue matches the board saved filter.'
      : 'The issue does not match the board saved filter.',
    errors: [],
  };
}
