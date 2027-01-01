import { router } from 'expo-router';

import { waitingForYou } from '@/lib/peopleText';
import { useNow } from '@/lib/useNow';
import { usePeople } from '@/services/people';
import { Button } from './Button';
import { Card } from './Card';
import { T } from './T';

/** Shows at the top of Today when a buddy asked for help and hasn't heard back. */
export function BuddyAlert() {
  const { people } = usePeople();
  const now = useNow();
  const waiting = people ? waitingForYou(people.buddies, now) : null;
  if (!waiting) return null;
  const { buddy } = waiting;
  return (
    <Card tint="gold">
      <T variant="heading">{`${buddy.name} could use you`}</T>
      <T>A quick reply can help them get through this.</T>
      <Button label="Reply" icon="heart" onPress={() => router.push({ pathname: '/people/buddy/[id]', params: { id: buddy.id } })} />
    </Card>
  );
}
