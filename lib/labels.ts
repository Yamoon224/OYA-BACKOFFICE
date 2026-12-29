import type { BookingStatus, Role } from './api/types';
import { t } from './i18n';

export const statusLabels: Record<BookingStatus, string> = t.statuses;
export const roleLabels: Record<Role, string> = t.roles;
export const templateLabels = t.templates.keys;
export const weekdays = t.weekdays;
