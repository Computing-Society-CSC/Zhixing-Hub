// Server-side contracts only. Implementations must derive identity from a verified session.
import type {
  ActivityInput,
  Block,
  Id,
  LeaderPatch,
  Project,
  ProjectMember,
} from "./data-contract";

export type PrivateContact = {
  personId: Id;
  schoolEmail: string | null;
};
export type EmailPublication = {
  membershipId: Id;
  authorized: boolean | null;
};
export type LeaderGrant = {
  authUserId: Id;
  preauthorizedEmail: string;
  projectId: Id;
};
export type VerifiedSession = { authUserId: Id; verifiedEmail: string };
function schoolAddress(email: string) {
  return /^[^@\s]+@uwcchina\.org$/i.test(email);
}
export function canPublish(
  session: VerifiedSession | null,
  grant: LeaderGrant | null,
  projectId: Id,
) {
  return !!(
    session &&
    grant &&
    session.authUserId &&
    projectId &&
    grant.authUserId === session.authUserId &&
    grant.projectId === projectId &&
    schoolAddress(session.verifiedEmail) &&
    grant.preauthorizedEmail.toLowerCase() ===
      session.verifiedEmail.toLowerCase()
  );
}

export function publicMember(
  member: Omit<ProjectMember, "publicSchoolEmail">,
  contact: PrivateContact | null,
  permission: EmailPublication | null,
): ProjectMember {
  const { id, projectId, trackId, person, role } = member;
  const base = {
    id,
    projectId,
    trackId,
    person: { id: person.id, name: person.name },
  };
  if (role !== "leader") return { ...base, role };
  const email = contact?.personId === person.id ? contact.schoolEmail : null;
  const allowed =
    permission?.membershipId === id && permission.authorized === true;
  return {
    ...base,
    role,
    publicSchoolEmail: allowed && email && schoolAddress(email) ? email : null,
  };
}

export interface ProjectReader {
  list(blocks?: readonly Block[]): Promise<Project[]>;
  get(projectId: Id): Promise<Project | null>;
}
// Server Actions parse unknown payloads. Each mutation rechecks the session and assignment.
export interface LeaderWriter {
  publish(projectId: Id, patch: LeaderPatch): Promise<void>;
  createActivity(projectId: Id, input: ActivityInput): Promise<Id>;
  updateActivity(
    projectId: Id,
    activityId: Id,
    input: ActivityInput,
  ): Promise<void>;
  deleteActivity(projectId: Id, activityId: Id): Promise<void>;
}
