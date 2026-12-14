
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
import { generateDiagnosis } from '../services/diagnosis-service';
import {
  checkAffectedUserPermissions,
  searchJiraUsers,
} from '../services/permission-service';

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
 * Checks permissions for a selected affected user.
 */
resolver.define(
  'checkAffectedUserPermissions',
  async (req) => {
    return execute(async () => {
      const { issueKey, accountId } =
        req.payload || {};

      // Retrieve issue details.
      const issue = await getIssueByKey(issueKey);

      if (!issue.project?.id) {
        throw new Error(
          'Unable to identify the issue project.'
        );
      }

      // Check permissions for the selected user.
      return checkAffectedUserPermissions({
        accountId,
        projectId: issue.project.id,
        issueId: issue.id,
      });
    });
  }
);


resolver.define('searchJiraUsers', async (req) => {
  return execute(() => {
    const { searchText } = req.payload || {};
    return searchJiraUsers(searchText);
  });
});


/**
 * Collects Jira evidence and generates a diagnosis report.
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

    // Step 5: Check whether the issue matches the saved filter.
    const filterCheck = await checkIssueAgainstJql(
      issue.id,
      filter.jql
    );

    // Step 6: Retrieve board sprints for non-Kanban boards.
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

    // Step 7: Retrieve issue sprint membership.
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

    // Step 8: Generate diagnosis from collected evidence.
   const diagnosis = generateDiagnosis({
  filterCheck,
  issueSprintMembership,
  sprintStatus,
  issueSprintStatus,
  board: {
    id: boardConfiguration.id,
    name: boardConfiguration.name,
    type: boardConfiguration.type,
  },
  issueStatus: issue.status,
  columnConfig: boardConfiguration.columnConfig,
});

    // Step 9: Return evidence and diagnosis report.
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
      diagnosis,
    };
  });
});

export const handler = resolver.getDefinitions();
