import type { NotifApp } from '../../game/types';
import { OSAppIcon, type OSAppIconName } from './Icons';

export const NOTIF_ICON_MAP: Record<NotifApp, OSAppIconName> = {
  messages: 'messages',
  instagram: 'instagram',
  tiktok: 'tiktok',
  facebook: 'facebook',
  calendar: 'calendar',
  clock: 'clock',
  settings: 'settings',
  health: 'health',
  mail: 'mail',
  screen: 'settings',
};

export function NotifIcon({ app, size = 24 }: { app: NotifApp; size?: number }) {
  return <OSAppIcon name={NOTIF_ICON_MAP[app] || 'settings'} size={size} />;
}
