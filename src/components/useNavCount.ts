import { useRound } from '../data/roundProgress';
import type { NavItem } from './navigation';

/** Number next to a menu entry. The daily round's goes down as the manager decides. */
export function useNavCount(): (item: NavItem) => number | undefined {
  const { open } = useRound();
  return item => (item.id === 'round' ? open.length : item.count);
}
