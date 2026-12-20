import type {
  CategoryColorKey,
  CategoryIconKey,
  CategoryInput,
  CategoryKind,
  CategoryUpdateInput,
  FinanceResult,
} from '../types';
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  CATEGORY_KINDS,
  CATEGORY_NAME_MAX_LENGTH,
  cleanText,
  isOneOf,
  isRecord,
} from './primitives';
import { fail, ok } from './result';

export function validateCategoryName(raw: unknown): FinanceResult<string> {
  if (typeof raw !== 'string') return fail('category_name_required');
  const name = cleanText(raw);
  if (!name) return fail('category_name_required');
  if (name.length > CATEGORY_NAME_MAX_LENGTH) return fail('category_name_too_long');
  return ok(name);
}

export function validateCategoryKind(raw: unknown): FinanceResult<CategoryKind> {
  if (!isOneOf(raw, CATEGORY_KINDS)) return fail('category_kind_invalid');
  return ok(raw);
}

export function validateCategoryColor(raw: unknown): FinanceResult<CategoryColorKey> {
  if (!isOneOf(raw, CATEGORY_COLORS)) return fail('category_color_invalid');
  return ok(raw);
}

export function validateCategoryIcon(raw: unknown): FinanceResult<CategoryIconKey> {
  if (!isOneOf(raw, CATEGORY_ICONS)) return fail('category_icon_invalid');
  return ok(raw);
}

export function validateCategoryInput(raw: unknown): FinanceResult<CategoryInput> {
  if (!isRecord(raw)) return fail('category_kind_invalid');
  const kind = validateCategoryKind(raw.kind);
  if (!kind.ok) return kind;
  const name = validateCategoryName(raw.name);
  if (!name.ok) return name;
  const color = validateCategoryColor(raw.color);
  if (!color.ok) return color;
  const icon = validateCategoryIcon(raw.icon);
  if (!icon.ok) return icon;

  return ok({
    kind: kind.data,
    name: name.data,
    color: color.data,
    icon: icon.data,
  });
}

export function validateCategoryUpdateInput(raw: unknown): FinanceResult<CategoryUpdateInput> {
  if (!isRecord(raw)) return fail('category_name_required');
  const name = validateCategoryName(raw.name);
  if (!name.ok) return name;
  const color = validateCategoryColor(raw.color);
  if (!color.ok) return color;
  const icon = validateCategoryIcon(raw.icon);
  if (!icon.ok) return icon;

  return ok({
    name: name.data,
    color: color.data,
    icon: icon.data,
  });
}
