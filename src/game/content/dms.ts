import type { DmThread } from '../types';
import { START_MIN } from '../../utils/time';

const thread = (app: DmThread['app'], person: string, agoMin: number, unread: number, online: boolean, lines: Array<string | [string]>): DmThread => ({
  key: `${app}:${person}`, app, person, unread, online, lastAt: START_MIN - agoMin,
  // A bare string is from them; a one-item array is from you.
  msgs: lines.map((l, i) => ({ id: `${person}-${i}`, me: Array.isArray(l), t: Array.isArray(l) ? l[0] : l, at: START_MIN - agoMin - (lines.length - 1 - i) * 3 })),
});

const list: DmThread[] = [
  thread('ig', 'claudia', 6, 2, true, ['did you try the sheets thing', ['yes and I hate that you were right'], 'told you. sheets first', 'okay but are you awake', 'I can see you liking posts 👀']),
  thread('ig', 'camille', 180, 2, true, ['Thank you for the sweet note about Paris 🤍', ['the table!! how did you find it'], 'It found me.', 'You’re still up? Good. The Gstaad photos are up 🤍', 'Tell me you saw the fireplace']),
  thread('ig', 'luke', 300, 1, false, ['good to meet you sunday!', ['you too. my legs don’t work'], 'that means it worked', 'run club tomorrow? 6am', 'you’re not coming are you']),
  thread('ig', 'theo', 1440, 0, false, [['desk looks sick'], 'thanks!! cable situation pending']),
  thread('ig', 'ines', 2880, 0, false, ['the apartment tour is up 🏡', ['the dishwasher!!!'], 'he says hello']),
  thread('tt', 'sofia', 35, 0, true, ['ok who sent YOU the raccoon one', ['everyone. everyone sent me the raccoon one'], 'as they should']),
  thread('tt', 'rae', 1500, 0, false, [['are you reading or scrolling'], 'both. it’s called balance']),
  thread('tt', 'matt', 4400, 0, false, ['this pasta video. tell me I’m wrong', ['you’re not wrong']]),
  thread('fb', 'linda', 4300, 0, false, ['Did you get the birthday card dear', ['yes!! thank you it was so sweet'], 'Good. Harold picked it out. (I picked it out)']),
  thread('fb', 'ashley', 4, 2, true, ['Did you see the engagement pics?! 💍', 'Also why are you still online lol']),
  thread('fb', 'trevor', 60, 2, false, [['Hey is the Peloton still available?'], 'Yes!! Who’s asking', ['me. just curious'], 'My wife says I have to sell it', 'How curious are you, $ wise']),
  thread('fb', 'brenda', 120, 1, true, ['Did you try my pancake recipe yet?? 🥞']),
];

export const INITIAL_DMS: Record<string, DmThread> = Object.fromEntries(list.map((t) => [t.key, t]));
