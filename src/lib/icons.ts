import {
  Briefcase, Camera, Car, Footprints, Globe, Handshake, KeyRound, Mail, Megaphone, MessageCircle, MessageSquare,
  MessagesSquare, Phone, PhoneCall, Search, ShoppingCart, Wrench, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Appointment, Message } from '../data/mockData';

/** Icons for lead sources and ad platforms. Unknown names fall back to a megaphone. */
const sources: Record<string, LucideIcon> = {
  'Meta Ads': Megaphone, Meta: Megaphone,
  'Google Ads': Search, Google: Search,
  'Amazon Ads': ShoppingCart, Amazon: ShoppingCart,
  'NEO CONNECT': Zap,
  Instagram: Camera,
  LinkedIn: Briefcase,
  Referral: Handshake,
  Website: Globe,
  Phone,
  'Walk-in': Footprints,
};
export const sourceIcon = (name: string): LucideIcon => sources[name] ?? Megaphone;

export const channelIcon: Record<Message['channel'], LucideIcon> = {
  email: Mail,
  sms: MessageSquare,
  whatsapp: MessageCircle,
  'amazon-connect': PhoneCall,
};

export const appointmentIcon: Record<Appointment['type'], LucideIcon> = {
  'test-drive': Car,
  delivery: KeyRound,
  service: Wrench,
  consultation: MessagesSquare,
};
