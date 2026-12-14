
import { route } from '@forge/api';
import { requestJira } from './jira-api';

/**
 * Fields required for JiraTrace V1 issue diagnostics.
 */
const ISSUE_FIELDS = [
  'summary',
  'status',
  'issuetype',
  'project',
  'assignee',
  'reporter',
  'created',
  'updated',
];

/**
 * Validates a Jira issue key.
 *
 * Examples: PROJ-123, MCX-456
 */
function validateIssueKey(issueKey) {
  if (typeof issueKey !== 'string') {
    throw new Error('Issue key must be a string.');
  }

  const normalizedKey = issueKey.trim();

  if (!/^[A-Za-z][A-Za-z0-9_]*-\d+$/.test(normalizedKey)) {
    throw new Error('Invalid Jira issue key format.');
  }

  return normalizedKey;
}

/**
 * Retrieves an issue from Jira using the current user's permissions.
 *
 * @param {string} issueKey - Jira issue key.
 * @returns {Promise<object>}
 */
export async function getIssueByKey(issueKey) {
  const validatedKey = validateIssueKey(issueKey);

  const fields = ISSUE_FIELDS.join(',');

  const issue = await requestJira(
    route`/rest/api/3/issue/${validatedKey}?fields=${fields}`
  );

  if (!issue || !issue.key) {
    throw new Error('Jira returned an invalid issue response.');
  }

  return {
    id: issue.id,
    key: issue.key,
    summary: issue.fields.summary,
    status: issue.fields.status,
    issueType: issue.fields.issuetype,
    project: issue.fields.project,
    assignee: issue.fields.assignee,
    reporter: issue.fields.reporter,
    created: issue.fields.created,
    updated: issue.fields.updated,
  };
}
