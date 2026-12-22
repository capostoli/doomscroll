import { useState } from 'react';
import { ChevronDown, Search, SquarePen } from 'lucide-react';
import { useGame } from '../../game/store';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { START_MIN } from '../../utils/time';
import { sound } from '../../utils/sound';
import { DirectRow, DirectThread, sortedThreads } from '../shared/Direct';
import { MoreSheet } from '../shared/Sheets';

/** Notes change as the night goes on, like everyone else's do. */
const NOTES: Array<{ key: string; lines: Array<[number, string]> }> = [
  { key: 'claudia', lines: [[0, 'sunday reset'], [98, 'THE STATEMENT'], [212, 'ok I’m crying']] },
  { key: 'luke', lines: [[0, '6am run club'], [130, 'awake. don’t @ me']] },
  { key: 'camille', lines: [[0, 'back in Paris'], [42, 'offline.'], [210, 'hi. I’m camille']] },
  { key: 'ines', lines: [[0, '♫ Clube da Esquina'], [300, 'bom dia']] },
];

export function IGMessages({ chat, onChat, onOpenCreator, onOpenItem }: { chat: string | null; onChat: (key: string | null) => void; onOpenCreator: (key: string) => void; onOpenItem: (id: string) => void }) {
  const dms = useGame((s) => s.dms);
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const startDm = useGame((s) => s.startDm);
  const [query, setQuery] = useState('');
  const [compose, setCompose] = useState(false);
  const threads = sortedThreads(dms, 'ig');
  const q = query.trim().toLowerCase();
  const shown = threads.filter((t) => !q || PEOPLE[t.person].name.toLowerCase().includes(q) || PEOPLE[t.person].handle.includes(q));

  return (
    <div className="ig-messages">
      <div className="ig-sheet-top"><span className="ig-top-spacer" /><div className="ig-dm-title"><strong>night.scroller</strong><ChevronDown size={15} strokeWidth={2.6} /></div><button type="button" aria-label="New message" onClick={() => { sound.tap(); setCompose(true); }}><SquarePen size={23} /></button></div>
      <div className="ig-dm-list">
        <label className="ig-dm-search"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search messages" /></label>
        {!q && (
          <div className="ig-dm-notes">
            <div className="ig-dm-note"><em>Your note</em><span className="ig-dm-note-avatar"><img src="assets/avatars/m19.jpg" alt="" /></span><small>Your note</small></div>
            {NOTES.map((n) => {
              const line = n.lines.filter(([at]) => at <= elapsed).pop()![1];
              return (
                <button type="button" className="ig-dm-note" key={n.key} onClick={() => { sound.tap(); onChat(`ig:${n.key}`); }}>
                  <em>{line}</em>
                  <span className="ig-dm-note-avatar"><img src={personAvatar(PEOPLE[n.key])} alt="" /></span>
                  <small>{PEOPLE[n.key].name.split(' ')[0]}</small>
                </button>
              );
            })}
          </div>
        )}
        <div className="ig-dm-list-label"><strong>Messages</strong><span>Requests (3)</span></div>
        {shown.map((t) => <DirectRow key={t.key} thread={t} onOpen={() => onChat(t.key)} />)}
        {shown.length === 0 && <div className="ig-empty"><span>No results</span></div>}
      </div>
      {chat && <DirectThread key={chat} threadKey={chat} onBack={() => onChat(null)} onOpenProfile={onOpenCreator} onOpenItem={onOpenItem} />}
      {compose && (
        <MoreSheet title="New message" variant="instagram" onClose={() => setCompose(false)}
          options={['claudia', 'luke', 'maya', 'sofia', 'theo', 'ines'].map((k) => ({ key: k, label: PEOPLE[k].name, sub: PEOPLE[k].handle, icon: <img className="more-avatar" src={personAvatar(PEOPLE[k])} alt="" />, onClick: () => onChat(startDm('ig', k)) }))}
        />
      )}
    </div>
  );
}
