
import { JiraApiError } from '../services/jira-api';

/**
 * Executes a backend operation and returns
 * a consistent response to the frontend.
 */
export async function execute(operation) {
  try {
    const data = await operation();

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error('JiraTrace operation failed:', error.name);

    let message = 'Unable to complete the requested operation.';

    if (error instanceof JiraApiError) {
      if (error.status === 403) {
        message = 'You do not have permission to access this Jira information.';
      } else if (error.status === 404) {
        message = 'The requested Jira information was not found or is not accessible.';
      }
    } else if (error instanceof Error) {
      message = error.message;
    }

    return {
      success: false,
      error: { message },
    };
  }
}
