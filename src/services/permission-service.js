
import { route } from '@forge/api';
import { requestJira } from './jira-api';

const PERMISSIONS_TO_CHECK = [
  'BROWSE_PROJECTS',
  'EDIT_ISSUES',
  'ASSIGN_ISSUES',
  'TRANSITION_ISSUES',
  'ADD_COMMENTS',
];

/**
 * Validates Jira account ID.
 */
function validateAccountId(accountId) {
  if (
    typeof accountId !== 'string' ||
    !accountId.trim()
  ) {
    throw new Error('A valid Jira account ID is required.');
  }

  return accountId.trim();
}

/**
 * Checks project and issue permissions for an affected user.
 */
export async function checkAffectedUserPermissions({
  accountId,
  projectId,
  issueId,
}) {
  const validatedAccountId = validateAccountId(accountId);

  const validatedProjectId = Number(projectId);
  const validatedIssueId = Number(issueId);

  if (
    !Number.isSafeInteger(validatedProjectId) ||
    validatedProjectId <= 0
  ) {
    throw new Error('Invalid Jira project ID.');
  }

  if (
    !Number.isSafeInteger(validatedIssueId) ||
    validatedIssueId <= 0
  ) {
    throw new Error('Invalid Jira issue ID.');
  }

  const response = await requestJira(
    route`/rest/api/3/permissions/check`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accountId: validatedAccountId,
        projectPermissions: [
          {
            permissions: PERMISSIONS_TO_CHECK,
            projects: [validatedProjectId],
            issues: [validatedIssueId],
          },
        ],
      }),
    }
  );

  if (
    !response ||
    !Array.isArray(response.projectPermissions)
  ) {
    throw new Error(
      'Jira returned an invalid permission-check response.'
    );
  }

  const results = PERMISSIONS_TO_CHECK.map((permission) => {
    const permissionResult =
      response.projectPermissions.find(
        (item) => item.permission === permission
      );

    const projectGranted =
      permissionResult?.projects?.some(
        (id) => String(id) === String(validatedProjectId)
      ) ?? false;

    const issueGranted =
      permissionResult?.issues?.some(
        (id) => String(id) === String(validatedIssueId)
      ) ?? false;

    return {
      permission,
      projectGranted,
      issueGranted,
    };
  });

  return {
    accountId: validatedAccountId,
    projectId: validatedProjectId,
    issueId: validatedIssueId,
    results,
  };
}


/**
 * Search Jira users by display name or email.
 */
export async function searchJiraUsers(searchText) {
  if (
    typeof searchText !== 'string' ||
    searchText.trim().length < 2
  ) {
    throw new Error('Enter at least 2 characters to search.');
  }

  const query = searchText.trim();

  const users = await requestJira(
    route`/rest/api/3/user/search?query=${query}&startAt=0&maxResults=10`
  );

  if (!Array.isArray(users)) {
    throw new Error('Jira returned an invalid user search response.');
  }

  return users
    .filter((user) => user.accountId && user.active !== false)
    .map((user) => ({
      accountId: user.accountId,
      displayName: user.displayName,
      emailAddress: user.emailAddress || '',
      active: user.active,
    }));
}
