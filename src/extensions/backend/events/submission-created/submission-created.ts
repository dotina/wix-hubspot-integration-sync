import { submissions } from '@wix/forms';
import {
  extractEmailFromSubmission,
  pushFormSubmissionToHubSpot,
  resolveUtmFromSession,
} from '../../../../backend/forms/submission';

export default submissions.onSubmissionCreated(async (event) => {
  const instanceId = event.metadata.instanceId;
  if (!instanceId) return;

  const submission = event.entity as Record<string, unknown>;
  const email = extractEmailFromSubmission(submission);
  const utm = await resolveUtmFromSession(submission, instanceId);

  await pushFormSubmissionToHubSpot(instanceId, {
    email,
    fields: submission.submissions ?? submission.fields,
    utm,
    formName: submission.formName as string | undefined,
    timestamp: submission._createdDate as string | undefined,
  });
});
