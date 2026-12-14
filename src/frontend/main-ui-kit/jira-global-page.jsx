
import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Heading,
  Textfield,
  Button,
  Select,
  Stack,
  Inline,
  Box,
  Spinner,
  xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';

// --------------------------------------------------
// XCSS styles
// --------------------------------------------------

const summaryCardStyles = xcss({
  backgroundColor: 'elevation.surface',
  borderColor: 'color.border',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderRadius: 'border.radius',
  padding: 'space.200',
  width: '18%',
  minWidth: '160px',
  flexGrow: 1,
  display: 'block',
});

const evidenceSectionStyles = xcss({
  width: '100%',
  display: 'block',
});

const sprintCardStyles = xcss({
  width: '100%',
  borderColor: 'color.border',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderRadius: 'border.radius',
  padding: 'space.200',
});

const detailLabelStyles = xcss({
  width: '180px',
  minWidth: '180px',
  flexShrink: 0,
});

const detailValueStyles = xcss({
  flexGrow: 1,
  minWidth: 0,
});

// --------------------------------------------------
// Reusable components
// --------------------------------------------------

const EvidenceSection = ({
  number,
  title,
  description,
  children,
}) => (
  <Box xcss={evidenceSectionStyles}>
    <Stack space="space.200">
      <Heading size="medium">
        {number} {title}
      </Heading>

      {description && (
        <Text color="color.text.subtle">
          {description}
        </Text>
      )}

      {children}
    </Stack>
  </Box>
);

const DetailRow = ({ label, value }) => {
  const displayValue =
    value !== undefined && value !== null && value !== ''
      ? String(value)
      : 'Unavailable';

  return (
    <Inline
      space="space.100"
      alignBlock="start"
      shouldWrap={false}
    >
      <Box xcss={detailLabelStyles}>
        <Text color="color.text.subtle" maxLines={1}>
          {label}:
        </Text>
      </Box>

      <Box xcss={detailValueStyles}>
        <Text>
          {displayValue}
        </Text>
      </Box>
    </Inline>
  );
};

const SprintCard = ({ sprint, showDates = false }) => (
  <Box xcss={sprintCardStyles}>
    <Stack space="space.150">
      <Heading size="small">
        {sprint.name || 'Unnamed sprint'}
      </Heading>

      <DetailRow
        label="State"
        value={sprint.state}
      />

      <DetailRow
        label="Sprint ID"
        value={sprint.id}
      />

      <DetailRow
        label="Origin board"
        value={sprint.originBoardId}
      />

      {showDates && (
        <>
          <DetailRow
            label="Start date"
            value={sprint.startDate}
          />

          <DetailRow
            label="End date"
            value={sprint.endDate}
          />
        </>
      )}
    </Stack>
  </Box>
);

const SummaryItem = ({ title, value, description }) => (
  <Box xcss={summaryCardStyles}>
    <Stack space="space.100">
      <Text color="color.text.subtle">
        {title}
      </Text>

      <Heading size="medium">
        {value}
      </Heading>

      <Text color="color.text.subtle">
        {description}
      </Text>
    </Stack>
  </Box>
);

// --------------------------------------------------
// Diagnosis report components
// --------------------------------------------------

const getSeverityColor = (severity) => {
  switch (severity) {
    case 'success':
      return 'color.text.success';

    case 'critical':
      return 'color.text.danger';

    case 'warning':
      return 'color.text.warning';

    case 'info':
      return 'color.text.subtle';

    default:
      return 'color.text';
  }
};

const getStatusLabel = (status) => {
  const labels = {
    passed: 'Passed',
    problem_found: 'Problem found',
    different_board: 'Different board',
    not_mapped: 'Not mapped to a column',
    historical: 'Historical',
    not_in_sprint: 'Not in sprint',
    inconclusive: 'Inconclusive',
    unable_to_verify: 'Unable to verify',
    checks_completed: 'Checks completed',
    problems_found: 'Problems found',
    needs_attention: 'Needs attention',
  };

  return labels[status] || status || 'Unavailable';
};

