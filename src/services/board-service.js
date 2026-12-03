import { route } from '@forge/api';
import { requestJira } from './jira-api';

/**
 * Number of boards requested per API page.
 */
const PAGE_SIZE = 50;

/**
 * Validates a Jira board ID.
 *
 * Board IDs must be positive integers.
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
 * Retrieves all boards visible to the current Jira user.
 *
 * Handles Jira API pagination.
 *
 * @returns {Promise<Array<object>>}
 */
export async function getAllBoards() {
  const boards = [];
  let startAt = 0;

  while (true) {
    const response = await requestJira(
      route`/rest/agile/1.0/board?startAt=${startAt}&maxResults=${PAGE_SIZE}`
    );

    if (
      !response ||
      !Array.isArray(response.values)
    ) {
      throw new Error('Jira returned an invalid board response.');
    }

    boards.push(...response.values);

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

  return boards.map((board) => ({
    id: board.id,
    name: board.name,
    type: board.type,
    self: board.self,
  }));
}

/**
 * Retrieves the configuration of a Jira board.
 *
 * @param {number|string} boardId - Jira board ID.
 * @returns {Promise<object>}
 */
export async function getBoardConfiguration(boardId) {
  const validatedBoardId = validateBoardId(boardId);

  const configuration = await requestJira(
    route`/rest/agile/1.0/board/${validatedBoardId}/configuration`
  );

  if (
    !configuration ||
    configuration.id === undefined ||
    !configuration.columnConfig
  ) {
    throw new Error(
      'Jira returned an invalid board configuration.'
    );
  }

  return configuration;
}
