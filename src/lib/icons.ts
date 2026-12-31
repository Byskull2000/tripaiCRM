import { createElement } from 'react';
import {
  Car, CarFront, Crown, Ellipsis, Footprints, Gauge, Gem, Globe, Handshake, KeyRound, Mail, Megaphone, MessageSquare,
  MessagesSquare, Phone, PlugZap, Truck, Wrench, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AmazonLogo, GoogleLogo, InstagramLogo, LinkedinLogo, MetaLogo, WhatsappLogo } from './brandIcons';
import type { Appointment, Message } from '../data/mockData';

const series = (n: number) => `var(--color-series-${n})`;

/** A lucide icon that always shows in the color of its series. */
const tinted = (Icon: LucideIcon, color: string) =>
  ((props: { className?: string }) => createElement(Icon, { ...props, color })) as unknown as LucideIcon;

export interface CategoryMeta { icon: LucideIcon; color: string }

/** A lead source or ad platform. Companies keep the color of their own logo on the icon. */
const source = (icon: LucideIcon, n: number): CategoryMeta => ({ icon, color: series(n) });
const ownIcon = (icon: LucideIcon, n: number) => source(tinted(icon, series(n)), n);

const sources: Record<string, CategoryMeta> = {
  'Meta Ads': source(MetaLogo, 1), Meta: source(MetaLogo, 1),
  'Google Ads': source(GoogleLogo, 3), Google: source(GoogleLogo, 3),
  'Amazon Ads': source(AmazonLogo, 2), Amazon: source(AmazonLogo, 2),
  'NEO CONNECT': ownIcon(Zap, 7),
  'Walk-in': ownIcon(Footprints, 4),
  Referral: ownIcon(Handshake, 5),
  Website: ownIcon(Globe, 6),
  Phone: ownIcon(Phone, 3),
  Instagram: source(InstagramLogo, 7),
  LinkedIn: source(LinkedinLogo, 3),
};
const other: CategoryMeta = { icon: Ellipsis, color: 'var(--color-series-other)' };

/** Unknown names fall back to a megaphone. */
export const sourceIcon = (name: string): LucideIcon => sources[name]?.icon ?? Megaphone;
/** Icon and color for a chart; "Other" and unknown names are gray. */
export const sourceMeta = (name: string): CategoryMeta => sources[name] ?? other;

const vehicleCategories: Record<string, CategoryMeta> = {
  SUV: { icon: CarFront, color: series(1) },
  Sedan: { icon: Car, color: series(2) },
  Truck: { icon: Truck, color: series(3) },
  Luxury: { icon: Gem, color: series(4) },
  'Luxury SUV': { icon: Crown, color: series(5) },
  EV: { icon: PlugZap, color: series(6) },
  Sports: { icon: Gauge, color: series(7) },
};
export const vehicleCategoryMeta = (name: string): CategoryMeta => vehicleCategories[name] ?? other;

export const channelIcon: Record<Message['channel'], LucideIcon> = {
  email: Mail,
  sms: MessageSquare,
  whatsapp: WhatsappLogo,
  'amazon-connect': AmazonLogo,
};

export const appointmentIcon: Record<Appointment['type'], LucideIcon> = {
  'test-drive': Car,
  delivery: KeyRound,
  service: Wrench,
  consultation: MessagesSquare,
};
