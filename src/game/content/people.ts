import type { CommentFull, CommentSeed, Person, Valence } from '../types';

export const AV = (file: string) => `assets/avatars/${file}.jpg`;
export const MEDIA = (name: string) => `assets/media/${name}.jpg`;

export function personAvatar(p: Person): string {
  return p.avatarUrl || AV(p.avatar);
}

export const PEOPLE: Record<string, Person> = {
  // ── Creators & accounts ────────────────────────────────────────────────
  dailybrief: { name: 'Daily Brief Now', handle: 'dailybriefnow', avatar: 'm32', verified: true, followers: '2.4M', bio: 'Breaking news, faster than your alarm.' },
  chloe: { name: 'Chloe', handle: 'chloe.talks', avatar: 'w44', followers: '881K', bio: 'overthinking out loud' },
  dre: { name: 'Dre', handle: 'rentgen.z', avatar: 'm22', followers: '122K', bio: 'rent is too high. that is the whole channel.' },
  sam: { name: 'Sam', handle: 'tech.burnout', avatar: 'm45', followers: '233K', bio: 'laid off. still online.' },
  weatherwire: { name: 'Weather Wire', handle: 'weatherwire', avatar: 'm52', verified: true, followers: '1.1M', bio: 'Weather is getting weirder.' },
  deeppill: { name: 'Dee', handle: 'deeppill.podcast', avatar: 'm57', followers: '540K', bio: 'do your own research (but only on this app)' },
  livia: { name: 'Livia', handle: 'luxelivia', avatar: 'w12', verified: true, followers: '1.8M', bio: 'curating the life you wish you had' },
  tara: { name: 'Tara Chen', handle: 'fitwithtara', avatar: 'w68', verified: true, followers: '964K', bio: '5AM club. no excuses.' },
  cole: { name: 'Cole', handle: '4am.bro', avatar: 'm11', followers: '410K', bio: 'discipline > sleep' },
  nia: { name: 'Nia', handle: 'datingdiary', avatar: 'w32', followers: '302K', bio: 'dating in this economy' },
  len: { name: 'Dr. Len', handle: 'redflag.radio', avatar: 'w90', followers: '210K', bio: 'therapist. yes, that was a red flag.' },
  marco: { name: 'Marco', handle: 'chefmarco.cooks', avatar: 'm4', verified: true, followers: '1.2M', bio: 'restaurant food at home' },
  benny: { name: "Benny's mom", handle: 'goldenbenny', avatar: 'w26', avatarUrl: MEDIA('golden'), followers: '3.1M', bio: 'my dog is my whole personality' },
  tax: { name: 'Tax the Cat', handle: 'catnamedtax', avatar: 'w48', avatarUrl: MEDIA('cat2'), followers: '2.2M', bio: 'he owes me money' },
  kai: { name: 'Kai', handle: 'calmwithkai', avatar: 'm41', followers: '440K', bio: 'soft reminders for hard days' },
  sana: { name: 'Sana', handle: 'studywithsana', avatar: 'w17', followers: '690K', bio: 'med school · notion · iced coffee' },
  nora: { name: 'Nora', handle: 'candlecorner.co', avatar: 'w55', followers: '88K', bio: 'I quit my job to pour wax' },
  nightdesk: { name: 'The Night Desk', handle: 'thenightdesk', avatar: 'm64', verified: true, followers: '1.3M', bio: 'notes on the internet, written after midnight' },
  clara: { name: 'Clara', handle: 'coldcaseclara', avatar: 'w79', followers: '1.5M', bio: 'part 4 is always coming' },
  jules: { name: 'Jules, RN', handle: 'nightshift.jules', avatar: 'w71', followers: '320K', bio: 'nurse. tired. informative.' },
  brad: { name: 'Brad | AI Money', handle: 'ai.with.brad', avatar: 'm29', followers: '210K', bio: 'I made $47k last month. comment START.' },
  tess: { name: 'Tess', handle: 'shopwithtess', avatar: 'w5', followers: '500K', bio: 'I buy it so you don’t have to' },
  asmr: { name: 'Glass & Honey', handle: 'glassnhoney', avatar: 'w85', followers: '1.9M', bio: 'satisfying things, every day' },

  // ── Instagram ──────────────────────────────────────────────────────────
  maya: { name: 'Maya Lin', handle: 'maya_lin', avatar: 'w26', verified: true, followers: '84.2K', bio: 'designing a life I don’t need a vacation from ✿' },
  claudia: { name: 'Claudia', handle: 'claudiasundays', avatar: 'w21', followers: '128K', bio: 'sunday reset • slow mornings • romanticize it' },
  ines: { name: 'Inès', handle: 'interiorsbyines', avatar: 'w65', followers: '310K', bio: 'Paris → Lisbon. my flat, my light.' },
  matt: { name: 'Matt Smallwood', handle: 'mattsmallwood', avatar: 'm86', followers: '112K', bio: 'marathon in April. mostly here for the pasta.' },
  rae: { name: 'Rae', handle: 'readwithrae', avatar: 'w36', followers: '74K', bio: '41 books behind schedule' },
  sofia: { name: 'Sofia', handle: 'sofia.eats', avatar: 'w32', followers: '96K', bio: 'what I eat in a day (unreasonably aesthetic)' },
  theo: { name: 'Theo', handle: 'theo.builds', avatar: 'm68', followers: '58K', bio: 'small spaces, big rent' },
  june: { name: 'June', handle: 'juneandthesea', avatar: 'w12', followers: '142K', bio: '35 countries. 4 outfits.' },
  amara: { name: 'Amara', handle: 'amara.glows', avatar: 'w90', followers: '205K', bio: 'skin first. everything else second.' },
  luke: { name: 'Luke', handle: 'luke.runs', avatar: 'm52', followers: '67K', bio: 'run club → coffee → repeat' },
  nina: { name: 'Nina', handle: 'nina.nests', avatar: 'w65', followers: '81K', bio: 'cozy corners & candlelight' },
  dato: { name: 'Dato', handle: 'dato.drinks', avatar: 'm9', followers: '44K', bio: 'matcha, negronis, and other personalities' },
  naomi: { name: 'Naomi', handle: 'naomi.unplugged', avatar: 'w48', followers: '230K', bio: 'productivity coach • boundaries • big feelings' },
  brand_aura: { name: 'Aura Skin', handle: 'aura.skin', avatar: 'w85', verified: true, followers: '1.2M', bio: 'Clinically proven calm.' },
  brand_fete: { name: 'Fête', handle: 'fete.dinner', avatar: 'm4', verified: true, followers: '480K', bio: 'Dinner, but make it effortless.' },
  brand_agency: { name: 'Agency', handle: 'agency.studio', avatar: 'm29', verified: true, followers: '92K', bio: 'The AI creative team.' },

  // ── Facebook ───────────────────────────────────────────────────────────
  linda: { name: 'Linda Whitmore', handle: 'linda.whitmore.52', avatar: 'w65', followers: '1.2K', bio: 'Proud mom & grandma ❤️' },
  gary: { name: 'Gary Peterson', handle: 'gary.peterson.71', avatar: 'm75', followers: '805', bio: 'Retired. Living the dream.' },
  brenda: { name: 'Brenda Sue', handle: 'brenda.sue.cooks', avatar: 'w79', followers: '14K', bio: 'Recipes, family, and a little gossip.' },
  dave: { name: 'Dave R.', handle: 'dave.r.1984', avatar: 'm57', followers: '640', bio: 'Just asking questions.' },
  patty: { name: 'Patty Ann', handle: 'pattyann.realtor', avatar: 'w71', followers: '3.4K', bio: 'Your local Realtor® 🏡' },
  rick: { name: 'Rick Sanders', handle: 'rick.sanders.news', avatar: 'm41', followers: '8.9K', bio: 'Local news. Weather. Sports.' },
  deb: { name: 'Deb from Oak Street', handle: 'deb.oakstreet', avatar: 'w55', followers: '920', bio: 'Neighborhood watch & lost cats.' },
  trevor: { name: 'Trevor Miller', handle: 'trevor.miller.94', avatar: 'm19', followers: '2.1K', bio: 'Dad. Grill guy. Realtor?' },
  karenw: { name: 'Karen Wallace', handle: 'karen.wallace.ny', avatar: 'w85', followers: '1.7K', bio: 'I will be contacting the manager.' },
  mike: { name: 'Mike Torres', handle: 'mike.torres.fit', avatar: 'm11', followers: '5.6K', bio: '10k steps a day. No days off.' },
  ashley: { name: 'Ashley Nicole', handle: 'ashley.nicole.xo', avatar: 'w44', followers: '4.2K', bio: 'Boy mom 💙 Engaged 💍' },
  robert: { name: 'Robert Hayes', handle: 'robert.hayes.65', avatar: 'm64', followers: '1.1K', bio: 'Vietnam-era something or other.' },
  sharon: { name: 'Sharon Lee', handle: 'sharon.lee.groups', avatar: 'w48', followers: '2.8K', bio: 'Admin of 6 local groups.' },
  jerry: { name: 'Jerry Olsen', handle: 'jerry.olsen.wood', avatar: 'm86', followers: '1.9K', bio: 'Woodworking & weather.' },
  tina: { name: 'Tina Marie', handle: 'tinamarie.deals', avatar: 'w21', followers: '6.3K', bio: 'Sharing the best deals!' },
  carl: { name: 'Carl Bentley', handle: 'carl.bentley.speaks', avatar: 'm45', followers: '2.4K', bio: 'They don’t want you to know.' },

  // ── Commenters & side characters ───────────────────────────────────────
  internet_auntie: { name: 'internet auntie', handle: 'internet.auntie', avatar: 'lego1' },
  notmebrave: { name: 'not me, brave', handle: 'notmebrave', avatar: 'lego2' },
  sleepdeprived: { name: 'sleep deprived', handle: 'sleepdeprived', avatar: 'lego3' },
  caffeine_iv: { name: 'caffeine IV', handle: 'caffeine.iv', avatar: 'lego4' },
  delulu_dani: { name: 'delulu dani', handle: 'delulu.dani', avatar: 'lego5' },
  accountant_by_day: { name: 'accountant by day', handle: 'accountant.by.day', avatar: 'm9' },
  lurker_2049: { name: 'lurker_2049', handle: 'lurker.2049', avatar: 'm15' },
  monday_hater: { name: 'monday hater', handle: 'monday.hater', avatar: 'w55' },
  redflagdetector: { name: 'red flag detector', handle: 'redflag.detector', avatar: 'w68' },
  ceo_overthinking: { name: 'CEO of overthinking', handle: 'ceo.overthinking', avatar: 'w32' },
  npc_042: { name: 'npc_042', handle: 'npc.042', avatar: 'lego1' },
  books_boba: { name: 'books & boba', handle: 'books.and.boba', avatar: 'w36' },
  matcha_maya: { name: 'matcha maya', handle: 'matcha.maya', avatar: 'w17' },
  finance_gremlin: { name: 'finance gremlin', handle: 'finance.gremlin', avatar: 'm22' },
  therapist_friend: { name: 'therapist friend', handle: 'therapist.friend', avatar: 'w90' },
  boomer_uncle: { name: 'boomer uncle', handle: 'boomer.uncle', avatar: 'm75' },
  catmom_84: { name: 'cat mom of 2', handle: 'catmom.84', avatar: 'w48' },
  dev_null: { name: 'dev_null', handle: 'dev.null', avatar: 'm45' },
  plant_parent: { name: 'plant parent (killing it)', handle: 'plant.parent', avatar: 'w44' },
  girl_dinner: { name: 'girl dinner enthusiast', handle: 'girl.dinner', avatar: 'w21' },
  gym_ghost: { name: 'gym ghost', handle: 'gym.ghost', avatar: 'm11' },
  ex_situ: { name: 'ex-situ', handle: 'ex.situ', avatar: 'm86' },
  soft_launch: { name: 'soft launch', handle: 'soft.launch', avatar: 'w12' },
  unemployed_but_cute: { name: 'unemployed but cute', handle: 'unemployed.but.cute', avatar: 'w26' },
  your_mom: { name: 'Mom', handle: 'mom', avatar: 'w85' },
};

