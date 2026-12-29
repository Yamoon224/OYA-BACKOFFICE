import { describe, expect, it } from 'vitest';
import { affectedBookings } from '@/features/admin/hooks';
import { expiresIn } from '@/features/bookings/components';
import { occupies } from '@/features/bookings/Planning';
import { atLeast } from '@/features/session/hooks';
import { ApiError } from '@/lib/api/client';
import type { Booking } from '@/lib/api/types';
import { minutesToTime, timeToMinutes, zonedToIso } from '@/lib/format';

describe('times typed by staff', () => {
  it('are read in the timezone of the establishment, in summer and in winter', () => {
    expect(zonedToIso('2027-01-05T10:00', 'Europe/Paris')).toBe('2027-01-05T10:00:00+01:00');
    expect(zonedToIso('2027-07-05T10:00', 'Europe/Paris')).toBe('2027-07-05T10:00:00+02:00');
    expect(zonedToIso('2027-03-28T12:00', 'Europe/Paris')).toBe('2027-03-28T12:00:00+02:00');
    expect(zonedToIso('2027-01-05T10:00', 'Africa/Abidjan')).toBe('2027-01-05T10:00:00+00:00');
  });
  it('convert to and from minutes', () => {
    expect(timeToMinutes('09:30')).toBe(570);
    expect(minutesToTime(570)).toBe('09:30');
  });
});

describe('planning', () => {
  const stay = {
    timezone: 'UTC',
    starts_at: '2027-01-05T00:00:00+00:00',
    ends_at: '2027-01-07T00:00:00+00:00',
  } as Booking;
  it('shows a stay on each occupied day, not on the departure day', () => {
    expect(['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07'].map((d) => occupies(stay, d))).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });
});

describe('reception', () => {
  it('says when a request expires', () => {
    const now = Date.parse('2027-01-05T00:00:00Z');
    expect(expiresIn('2027-01-05T03:00:00Z', now)).toBe('expire dans 3 h');
    expect(expiresIn('2027-01-05T00:30:00Z', now)).toBe('expire dans 30 min');
  });
});

describe('rights and errors', () => {
  it('ranks the roles', () => {
    expect(atLeast('manager', 'agent')).toBe(true);
    expect(atLeast('agent', 'manager')).toBe(false);
  });
  it('reads the bookings affected by a closure', () => {
    const error = new ApiError(409, 'closure_has_bookings', 'x', {}, { affected: [{ id: '1' }] });
    expect(affectedBookings(error)).toEqual([{ id: '1' }]);
    expect(affectedBookings(new Error('x'))).toBeNull();
  });
});
