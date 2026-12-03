
/**
 * JiraTrace Diagnosis Engine
 *
 * Converts collected Jira evidence into understandable
 * findings and recommended actions.
 */

/**
 * Creates a standardized diagnosis finding.
 */
function createFinding({
  id,
  title,
  status,
  severity,
  explanation,
  evidence,
  recommendation,
}) {
  return {
    id,
    title,
    status,
    severity,
    explanation,
    evidence,
    recommendation,
  };
}

/**
 * Diagnoses whether an issue matches the board's saved filter.
 *
 * Expected filterCheck structure:
 * {
 *   status: 'included' | 'excluded' | 'inconclusive',
 *   matched: true | false | null,
 *   explanation: string,
 *   errors: []
 * }
 */
function diagnoseBoardFilter(filterCheck) {
  if (!filterCheck) {
    return createFinding({
      id: 'board-filter',
      title: 'Board filter diagnosis',
      status: 'unable_to_verify',
      severity: 'warning',
      explanation:
        'JiraTrace could not verify whether the issue matches the board filter.',
      evidence: 'Filter check information is unavailable.',
      recommendation:
        'Verify that the board filter and JQL are accessible.',
    });
  }

  // Jira could not evaluate the saved JQL.
  if (
    filterCheck.status === 'inconclusive' ||
    filterCheck.matched === null
  ) {
    return createFinding({
      id: 'board-filter',
      title: 'Board filter diagnosis',
      status: 'inconclusive',
      severity: 'warning',
      explanation:
        filterCheck.explanation ||
        'Jira could not evaluate the saved filter JQL.',
      evidence:
        Array.isArray(filterCheck.errors) &&
        filterCheck.errors.length > 0
          ? filterCheck.errors.join('; ')
          : 'JQL evaluation was inconclusive.',
      recommendation:
        'Review the saved filter JQL and resolve any Jira evaluation errors.',
    });
  }

  // Issue matches the saved filter.
  if (
    filterCheck.status === 'included' &&
    filterCheck.matched === true
  ) {
    return createFinding({
      id: 'board-filter',
      title: 'Board filter diagnosis',
      status: 'passed',
      severity: 'success',
      explanation:
        filterCheck.explanation ||
        'The issue matches the board saved filter.',
      evidence:
        'The issue satisfies the saved JQL conditions.',
      recommendation:
        'No filter correction is indicated by this check.',
    });
  }

  // Issue does not match the saved filter.
  if (
    filterCheck.status === 'excluded' &&
    filterCheck.matched === false
  ) {
    return createFinding({
      id: 'board-filter',
      title: 'Board filter diagnosis',
      status: 'problem_found',
      severity: 'critical',
      explanation:
        filterCheck.explanation ||
        'The issue does not match the board saved filter.',
      evidence:
        'The issue does not satisfy the saved JQL conditions.',
      recommendation:
        'Review the saved filter JQL and check which conditions exclude this issue.',
    });
  }

  // Unexpected or inconsistent filter response.
  return createFinding({
    id: 'board-filter',
    title: 'Board filter diagnosis',
    status: 'unable_to_verify',
    severity: 'warning',
    explanation:
      'The filter result does not contain a consistent match status.',
    evidence: JSON.stringify(filterCheck),
    recommendation:
      'Verify the filter service response before drawing a conclusion.',
  });
}


/**
 * Diagnoses whether the issue status is mapped to a board column.
 */
function diagnoseBoardColumn(issueStatus, columnConfig) {
  const statusId = issueStatus?.id;
  const columns = columnConfig?.columns;

  if (!statusId || !Array.isArray(columns)) {
    return createFinding({
      id: 'board-column',
      title: 'Board column diagnosis',
      status: 'unable_to_verify',
      severity: 'warning',
      explanation:
        'JiraTrace could not verify whether the issue status is mapped to a board column.',
      evidence:
        'Issue status ID or board column configuration is unavailable.',
      recommendation:
        'Verify the issue status and selected board column configuration.',
    });
  }

  const mappedColumn = columns.find((column) =>
    Array.isArray(column.statuses) &&
    column.statuses.some(
      (status) => String(status.id) === String(statusId)
    )
  );

  if (mappedColumn) {
    return createFinding({
      id: 'board-column',
      title: 'Board column diagnosis',
      status: 'passed',
      severity: 'success',
      explanation:
        `The issue status is mapped to the "${mappedColumn.name}" board column.`,
      evidence:
        `Issue status: ${issueStatus.name}. Status ID: ${statusId}. Column: ${mappedColumn.name}.`,
      recommendation:
        'No board column mapping correction is indicated by this check.',
    });
  }

  return createFinding({
    id: 'board-column',
    title: 'Board column diagnosis',
    status: 'not_mapped',
    severity: 'warning',
    explanation:
      'The issue status is not mapped to any column on the selected board.',
    evidence:
      `Issue status: ${issueStatus.name || 'Unknown'}. Status ID: ${statusId}.`,
    recommendation:
      'Open the selected board configuration, go to Columns, and map this status to the appropriate column.',
  });
}

/**
 * Diagnoses issue sprint membership against the selected board.
 */
