import type { TagData, CreatedTagData } from "./tag.api";

/**
 * UI-layer tag — what components and stores work with.
 */
export interface UITag {
  id:              string;
  organization_id: string;
  name:            string;
  slug:            string;
  description:     string | null;
  color:           string | null;
  created_at:      string;
  usage_count:     number;      // 0 for newly created tags
}

/** Map TagData (from list) → UITag */
export function toUITag(tag: TagData): UITag {
  return {
    id:              tag.id,
    organization_id: tag.organization_id,
    name:            tag.name,
    slug:            tag.slug,
    description:     tag.description,
    color:           tag.color,
    created_at:      tag.created_at,
    usage_count:     tag.usage_count,
  };
}

/** Map CreatedTagData (from create) → UITag */
export function toUITagFromCreated(tag: CreatedTagData): UITag {
  return {
    id:              tag.id,
    organization_id: tag.organization_id,
    name:            tag.name,
    slug:            tag.slug,
    description:     tag.description,
    color:           tag.color,
    created_at:      tag.created_at,
    usage_count:     0,   // newly created — no usage yet
  };
}