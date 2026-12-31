import { BadgeCheck, Bookmark, CircleCheck, CircleX, FileText, Handshake, PhoneCall, Trophy, UserPlus, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Appointment, Lead, Message, Salesperson, Vehicle } from '../data/mockData';
import type { Tone } from './tone';

/** How each status is named and colored. Every screen reads it from here, so they always agree. */
export interface StatusMeta { label: string; tone: Tone; icon?: LucideIcon }

export const leadStatus: Record<Lead['status'], StatusMeta> = {
  new: { label: 'New', tone: 'info', icon: UserPlus },
  contacted: { label: 'Contacted', tone: 'neutral', icon: PhoneCall },
  qualified: { label: 'Qualified', tone: 'progress', icon: BadgeCheck },
  proposal: { label: 'Proposal', tone: 'warn', icon: FileText },
  won: { label: 'Won', tone: 'good', icon: Trophy },
  lost: { label: 'Lost', tone: 'neutral', icon: CircleX },
};
export const leadStages = Object.keys(leadStatus) as Lead['status'][];

export const vehicleStatus: Record<Vehicle['status'], StatusMeta> = {
  available: { label: 'Available', tone: 'good', icon: CircleCheck },
  reserved: { label: 'Reserved', tone: 'warn', icon: Bookmark },
  sold: { label: 'Sold', tone: 'neutral', icon: Handshake },
  service: { label: 'In service', tone: 'info', icon: Wrench },
};

export const personStatus: Record<Salesperson['status'], StatusMeta> = {
  active: { label: 'Active', tone: 'good' },
  'with-customer': { label: 'With customer', tone: 'info' },
  break: { label: 'On break', tone: 'warn' },
  offline: { label: 'Offline', tone: 'neutral' },
};

export const appointmentStatus: Record<Appointment['status'], StatusMeta> = {
  confirmed: { label: 'Confirmed', tone: 'good' },
  pending: { label: 'Pending', tone: 'warn' },
  cancelled: { label: 'Cancelled', tone: 'bad' },
  completed: { label: 'Completed', tone: 'neutral' },
  'no-show': { label: 'No-show', tone: 'bad' },
};

export const appointmentType: Record<Appointment['type'], string> = {
  'test-drive': 'Test drive',
  delivery: 'Delivery',
  service: 'Service',
  consultation: 'Consultation',
};

export const channelLabel: Record<Message['channel'], string> = {
  email: 'Email',
  sms: 'SMS',
  whatsapp: 'WhatsApp',
  'amazon-connect': 'Amazon Connect',
};
