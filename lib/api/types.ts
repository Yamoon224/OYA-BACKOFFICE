import type { components } from './schema';

type Schemas = components['schemas'];
export type Booking = Schemas['Booking'];
export type BookingStatus = Schemas['BookingStatus'];
export type Slot = Schemas['Slot'];
export type User = Schemas['User'];
export type Role = User['role'];
export type Establishment = Schemas['Establishment'];
export type AdminResource = Schemas['AdminResource'];
export type ResourceInput = Schemas['ResourceInput'];
export type Window = Schemas['Window'];
export type AffectedBooking = Schemas['AffectedBooking'];
export type Template = Schemas['Template'];
export type OccupancyRow = Schemas['OccupancyRow'];