const DiagnosisFindingCard = ({ finding }) => (
  <Box xcss={sprintCardStyles}>
    <Stack space="space.200">
      <Inline
        alignBlock="center"
        space="space.100"
        shouldWrap
      >
        <Heading size="small">
          {finding.title}
        </Heading>

        <Text color={getSeverityColor(finding.severity)}>
          {getStatusLabel(finding.status)}
        </Text>
      </Inline>
      
<Stack space="space.100">
  <DetailRow
    label="Explanation"
    value={finding.explanation || 'No explanation available.'}
  />

  <DetailRow
    label="Supporting evidence"
    value={finding.evidence || 'No evidence available.'}
  />

  <DetailRow
    label="Recommended action"
    value={finding.recommendation || 'No recommendation available.'}
  />
</Stack>


    </Stack>
  </Box>
);

// --------------------------------------------------
// Main application
// --------------------------------------------------

const App = () => {
  const [issueKey, setIssueKey] = useState('');
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState('');
  const [loadingBoards, setLoadingBoards] = useState(true);
  const [loadingDiagnosis, setLoadingDiagnosis] = useState(false);
  const [error, setError] = useState('');
  const [diagnosis, setDiagnosis] = useState(null);
  const [diagnosisError, setDiagnosisError] = useState('');
  const [affectedAccountId, setAffectedAccountId] = useState('');
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [permissionError, setPermissionError] = useState('');
  const [permissionResult, setPermissionResult] = useState(null);
  const [userSearchText, setUserSearchText] = useState('');
  const [searchedUsers, setSearchedUsers] = useState([]);
  const [selectedAffectedUser, setSelectedAffectedUser] = useState(null);
  const [loadingUserSearch, setLoadingUserSearch] = useState(false);
  const [userSearchError, setUserSearchError] = useState('');

  // --------------------------------------------------
  // Load Jira boards
  // --------------------------------------------------

  useEffect(() => {
    const loadBoards = async () => {
      try {
        const response = await invoke('getBoards');

        if (response.success) {
          const options = response.data.map((board) => ({
            label: `${board.name} (${board.type})`,
            value: String(board.id),
          }));

          setBoards(options);
        } else {
          setError(
            response.error?.message ||
            'Unable to load Jira boards.'
          );
        }
      } catch (err) {
        setError('Unable to load Jira boards.');
      } finally {
        setLoadingBoards(false);
      }
    };

    loadBoards();
  }, []);

  // --------------------------------------------------
  // Run diagnosis
  // --------------------------------------------------

  const runDiagnosis = async () => {
    setLoadingDiagnosis(true);
    setDiagnosis(null);
    setDiagnosisError('');

    try {
      const response = await invoke('runBoardDiagnosis', {
        issueKey: issueKey.trim(),
        boardId: selectedBoard,
      });

      if (response.success) {
        setDiagnosis(response.data);
      } else {
        setDiagnosisError(
          response.error?.message ||
          'Diagnosis could not be completed.'
        );
      }
    } catch (err) {
      setDiagnosisError(
        'Unable to run the diagnosis. Please try again.'
      );
    } finally {
      setLoadingDiagnosis(false);
    }
  };


  // --------------------------------------------------
  // Check permissions for an affected user
  // --------------------------------------------------

 
const runPermissionCheck = async (accountId) => {
  setLoadingPermissions(true);
  setPermissionError('');
  setPermissionResult(null);

  try {
    const response = await invoke(
      'checkAffectedUserPermissions',
      {
        issueKey: issueKey.trim(),
        accountId: accountId,
      }
    );

    if (response.success) {
      setPermissionResult(response.data);
    } else {
      setPermissionError(
        response.error?.message ||
        'Unable to check the affected user permissions.'
      );
    }
  } catch (err) {
    setPermissionError(
      'Unable to check permissions. Verify your Jira administrator access.'
    );
  } finally {
    setLoadingPermissions(false);
  }
};



const searchAffectedUsers = async () => {
  setLoadingUserSearch(true);
  setUserSearchError('');
  setSearchedUsers([]);
  setSelectedAffectedUser(null);
  setPermissionResult(null);
  setPermissionError('');

  try {
    const response = await invoke('searchJiraUsers', {
      searchText: userSearchText.trim(),
    });

    if (response.success) {
      setSearchedUsers(response.data || []);

      if (!response.data?.length) {
        setUserSearchError(
          'No active Jira users found. Try another name or email.'
        );
      }
    } else {
      setUserSearchError(
        response.error?.message || 'Unable to search Jira users.'
      );
    }
  } catch (error) {
    setUserSearchError(
      'Unable to search Jira users. Check your Jira permissions.'
    );
  } finally {
    setLoadingUserSearch(false);
  }
};



  // --------------------------------------------------
  // Diagnosis labels
  // --------------------------------------------------

  const membershipLabels = {
    in_active_sprint: 'Active sprint',
    in_future_sprint: 'Future sprint',
    previously_in_closed_sprint: 'Previously in closed sprint',
    not_in_any_sprint: 'Not assigned to a sprint',
    in_sprint_unknown_state: 'Unknown sprint state',
  };

  const boardComparisonLabels = {
    same_board: 'Same board',
    different_board: 'Different board',
    unknown: 'Unknown board',
    not_applicable: 'Not applicable',
  };

  const filterStatus = diagnosis?.filterCheck?.status;
  const membership = diagnosis?.issueSprintMembership;
  const currentSprint = membership?.currentSprint;

  const diagnosisReport = diagnosis?.diagnosis;
  const diagnosisFindings = diagnosisReport?.findings || [];

  const membershipLabel = membership
    ? membershipLabels[membership.membershipStatus] ||
      membership.membershipStatus ||
      'Unavailable'
    : 'Unavailable';

  const comparisonLabel = membership
    ? boardComparisonLabels[membership.sprintBoardStatus] ||
      membership.sprintBoardStatus ||
      'Unavailable'
    : 'Unavailable';

  const filterStatusLabel =
    filterStatus === 'included'
      ? 'Included'
      : filterStatus === 'excluded'
        ? 'Excluded'
        : filterStatus || 'Unavailable';

  const filterDescription =
    filterStatus === 'included'
      ? 'The issue matches the saved board filter.'
      : filterStatus === 'excluded'
        ? 'The issue does not match the saved board filter.'
        : diagnosis?.filterCheck?.explanation ||
          'Filter result unavailable.';

  const sprintDescription = currentSprint
    ? `${currentSprint.name} (${currentSprint.state})`
    : membership
      ? 'No current sprint found'
      : 'Sprint information unavailable';

  const overallStatusLabel = diagnosisReport
    ? getStatusLabel(diagnosisReport.overallStatus)
    : 'Unavailable';

  const canRunDiagnosis =
    issueKey.trim() &&
    selectedBoard &&
    !loadingDiagnosis &&
    !loadingBoards;

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <Box padding="space.300">
      <Stack space="space.300">

        {/* Header */}

        <Stack space="space.100">
          <Heading size="xlarge">
            JiraTrace
          </Heading>

          <Heading size="medium">
            Jira Issue Diagnosis
          </Heading>

          <Text color="color.text.subtle">
            Understand why an issue is not appearing or behaving
            as expected on a Jira board.
          </Text>
        </Stack>

        {/* Diagnosis form */}

        <EvidenceSection
          number="01"
          title="Start a diagnosis"
          description="Enter an issue key and select the Jira board you want to investigate."
        >
          <Stack space="space.100">
            <Stack space="space.100">
              <Text>Issue key</Text>

              <Textfield
                name="issueKey"
                placeholder="Example: PROJ-123"
                value={issueKey}
                onChange={(event) =>
                  setIssueKey(event.target.value)
                }
              />
            </Stack>

            <Stack space="space.100">
              <Text>Select Jira board</Text>

              {loadingBoards ? (
                <Spinner />
              ) : (
                <Select
                  name="board"
                  placeholder="Choose a Jira board"
                  options={boards}
                  value={boards.find(
                    (board) => board.value === selectedBoard
                  )}
                  onChange={(option) =>
                    setSelectedBoard(option ? option.value : '')
                  }
                />
              )}
            </Stack>

            {error && (
              <Text color="color.text.danger">
                {error}
              </Text>
            )}

            <Inline>
              <Button
                appearance="primary"
                isDisabled={!canRunDiagnosis}
                onClick={runDiagnosis}
              >
                {loadingDiagnosis ? 'Diagnosing...' : 'Run diagnosis'}
              </Button>
            </Inline>
          </Stack>
        </EvidenceSection>

        {/* Affected user permission diagnosis */}

        
{/* Affected user permission diagnosis */}

<EvidenceSection
  number="08"
  title="Affected user permission diagnosis"
  description="Search for a Jira user by name or email, select the correct user, and check their permissions for this issue."
>
  <Stack space="space.150">

    <Text>Search by username or email address</Text>

    <Textfield
      name="userSearchText"
      placeholder="e.g. Prajwal Sapat or email@example.com"
      value={userSearchText}
      onChange={(event) => setUserSearchText(event.target.value)}
    />

    <Button
      appearance="primary"
      isDisabled={
        userSearchText.trim().length < 2 ||
        loadingUserSearch
      }
      onClick={searchAffectedUsers}
    >
      {loadingUserSearch ? 'Searching...' : 'Search users'}
    </Button>

    {userSearchError && (
      <Text color="color.text.danger">
        {userSearchError}
      </Text>
    )}

    {searchedUsers.length > 0 && (
      <Stack space="space.100">
        <Heading size="small">Matching Jira users</Heading>

        {searchedUsers.map((user) => (
          <Box key={user.accountId} xcss={sprintCardStyles}>
            <Stack space="space.100">
              <Text>{user.displayName}</Text>

              {user.emailAddress && (
                <Text color="color.text.subtle">
                  {user.emailAddress}
                </Text>
              )}

              <Button
                appearance={
                  selectedAffectedUser?.accountId === user.accountId
                    ? 'primary'
                    : 'subtle'
                }
                onClick={() => {
                  setSelectedAffectedUser(user);
                  setPermissionResult(null);
                  setPermissionError('');
                }}
              >
                {selectedAffectedUser?.accountId === user.accountId
                  ? 'Selected'
                  : 'Select user'}
              </Button>
            </Stack>
          </Box>
        ))}
      </Stack>
    )}

    {selectedAffectedUser && (
      <Stack space="space.100">
        <Heading size="small">Selected affected user</Heading>

        <DetailRow
          label="Name"
          value={selectedAffectedUser.displayName}
        />

        <DetailRow
          label="Email"
          value={selectedAffectedUser.emailAddress || 'Not available'}
        />

        <Button
          appearance="primary"
          isDisabled={loadingPermissions || !issueKey.trim()}
          onClick={() => {
            runPermissionCheck(selectedAffectedUser.accountId);
          }}
        >
          {loadingPermissions
            ? 'Checking permissions...'
            : 'Check user permissions'}
        </Button>
      </Stack>
    )}

    {loadingPermissions && (
      <Inline alignBlock="center" space="space.100">
        <Spinner />
        <Text>Checking Jira permissions...</Text>
      </Inline>
    )}

    {permissionError && (
      <Text color="color.text.danger">
        {permissionError}
      </Text>
    )}

    {permissionResult && (
      <Stack space="space.200">
        <Heading size="small">Permission check results</Heading>

        {permissionResult.results?.map((item) => (
          <Box key={item.permission} xcss={sprintCardStyles}>
            <Stack space="space.100">
              <Heading size="small">
                {item.permission.replace(/_/g, ' ')}
              </Heading>

              <DetailRow
                label="Project permission"
                value={item.projectGranted ? 'Granted' : 'Not granted'}
              />

              <DetailRow
                label="Issue permission"
                value={item.issueGranted ? 'Granted' : 'Not granted'}
              />
            </Stack>
          </Box>
        ))}
      </Stack>
    )}

    <Text color="color.text.subtle">
      The JiraTrace user running this check needs the required
      Jira administrator permissions to check another user's access.
    </Text>

  </Stack>
</EvidenceSection>


        {loadingDiagnosis && (
          <Inline alignBlock="center" space="space.100">
            <Spinner />
            <Text>Collecting evidence from Jira...</Text>
          </Inline>
        )}

        {/* Errors */}

        {diagnosisError && (
          <Text color="color.text.danger">
            {diagnosisError}
          </Text>
        )}

        {/* Results */}

        {diagnosis && (
          <Stack space="space.300">

            <Stack space="space.100">
              <Heading size="large">
                Diagnosis overview
              </Heading>

              <Text color="color.text.subtle">
                Results for {diagnosis.issue?.key || 'Unknown issue'}
                {' '}on {diagnosis.board?.name || 'Unknown board'}
              </Text>
            </Stack>

            {/* 02 Summary */}

            <EvidenceSection
              number="02"
              title="Summary"
              description="A quick overview of the retrieved diagnosis results."
            >
              <Inline
                grow="fill"
                space="space.200"
                rowSpace="space.200"
                shouldWrap
                alignBlock="stretch"
              >
                <SummaryItem
                  title="Issue"
                  value={diagnosis.issue?.key || 'Unavailable'}
                  description={
                    diagnosis.issue?.status?.name ||
                    'Status unavailable'
                  }
                />

                <SummaryItem
                  title="Selected board"
                  value={diagnosis.board?.name || 'Unavailable'}
                  description={
                    diagnosis.board?.type ||
                    'Board type unavailable'
                  }
                />

                <SummaryItem
                  title="Board filter"
                  value={filterStatusLabel}
                  description={filterDescription}
                />

                <SummaryItem
                  title="Sprint membership"
                  value={membershipLabel}
                  description={sprintDescription}
                />

                <SummaryItem
                  title="Sprint board"
                  value={comparisonLabel}
                  description={
                    membership?.currentSprintOriginBoardId != null
                      ? `Origin board ID: ${membership.currentSprintOriginBoardId}`
                      : 'Origin board unavailable'
                  }
                />
              </Inline>
            </EvidenceSection>

            {/* 03 Diagnosis report */}

            <EvidenceSection
              number="03"
              title="Diagnosis report"
              description="Findings generated from the Jira evidence collected for this issue and board."
            >
              {diagnosisReport ? (
                <Stack space="space.200">

                  <Box xcss={sprintCardStyles}>
                    <Stack space="space.150">
                      <Heading size="medium">
                        Overall result
                      </Heading>

                      <Text
                        color={getSeverityColor(
                          diagnosisReport.overallStatus === 'problems_found'
                            ? 'critical'
                            : diagnosisReport.overallStatus === 'needs_attention'
                              ? 'warning'
                              : 'success'
                        )}
                      >
                        {overallStatusLabel}
                      </Text>

                      <DetailRow
                        label="Total findings"
                        value={diagnosisReport.summary?.totalFindings}
                      />

                      <DetailRow
                        label="Problems"
                        value={diagnosisReport.summary?.problems}
                      />

                      <DetailRow
                        label="Warnings"
                        value={diagnosisReport.summary?.warnings}
                      />

                      <DetailRow
                        label="Inconclusive"
                        value={diagnosisReport.summary?.inconclusive}
                      />
                    </Stack>
                  </Box>

                  <Heading size="small">
                    Diagnostic findings
                  </Heading>

                  {diagnosisFindings.length > 0 ? (
                    <Stack space="space.200">
                      {diagnosisFindings.map((finding) => (
                        <DiagnosisFindingCard
                          key={finding.id}
                          finding={finding}
                        />
                      ))}
                    </Stack>
                  ) : (
                    <Text>
                      No diagnostic findings were generated.
                    </Text>
                  )}
                </Stack>
              ) : (
                <Text color="color.text.warning">
                  The diagnosis report was not returned by the backend.
                  Verify the resolver integration.
                </Text>
              )}
            </EvidenceSection>

            {/* 04 Issue details */}

            <EvidenceSection
              number="04"
              title="Issue details"
              description="Basic information retrieved for the selected Jira issue."
            >
              <Stack space="space.100">
                <DetailRow
                  label="Issue key"
                  value={diagnosis.issue?.key}
                />

                <DetailRow
                  label="Summary"
                  value={diagnosis.issue?.summary}
                />

                <DetailRow
                  label="Status"
                  value={diagnosis.issue?.status?.name}
                />

                <DetailRow
                  label="Project"
                  value={diagnosis.issue?.project?.name}
                />
              </Stack>
            </EvidenceSection>

            {/* 05 Board configuration */}

            <EvidenceSection
              number="05"
              title="Board configuration"
              description="Board information and sprint retrieval results."
            >
              <Stack space="space.100">
                <DetailRow
                  label="Board name"
                  value={diagnosis.board?.name}
                />

                <DetailRow
                  label="Board ID"
                  value={diagnosis.board?.id}
                />

                <DetailRow
                  label="Board type"
                  value={diagnosis.board?.type}
                />

                <DetailRow
                  label="Sprint retrieval"
                  value={diagnosis.sprintStatus}
                />

                <DetailRow
                  label="Total board sprints"
                  value={diagnosis.sprints?.length ?? 0}
                />
              </Stack>
            </EvidenceSection>

            {/* 06 Saved filter diagnosis */}

            <EvidenceSection
              number="06"
              title="Saved filter diagnosis"
              description="Checks whether the issue matches the board's saved filter."
            >
              <Stack space="space.100">
                <DetailRow
                  label="Filter name"
                  value={diagnosis.filter?.name}
                />

                <DetailRow
                  label="Filter result"
                  value={filterStatusLabel}
                />

                <DetailRow
    label="Explanation"
    value={
      diagnosis.filterCheck?.explanation ||
      'No explanation available.'
    }
  />

  <DetailRow
    label="JQL"
    value={diagnosis.filter?.jql || 'Unavailable'}
  />


                {diagnosis.filterCheck?.errors?.map(
                  (item, index) => (
                    <Text
                      key={index}
                      color="color.text.danger"
                    >
                      {item}
                    </Text>
                  )
                )}
              </Stack>
            </EvidenceSection>

            {/* 07 Sprint diagnosis */}

            <EvidenceSection
              number="07"
              title="Sprint diagnosis"
              description="Checks sprint membership and compares sprint information with the selected board."
            >
              <Stack space="space.200">

                <DetailRow
                  label="Membership retrieval"
                  value={diagnosis.issueSprintStatus}
                />

                <DetailRow
                  label="Membership status"
                  value={membershipLabel}
                />

                <DetailRow
                  label="Selected board ID"
                  value={membership?.selectedBoardId}
                />

                <Heading size="small">
                  Current sprint
                </Heading>

                {currentSprint ? (
                  <SprintCard
                    sprint={{
                      ...currentSprint,
                      originBoardId:
                        membership?.currentSprintOriginBoardId ??
                        currentSprint.originBoardId,
                    }}
                  />
                ) : (
                  <Text>
                    No current sprint was returned for this issue.
                  </Text>
                )}

                <DetailRow
                  label="Board comparison"
                  value={comparisonLabel}
                />

                {membership?.sprintBoardStatus === 'different_board' && (
                  <Text color="color.text.warning">
                    This sprint is associated with a different board.
                    This alone does not mean the issue is excluded
                    from the selected board.
                  </Text>
                )}

                <Heading size="small">
                  Closed sprint history
                </Heading>

                {membership?.closedSprints?.length > 0 ? (
                  <Stack space="space.200">
                    {membership.closedSprints.map((sprint) => (
                      <SprintCard
                        key={sprint.id}
                        sprint={sprint}
                        showDates
                      />
                    ))}
                  </Stack>
                ) : (
                  <Text>
                    No closed sprint history was returned.
                  </Text>
                )}

                <Heading size="small">
                  Board sprint list
                </Heading>

                {diagnosis.sprints?.length > 0 ? (
                  <Stack space="space.200">
                    {diagnosis.sprints.map((sprint) => (
                      <SprintCard
                        key={sprint.id}
                        sprint={sprint}
                      />
                    ))}
                  </Stack>
                ) : (
                  <Text>
                    No board sprints were returned.
                  </Text>
                )}

              </Stack>
            </EvidenceSection>

          </Stack>
        )}
      </Stack>
    </Box>
  );
};

// --------------------------------------------------
// Forge entry point
// --------------------------------------------------

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