export const commenterName = (key: string): string => {
  const p = PEOPLE[key];
  if (!p) return key.replace(/[._]/g, ' ');
  if (key === 'internet_auntie' || key.endsWith('_auntie')) return p.name;
  return p.name;
};

export function hydrateComment(seed: CommentSeed, index = 0): CommentFull {
  const p = PEOPLE[seed.by] || { name: seed.by, handle: seed.by, avatar: 'lego1' };
  return {
    ...seed,
    id: `${seed.by}-${index}-${seed.text.slice(0, 10)}`,
    name: p.name,
    handle: p.handle,
    avatarUrl: personAvatar(p),
  };
}

export const GENERIC_COMMENTS: Record<string, CommentSeed[]> = {
  dread: [
    { by: 'sleepdeprived', text: 'why did I open this app. genuinely asking', likes: 412, time: '38m' },
    { by: 'ceo_overthinking', text: 'me reading this at 2am like it’s going to help 😭', likes: 1290, time: '1h' },
    { by: 'npc_042', text: 'the way my chest literally got tight', likes: 88, time: '22m' },
  ],
  envy: [
    { by: 'unemployed_but_cute', text: 'must be nice', likes: 2310, time: '3h' },
    { by: 'girl_dinner', text: 'me watching this from my childhood bedroom', likes: 845, time: '1h' },
    { by: 'ex_situ', text: 'ok but what do you actually do for work', likes: 673, time: '2h' },
  ],
  relatable: [
    { by: 'internet_auntie', text: 'why is this so loud', likes: 5200, time: '4h' },
    { by: 'notmebrave', text: 'not me watching this at 3am and nodding', likes: 1800, time: '2h' },
    { by: 'monday_hater', text: 'I felt this in my bones', likes: 944, time: '5h' },
  ],
  cute: [
    { by: 'catmom_84', text: 'I would die for him', likes: 8800, time: '6h' },
    { by: 'soft_launch', text: 'the little face 😭😭', likes: 3100, time: '4h' },
    { by: 'plant_parent', text: 'protect this baby at all costs', likes: 1200, time: '3h' },
  ],
  food: [
    { by: 'girl_dinner', text: 'saving this and never making it', likes: 2300, time: '2h' },
    { by: 'matcha_maya', text: 'the way I ran to save this', likes: 1100, time: '1h' },
    { by: 'caffeine_iv', text: 'making this at 1am don’t test me', likes: 684, time: '44m' },
  ],
  outrage: [
    { by: 'redflagdetector', text: 'this is not normal and I need everyone to say it louder', likes: 12000, time: '5h' },
    { by: 'accountant_by_day', text: 'I’m sorry but HOW is this legal', likes: 4200, time: '3h' },
    { by: 'lurker_2049', text: 'reading the comments to feel less insane', likes: 1910, time: '1h' },
  ],
  fitness: [
    { by: 'gym_ghost', text: 'me liking this from my bed', likes: 3800, time: '2h' },
    { by: 'caffeine_iv', text: '5am?? I’m going to need a second personality', likes: 1400, time: '1h' },
    { by: 'monday_hater', text: 'starting Monday. definitely Monday.', likes: 809, time: '3h' },
  ],
  relationship: [
    { by: 'therapist_friend', text: 'the way I would simply pass away', likes: 2500, time: '4h' },
    { by: 'ceo_overthinking', text: 'checking my own messages after this brb', likes: 980, time: '2h' },
    { by: 'soft_launch', text: 'no because why is this actually so real', likes: 512, time: '1h' },
  ],
  news: [
    { by: 'boomer_uncle', text: 'Nobody is talking about this. Share before it gets removed.', likes: 3400, time: '2h' },
    { by: 'dave', text: 'I’ll believe it when I see the sources. The real ones.', likes: 1200, time: '1h' },
    { by: 'ceo_overthinking', text: 'genuinely cannot tell what’s real anymore', likes: 970, time: '46m' },
  ],
  default: [
    { by: 'lurker_2049', text: 'the algorithm really said “you’re not sleeping tonight”', likes: 690, time: '1h' },
    { by: 'delulu_dani', text: 'why is this my third time seeing this 😭', likes: 420, time: '32m' },
    { by: 'npc_042', text: 'scrolling past this so fast (I watched the whole thing twice)', likes: 311, time: '18m' },
  ],
};

export function commentsFor(item: { tags: string[]; comments: CommentSeed[]; valence?: Valence }): CommentSeed[] {
  const out: CommentSeed[] = [...item.comments];
  const seen = new Set(out.map((c) => c.by + c.text));
  const pools: string[] = [];
  if (item.tags.includes('news') || item.tags.includes('world') || item.tags.includes('outrage')) pools.push('news');
  if (item.tags.includes('cute')) pools.push('cute');
  if (item.tags.includes('food')) pools.push('food');
  if (item.tags.includes('fitness') || item.tags.includes('glowup')) pools.push('fitness');
  if (item.tags.includes('dating') || item.tags.includes('relationship')) pools.push('relationship');
  pools.push((item.valence?.envy || 0) >= 8 ? 'envy' : 'default');
  if ((item.valence?.dread || 0) >= 8) pools.push('dread');
  pools.push('relatable');
  for (const key of pools) {
    for (const c of GENERIC_COMMENTS[key] || []) {
      if (out.length >= 9) break;
      const k = c.by + c.text;
      if (!seen.has(k)) {
        out.push(c);
        seen.add(k);
      }
    }
  }
  return out;
}
