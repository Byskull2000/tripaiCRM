import { useInbox } from '../data/inbox';
import { useRound } from '../data/roundProgress';
import type { NavItem } from './navigation';

/** Number next to a menu entry. The round's and the inbox's go down as the manager works. */
export function useNavCount(): (item: NavItem) => number | undefined {
  const { open } = useRound();
  const { unread } = useInbox();
  return item => (item.id === 'round' ? open.length : item.id === 'inbox' ? unread : item.count);
}
