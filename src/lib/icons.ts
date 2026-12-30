import {
  Car, Footprints, Globe, Handshake, KeyRound, Mail, Megaphone, MessageSquare,
  MessagesSquare, Phone, Wrench, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AmazonLogo, GoogleLogo, InstagramLogo, LinkedinLogo, MetaLogo, WhatsappLogo } from './brandIcons';
import type { Appointment, Message } from '../data/mockData';

/** Icons for lead sources and ad platforms. Unknown names fall back to a megaphone. */
const sources: Record<string, LucideIcon> = {
  'Meta Ads': MetaLogo, Meta: MetaLogo,
  'Google Ads': GoogleLogo, Google: GoogleLogo,
  'Amazon Ads': AmazonLogo, Amazon: AmazonLogo,
  'NEO CONNECT': Zap,
  Instagram: InstagramLogo,
  LinkedIn: LinkedinLogo,
  Referral: Handshake,
  Website: Globe,
  Phone,
  'Walk-in': Footprints,
};
export const sourceIcon = (name: string): LucideIcon => sources[name] ?? Megaphone;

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
