
import Resolver from '@forge/resolver';

import { execute } from './resolver-utils';
import { getIssueByKey } from '../services/issue-service';
import {
  getAllBoards,
  getBoardConfiguration,
} from '../services/board-service';
import {
  getFilterById,
  checkIssueAgainstJql,
} from '../services/filter-service';
import {
  getSprintsForBoard,
  getIssueSprintMembership,
} from '../services/sprint-service';

const resolver = new Resolver();

/**
 * Retrieves Jira issue details.
 */
resolver.define('getIssueDetails', async (req) => {
  return execute(() => {
    const { issueKey } = req.payload || {};
    return getIssueByKey(issueKey);
  });
});

/**
 * Retrieves boards visible to the current user.
 */
resolver.define('getBoards', async () => {
  return execute(() => getAllBoards());
});

/**
 * Retrieves configuration for a selected board.
 */
resolver.define('getBoardConfiguration', async (req) => {
  return execute(() => {
    const { boardId } = req.payload || {};
    return getBoardConfiguration(boardId);
  });
});

/**
 * Retrieves saved filter information.
 */
resolver.define('getFilterDetails', async (req) => {
  return execute(() => {
    const { filterId } = req.payload || {};
    return getFilterById(filterId);
  });
});

/**
 * Retrieves sprints associated with a selected board.
 */
resolver.define('getBoardSprints', async (req) => {
  return execute(() => {
    const { boardId } = req.payload || {};
    return getSprintsForBoard(boardId);
  });
});

/**
 * Collects issue and board information
 * required for the board diagnostic engine.
 */
resolver.define('runBoardDiagnosis', async (req) => {
  return execute(async () => {
    const { issueKey, boardId } = req.payload || {};

    // Step 1: Retrieve issue details.
    const issue = await getIssueByKey(issueKey);

    // Step 2: Retrieve board configuration.
    const boardConfiguration =
      await getBoardConfiguration(boardId);

    // Step 3: Retrieve the board's saved filter.
    const filterId = boardConfiguration?.filter?.id;

    if (!filterId) {
      throw new Error(
        'Unable to identify the saved filter for this board.'
      );
    }

    // Step 4: Retrieve saved filter details.
    const filter = await getFilterById(filterId);

    // Step 5: Check whether the issue matches the board's saved filter.
    const filterCheck = await checkIssueAgainstJql(
      issue.id,
      filter.jql
    );

    // Step 6: Retrieve board sprints only for non-Kanban boards.
    let sprints = [];
    let sprintStatus = 'Not applicable to Kanban boards';

    if (boardConfiguration.type !== 'kanban') {
      try {
        sprints = await getSprintsForBoard(boardId);
        sprintStatus = 'Retrieved successfully';
      } catch (error) {
        console.error(
          'JiraTrace board sprint retrieval failed:',
          error.message
        );

        sprintStatus = 'Unable to retrieve sprints';
      }
    }

    // Step 7: Retrieve issue sprint membership
    // and compare its sprint with the selected board.
    let issueSprintMembership = null;
    let issueSprintStatus =
      'Unable to retrieve issue sprint membership';

    try {
      issueSprintMembership =
        await getIssueSprintMembership(issueKey, boardId);

      issueSprintStatus = 'Retrieved successfully';
    } catch (error) {
      console.error(
        'JiraTrace issue sprint membership retrieval failed:',
        error.message
      );
    }

    // Step 8: Return all collected evidence.
    return {
      issue,
      board: {
        id: boardConfiguration.id,
        name: boardConfiguration.name,
        type: boardConfiguration.type,
      },
      boardConfiguration,
      filter,
      filterCheck,
      sprints,
      sprintStatus,
      issueSprintMembership,
      issueSprintStatus,
    };
  });
});

export const handler = resolver.getDefinitions();
