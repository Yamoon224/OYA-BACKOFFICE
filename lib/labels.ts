import type { BookingStatus, Role } from './api/types';

/** Texts of the interface. Another language is another file with the same shape. */
export const statusLabels: Record<BookingStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  completed: 'Terminée',
  no_show: 'Absent',
  cancelled: 'Annulée',
  rejected: 'Refusée',
  expired: 'Expirée',
};

export const roleLabels: Record<Role, string> = {
  client: 'Client',
  agent: 'Agent',
  manager: 'Gestionnaire',
  admin: 'Administrateur',
};

export const templateLabels: Record<string, string> = {
  pending: 'Demande reçue',
  confirmed: 'Confirmation',
  rejected: 'Refus',
  cancelled: 'Annulation',
  expired: 'Expiration',
  rescheduled: 'Report',
  reminder: 'Rappel',
};

export const weekdays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
