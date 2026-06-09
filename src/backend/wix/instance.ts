import { auth } from '@wix/essentials';

export async function requireUserInstance(): Promise<string> {
  const { instanceId, subjectType } = await auth.getTokenInfo();
  if (subjectType !== 'USER' || !instanceId) {
    throw new Error('Forbidden');
  }
  return instanceId;
}

export async function getOptionalInstanceId(): Promise<string | undefined> {
  try {
    const { instanceId } = await auth.getTokenInfo();
    return instanceId;
  } catch {
    return undefined;
  }
}
