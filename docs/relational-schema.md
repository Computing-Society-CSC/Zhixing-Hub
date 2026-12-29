# Proposed relational schema

Design only. The first release can use PostgreSQL behind the DAL. Keep provider-specific account IDs on the server. Use text primary keys for domain records, with foreign keys on all references. Arrays below map to ordered child rows or explicitly specified text arrays.

~~~mermaid
erDiagram
    PROJECT ||--o{ TRACK : offers
    PROJECT ||--o{ MEETING : schedules
    TRACK o|--o{ MEETING : groups
    MEETING ||--o{ MEETING_BLOCK : spans
    PROJECT ||--o{ PROJECT_MEMBER : lists
    TRACK o|--o{ PROJECT_MEMBER : scopes
    PERSON ||--o{ PROJECT_MEMBER : serves
    PERSON ||--o| PRIVATE_CONTACT : has
    PROJECT_MEMBER ||--o| EMAIL_PUBLICATION : permits
    PROJECT ||--o{ LEADER_GRANT : authorizes
    PROJECT ||--o{ MEDIA : displays
    PROJECT ||--o{ ACTIVITY : publishes
    ACTIVITY ||--|{ ACTIVITY_IMAGE : illustrates
    PROJECT ||--o{ PROJECT_CATEGORY : has
    CATEGORY ||--o{ PROJECT_CATEGORY : classifies
    PROJECT ||--o{ PROJECT_TAG : has
    INTEREST_TAG ||--o{ PROJECT_TAG : labels
~~~

| Relation | Fields and constraints |
|---|---|
| projects | id, name required, about and note nullable, requirements and plan text arrays, cas enum array, updated_at |
| tracks | id, project_id, name, unique (project_id, id) |
| meetings | id, project_id, optional track_id, group_id, relation, attendance, level, weekday, local_start, local_end, location. Check start before end when known |
| meeting_blocks | Composite key (meeting_id, block). Restrict block to A–L |
| people | id, display_name nullable. Do not use a name as a unique key |
| project_members | id, project_id, person_id, role, optional track_id. Unique affiliation per person, project, role and track including null tracks |
| private_contacts | person_id primary key, school_email nullable, verification metadata. Restrict reads to authorized server operations |
| email_publications | membership_id primary key, approved address reference, authorized, timestamps. Require a current leader and exact approved address |
| leader_grants | id, project_id, preauthorized_email, optional auth_user_id before first verification, revoked_at. Unique active grant per project and normalized email |
| categories, interest_tags | Each has id and unique name. Keep provisional suggestions in local review data |
| project_categories, project_tags | Composite keys (project_id, category_id) and (project_id, tag_id) |
| media | id, project_id, kind, storage_path, alt, position. Unique order per project and kind |
| activities | id, project_id, activity_date date, title, description, optional_links text array. Index (project_id, activity_date DESC, id) |
| activity_images | id, activity_id, storage_path, alt, position. Unique order per activity |

Use composite (project_id, track_id) foreign keys for meetings and memberships. Enforce nonblank content, valid child references and at least one image at transaction commit, including when deleting an image. Check activity and asset ownership even if their IDs already exist. Reject reparenting. Retain IDs when reordering media.

## Migration boundary

The current project_edits policies allow location changes and leader_access uses arrays of assignments. Before connecting live data, reconcile existing edits, migrate verified grants and revoke legacy location writes. Enforce RLS plus column permissions or scoped mutation functions. Row filtering alone does not restrict columns. Public reads should expose a restricted projection, with private contacts and grant tables inaccessible to anonymous callers. Keep unpublished assets private until reviewed for embedded personal data.

Stage one snapshot at a time and validate foreign keys before applying it. Preserve source and change history outside public tables. Reconcile people through verified identity, never a name-only merge. Use existing IDs for idempotent updates and retain manual changes. Apply approved classification changes separately. No schema or policy changes are executed by this document.
