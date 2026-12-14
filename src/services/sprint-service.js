
import { route } from '@forge/api';
import { requestJira } from './jira-api';

const PAGE_SIZE = 50;

/**
 * Validates a Jira board ID.
 */
function validateBoardId(boardId) {
  const normalizedId = Number(boardId);

  if (
    !Number.isSafeInteger(normalizedId) ||
    normalizedId <= 0
  ) {
    throw new Error('Invalid Jira board ID.');
  }

  return normalizedId;
}

/**
 * Retrieves all sprints visible to the current user
 * for a selected Jira board.
 *
 * @param {number|string} boardId - Jira board ID.
 * @returns {Promise<Array<object>>}
 */
export async function getSprintsForBoard(boardId) {
  const validatedBoardId = validateBoardId(boardId);

  const sprints = [];
  let startAt = 0;

  while (true) {
    const response = await requestJira(
      route`/rest/agile/1.0/board/${validatedBoardId}/sprint?startAt=${startAt}&maxResults=${PAGE_SIZE}`
    );

    if (
      !response ||
      !Array.isArray(response.values)
    ) {
      throw new Error(
        'Jira returned an invalid sprint response.'
      );
    }

    sprints.push(...response.values);

    startAt += response.values.length;

    if (
      response.isLast === true ||
      response.values.length === 0
    ) {
      break;
    }

    if (
      Number.isFinite(response.total) &&
      startAt >= response.total
    ) {
      break;
    }

    if (response.values.length < PAGE_SIZE) {
      break;
    }
  }

  return sprints.map((sprint) => ({
    id: sprint.id,
    name: sprint.name,
    state: sprint.state,
    startDate: sprint.startDate,
    endDate: sprint.endDate,
    completeDate: sprint.completeDate,
    originBoardId: sprint.originBoardId,
    goal: sprint.goal,
  }));
}

/**
 * Retrieves sprint membership information for a Jira issue
 * and compares its current sprint with the selected board.
 *
 * @param {string} issueKey - Jira issue key.
 * @param {number|string} boardId - Selected Jira board ID.
 * @returns {Promise<object>}
 */
export async function getIssueSprintMembership(
  issueKey,
  boardId
) {
  if (typeof issueKey !== 'string') {
    throw new Error('Issue key must be a string.');
  }

  const normalizedKey = issueKey.trim();

  if (!/^[A-Za-z][A-Za-z0-9_]*-\d+$/.test(normalizedKey)) {
    throw new Error('Invalid Jira issue key format.');
  }

  const validatedBoardId = validateBoardId(boardId);

  // Retrieve issue sprint information from Jira.
  const response = await requestJira(
    route`/rest/agile/1.0/issue/${normalizedKey}`
  );

  if (!response || !response.fields) {
    throw new Error(
      'Jira returned an invalid issue sprint response.'
    );
  }

  // Extract current sprint.
  const currentSprint = response.fields.sprint || null;

  // Extract closed sprint history.
  const closedSprints = Array.isArray(
    response.fields.closedSprints
  )
    ? response.fields.closedSprints
    : [];

  // Determine precise sprint membership status.
  let membershipStatus = 'not_in_any_sprint';

  if (currentSprint) {
    const sprintState = String(
      currentSprint.state || ''
    ).toLowerCase();

    if (sprintState === 'active') {
      membershipStatus = 'in_active_sprint';
    } else if (sprintState === 'future') {
      membershipStatus = 'in_future_sprint';
    } else {
      membershipStatus = 'in_sprint_unknown_state';
    }
  } else if (closedSprints.length > 0) {
    membershipStatus = 'previously_in_closed_sprint';
  }

  // Compare the current sprint's origin board
  // with the board selected by the user.
  const currentSprintOriginBoardId =
    currentSprint?.originBoardId != null
      ? Number(currentSprint.originBoardId)
      : null;

  let sprintBoardStatus = 'not_applicable';

  if (currentSprint) {
    if (
      Number.isSafeInteger(currentSprintOriginBoardId) &&
      currentSprintOriginBoardId > 0
    ) {
      sprintBoardStatus =
        currentSprintOriginBoardId === validatedBoardId
          ? 'same_board'
          : 'different_board';
    } else {
      sprintBoardStatus = 'unknown';
    }
  }

  return {
    issueKey: normalizedKey,
    membershipStatus,
    currentSprint,
    closedSprints,
    selectedBoardId: validatedBoardId,
    currentSprintOriginBoardId,
    sprintBoardStatus,
  };
}
