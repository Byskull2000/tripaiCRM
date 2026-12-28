import React from 'react';
import {
  LayoutDashboard, Users, Car, Megaphone, MessageSquare,
  Target, Calendar, Bot, BarChart3, Zap, BookOpen, Monitor, UserPlus,
} from 'lucide-react';
import { vehicles, leads, appointments, messages } from '../data/mockData';

export type View =
  | 'executive'
  | 'salesperson'
  | 'inventory'
  | 'marketing'
  | 'inbox'
  | 'leads'
  | 'appointments'
  | 'ai-assistant'
  | 'team-performance'
  | 'integrations'
  | 'manager-guide'
  | 'activtrak'
  | 'users';

export interface NavItem {
  id: View;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  iconColor?: string;
}

export const navItems: NavItem[] = [
  { id: 'executive',        label: 'Executive Dashboard',   icon: <LayoutDashboard size={16} />, iconColor: '#C0392B' },
  { id: 'salesperson',      label: 'Salesperson Dashboard', icon: <Users size={16} />,           iconColor: '#2D8653' },
  { id: 'inventory',        label: 'Vehicle Inventory',     icon: <Car size={16} />,             iconColor: '#1D6FA4', badge: vehicles.length },
  { id: 'marketing',        label: 'Marketing Center',      icon: <Megaphone size={16} />,       iconColor: '#B45309' },
  { id: 'inbox',            label: 'Customer Inbox',        icon: <MessageSquare size={16} />,   iconColor: '#6B4FA0', badge: messages.filter(m => !m.read).length },
  { id: 'leads',            label: 'Leads & Follow-ups',    icon: <Target size={16} />,          iconColor: '#C0392B', badge: leads.length },
  { id: 'appointments',     label: 'Appointments',          icon: <Calendar size={16} />,        iconColor: '#1D6FA4', badge: appointments.length },
  { id: 'ai-assistant',     label: 'AI Sales Assistant',    icon: <Bot size={16} />,             iconColor: '#6B4FA0' },
  { id: 'team-performance', label: 'Team Performance',      icon: <BarChart3 size={16} />,       iconColor: '#2D8653' },
  { id: 'activtrak',        label: 'ActivTrak Activity',    icon: <Monitor size={16} />,         iconColor: '#C0392B' },
  { id: 'integrations',     label: 'Integration Center',    icon: <Zap size={16} />,             iconColor: '#B45309' },
  { id: 'users',            label: 'User Management',       icon: <UserPlus size={16} />,        iconColor: '#6B4FA0' },
  { id: 'manager-guide',    label: 'Manager Guide',         icon: <BookOpen size={16} />,        iconColor: '#1D6FA4' },
];

/** The five most important screens, shown in the phone bottom bar. */
export const mobileNavItems: NavItem[] = (['executive', 'leads', 'appointments', 'activtrak', 'manager-guide'] as View[])
  .map(id => navItems.find(n => n.id === id)!);

export const viewLabels: Record<View, string> = Object.fromEntries(navItems.map(n => [n.id, n.label])) as Record<View, string>;
