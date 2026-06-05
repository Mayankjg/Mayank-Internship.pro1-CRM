import type { TagEntity, TagListItem } from "./tag.api";

/**
 * UI-layer tag — what components and stores work with.
 */
export interface UITag {
  id:              string;
  organization_id: string;
  name:            string;
  slug:            string;
  description:     string | null;
  color:           string;
  created_at:      string;
  usage_count:     number;
}

/** Map TagListItem (from list response) → UITag */
export function toUITag(tag: TagListItem): UITag {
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

/**
 * Map TagEntity (from create / update / get-by-id) → UITag.
 * Pass existing usage_count if available (e.g. during optimistic update).
 */
export function toUITagFromEntity(tag: TagEntity, usage_count = 0): UITag {
  return {
    id:              tag.id,
    organization_id: tag.organization_id,
    name:            tag.name,
    slug:            tag.slug,
    description:     tag.description,
    color:           tag.color,
    created_at:      tag.created_at,
    usage_count,
  };
}