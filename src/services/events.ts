import { apiRequest } from '../lib/api';
import type { BackendChallenge } from './challenges';

export type EventVisibility = 'PRIVATE' | 'PUBLIC';
export type EventLifecycleStatus = 'UPCOMING' | 'LIVE' | 'FINISHED';
export type RegistrationStatus = 'NOT_OPEN' | 'OPEN' | 'CLOSED';

export interface CtfEventPublic {
  id: string;
  slug: string;
  title: string;
  description: string;
  visibility: EventVisibility;
  status: EventLifecycleStatus;
  registration_status: RegistrationStatus;
  registration_start: string;
  registration_end: string;
  starts_at: string;
  ends_at: string;
  max_participants?: number | null;
  participants_count: number;
  challenges_count: number;
  is_registered: boolean;
  is_active: boolean;
}

export interface CtfEventAdmin extends CtfEventPublic {
  join_code?: string | null;
  challenge_ids: string[];
  created_at: string;
}

export interface EventScoreboardEntry {
  rank: number;
  user_id: string;
  username: string;
  score: number;
  solved_count: number;
}

export interface CtfEventDetail extends CtfEventPublic {
  challenges: BackendChallenge[];
  scoreboard: EventScoreboardEntry[];
}

export interface CtfEventParticipant {
  user_id: string;
  username: string;
  email: string;
  joined_at: string;
  score: number;
  solved_count: number;
}

export interface CtfEventPayload {
  title: string;
  description: string;
  visibility: EventVisibility;
  join_code?: string | null;
  registration_start: string;
  registration_end: string;
  starts_at: string;
  ends_at: string;
  max_participants?: number | null;
  challenge_ids: string[];
  is_active: boolean;
}

export async function getEvents(): Promise<CtfEventPublic[]> {
  return apiRequest<CtfEventPublic[]>('/api/v1/events');
}

export async function getEventDetail(eventId: string): Promise<CtfEventDetail> {
  return apiRequest<CtfEventDetail>(`/api/v1/events/${eventId}`);
}

export async function joinEvent(
  eventId: string,
  joinCode?: string
): Promise<CtfEventPublic> {
  return apiRequest<CtfEventPublic>(`/api/v1/events/${eventId}/join`, {
    method: 'POST',
    body: JSON.stringify(joinCode ? { join_code: joinCode } : {}),
  });
}

export async function adminGetEvents(): Promise<CtfEventAdmin[]> {
  return apiRequest<CtfEventAdmin[]>('/api/v1/admin/events');
}

export async function adminCreateEvent(
  payload: CtfEventPayload
): Promise<CtfEventAdmin> {
  return apiRequest<CtfEventAdmin>('/api/v1/admin/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateEvent(
  eventId: string,
  payload: Partial<CtfEventPayload>
): Promise<CtfEventAdmin> {
  return apiRequest<CtfEventAdmin>(`/api/v1/admin/events/${eventId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteEvent(eventId: string): Promise<void> {
  await apiRequest<unknown>(`/api/v1/admin/events/${eventId}`, {
    method: 'DELETE',
  });
}

export async function adminGetEventParticipants(
  eventId: string
): Promise<CtfEventParticipant[]> {
  return apiRequest<CtfEventParticipant[]>(
    `/api/v1/admin/events/${eventId}/participants`
  );
}

export async function adminRemoveEventParticipant(
  eventId: string,
  userId: string
): Promise<void> {
  await apiRequest<unknown>(
    `/api/v1/admin/events/${eventId}/participants/${userId}`,
    {
      method: 'DELETE',
    }
  );
}
