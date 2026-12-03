
import api, { route } from '@forge/api';

/**
 * Standard error for Jira REST API failures.
 */
export class JiraApiError extends Error {
  constructor(status, statusText) {
    super(`Jira API request failed: ${status} ${statusText}`);
    this.name = 'JiraApiError';
    this.status = status;
  }
}

/**
 * Makes an authenticated Jira REST API request
 * using the permissions of the current user.
 *
 * @param {object} apiRoute - Route created using Forge route().
 * @param {object} options - Fetch request options.
 * @returns {Promise<object|null>}
 */
export async function requestJira(
  apiRoute,
  options = {}
) {
  const response = await api.asUser().requestJira(apiRoute, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new JiraApiError(
      response.status,
      response.statusText
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

/**
 * Retrieves the current Jira user's profile.
 * Useful for verifying authenticated API access.
 */
export async function getCurrentUser() {
  return requestJira(route`/rest/api/3/myself`);
}
