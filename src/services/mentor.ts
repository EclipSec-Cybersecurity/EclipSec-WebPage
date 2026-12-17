import { apiRequest } from '../lib/api';

export interface MentorMessage {
  role: 'user' | 'model';
  content: string;
}

export interface MentorChatResponse {
  reply: string;
  model: string;
}

export async function sendMentorMessage(
  messages: MentorMessage[],
  challengeSlug?: string | null
): Promise<MentorChatResponse> {
  return apiRequest<MentorChatResponse>('/api/v1/mentor/chat', {
    method: 'POST',
    body: JSON.stringify({
      challenge_slug: challengeSlug || undefined,
      messages,
    }),
  });
}
