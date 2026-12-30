import { createElement } from 'react';
import { FaAmazon, FaLinkedin } from 'react-icons/fa6';
import { SiFacebook, SiGoogle, SiInstagram, SiMeta, SiWhatsapp } from 'react-icons/si';
import type { IconType } from 'react-icons';
import type { LucideIcon } from 'lucide-react';

/**
 * Official logos of real companies, in their own colors. They take the same place as a lucide icon;
 * only `className` is passed on, because a stroke width would distort a logo.
 */
const brand = (Logo: IconType, color: string) =>
  (({ className }: { className?: string }) =>
    createElement(Logo, { className, color, 'aria-hidden': true })) as unknown as LucideIcon;

export const MetaLogo = brand(SiMeta, '#0467df');
export const GoogleLogo = brand(SiGoogle, '#4285f4');
export const AmazonLogo = brand(FaAmazon, '#ff9900');
export const InstagramLogo = brand(SiInstagram, '#e4405f');
export const FacebookLogo = brand(SiFacebook, '#0866ff');
export const WhatsappLogo = brand(SiWhatsapp, '#25d366');
export const LinkedinLogo = brand(FaLinkedin, '#0a66c2');