function diagnoseSprintMembership(membership) {
  if (!membership) {
    return createFinding({
      id: 'sprint-membership',
      title: 'Sprint membership diagnosis',
      status: 'unable_to_verify',
      severity: 'warning',
      explanation:
        'JiraTrace could not retrieve the issue sprint membership.',
      evidence: 'Sprint membership information is unavailable.',
      recommendation:
        'Check Jira sprint access and retry the diagnosis.',
    });
  }

  const {
    membershipStatus,
    currentSprint,
    closedSprints,
    sprintBoardStatus,
    selectedBoardId,
    currentSprintOriginBoardId,
  } = membership;

  // Current sprint belongs to another board.
  if (sprintBoardStatus === 'different_board') {
    return createFinding({
      id: 'sprint-membership',
      title: 'Sprint membership diagnosis',
      status: 'different_board',
      severity: 'warning',
      explanation:
        'The issue belongs to a current sprint that originated from a different board.',
      evidence:
        `Selected board ID: ${selectedBoardId}. ` +
        `Sprint origin board ID: ${currentSprintOriginBoardId}. ` +
        `Sprint: ${currentSprint?.name || 'Unknown'}.`,
      recommendation:
        'Verify whether this is the intended sprint and review the selected board configuration.',
    });
  }

  // Current sprint belongs to the selected board.
  if (sprintBoardStatus === 'same_board') {
    return createFinding({
      id: 'sprint-membership',
      title: 'Sprint membership diagnosis',
      status: 'passed',
      severity: 'success',
      explanation:
        'The issue current sprint belongs to the selected board.',
      evidence:
        `Sprint: ${currentSprint?.name || 'Unknown'}. ` +
        `Board ID: ${selectedBoardId}.`,
      recommendation:
        'No sprint-origin mismatch was found.',
    });
  }

  // Sprint origin could not be verified.
  if (
    currentSprint &&
    sprintBoardStatus === 'unknown'
  ) {
    return createFinding({
      id: 'sprint-membership',
      title: 'Sprint membership diagnosis',
      status: 'unable_to_verify',
      severity: 'warning',
      explanation:
        'The issue belongs to a sprint, but JiraTrace could not identify its origin board.',
      evidence:
        `Sprint: ${currentSprint.name || 'Unknown'}. ` +
        'Sprint origin board ID is unavailable.',
      recommendation:
        'Verify the sprint details and origin board information in Jira.',
    });
  }

  // Issue was previously part of a closed sprint.
  if (
    membershipStatus === 'previously_in_closed_sprint'
  ) {
    return createFinding({
      id: 'sprint-membership',
      title: 'Sprint membership diagnosis',
      status: 'historical',
      severity: 'info',
      explanation:
        'The issue has sprint history but no current sprint was returned.',
      evidence:
        `Closed sprint records found: ${closedSprints?.length || 0}.`,
      recommendation:
        'Check whether the issue has been added to an active or future sprint.',
    });
  }

  // Issue is not associated with any sprint.
  if (membershipStatus === 'not_in_any_sprint') {
    return createFinding({
      id: 'sprint-membership',
      title: 'Sprint membership diagnosis',
      status: 'not_in_sprint',
      severity: 'info',
      explanation:
        'The issue is not currently associated with a sprint.',
      evidence:
        'No current sprint or closed sprint history was returned.',
      recommendation:
        'If the issue should appear in a Scrum sprint, verify its sprint assignment.',
    });
  }

  // Unknown sprint membership state.
  return createFinding({
    id: 'sprint-membership',
    title: 'Sprint membership diagnosis',
    status: 'unable_to_verify',
    severity: 'warning',
    explanation:
      'JiraTrace could not determine whether the sprint belongs to the selected board.',
    evidence:
      `Membership status: ${membershipStatus || 'Unknown'}. ` +
      `Sprint board status: ${sprintBoardStatus || 'Unknown'}.`,
    recommendation:
      'Verify the sprint origin board and issue sprint information.',
  });
}

/**
 * Generates the complete JiraTrace diagnosis report.
 *
 * @param {object} data - Evidence collected by the resolver.
 * @returns {object} Structured diagnosis report.
 */
export function generateDiagnosis({
  filterCheck,
  issueSprintMembership,
  sprintStatus,
  issueSprintStatus,
  board,
  issueStatus,
  columnConfig,
}) {
  const findings = [];

  // 1. Diagnose the saved board filter.
  findings.push(
  diagnoseBoardColumn(issueStatus, columnConfig)
);
  // 2. Diagnose sprint membership for Scrum boards.
  if (board?.type !== 'kanban') {
    if (
      issueSprintStatus === 'Retrieved successfully' ||
      issueSprintMembership
    ) {
      findings.push(
        diagnoseSprintMembership(
          issueSprintMembership
        )
      );
    } else {
      findings.push(
        createFinding({
          id: 'sprint-membership',
          title: 'Sprint membership diagnosis',
          status: 'unable_to_verify',
          severity: 'warning',
          explanation:
            'JiraTrace could not retrieve sprint membership information.',
          evidence:
            issueSprintStatus || 'Unavailable',
          recommendation:
            'Check Jira sprint access and retry the diagnosis.',
        })
      );
    }
  }

  // 3. Calculate summary counts.
  const problemCount = findings.filter(
    (finding) =>
      finding.status === 'problem_found'
  ).length;

  const warningCount = findings.filter(
    (finding) =>
      finding.severity === 'warning' ||
      finding.severity === 'critical'
  ).length;

  const inconclusiveCount = findings.filter(
    (finding) =>
      finding.status === 'inconclusive' ||
      finding.status === 'unable_to_verify'
  ).length;

  // 4. Determine the overall diagnosis status.
  const overallStatus =
    problemCount > 0
      ? 'problems_found'
      : inconclusiveCount > 0
        ? 'needs_attention'
        : warningCount > 0
          ? 'needs_attention'
          : 'checks_completed';

  return {
    overallStatus,
    summary: {
      totalFindings: findings.length,
      problems: problemCount,
      warnings: warningCount,
      inconclusive: inconclusiveCount,
    },
    findings,
  };
}
