export interface FbGroup {
  name: string;
  image: string;
  members: string;
  joined: boolean;
  privacy: 'Public group' | 'Private group';
  about: string;
  admin: string;
  rules: string[];
  /** Group chatter that only shows on the group's own page. */
  pinned: { by: string; text: string };
}

const M = (f: string) => `assets/media/${f}.jpg`;

export const FB_GROUPS: FbGroup[] = [
  { name: 'Oak Street Neighborhood Watch', image: M('ai_fb-deb-helicopters'), members: '2.4K', joined: true, privacy: 'Private group', about: 'For residents of Oak St and nearby. Report suspicious activity to police FIRST, then here.', admin: 'karenw', rules: ['Be neighborly', 'No “is this fireworks or gunshots” polls after 10 PM', 'Owls are not suspicious'], pinned: { by: 'karenw', text: 'Reminder: this group is for SAFETY. If you want to discuss zucchini there is a separate group for that.' } },
  { name: 'Cedar Grove Lost Pets', image: M('ai_tt-rain-dog'), members: '4.8K', joined: true, privacy: 'Public group', about: 'Lost and found animals in Cedar Grove. Post a clear photo and the cross streets.', admin: 'patty', rules: ['Photo and cross streets, please', 'Mark your post FOUND', 'Do not feed the geese'], pinned: { by: 'patty', text: 'Shelter hours are 10 to 4 every day. They’ll scan a chip for free.' } },
  { name: 'Recipes That Never Fail', image: M('ai_igp-pancakes_1'), members: '148K', joined: true, privacy: 'Public group', about: 'Tested in real kitchens by real people. Share your best!', admin: 'brenda', rules: ['Credit your source', 'No comments about butter', 'Life stories are welcome'], pinned: { by: 'brenda', text: 'Yes you can halve it. Yes you can freeze it. No you cannot use margarine.' } },
  { name: 'Cedar Grove Neighbors', image: M('house'), members: '11.2K', joined: true, privacy: 'Public group', about: 'The original Cedar Grove community group. Since 2011.', admin: 'mike', rules: ['Keep it local', 'No politics', 'Yard sales on Thursdays only'], pinned: { by: 'mike', text: 'Thursday is yard sale day. Today is not Thursday.' } },
  { name: 'What’s Happening in Cedar Grove', image: M('city_dusk'), members: '9.6K', joined: false, privacy: 'Public group', about: 'Events, closures and news from around town.', admin: 'rick', rules: ['Events only', 'Include a date'], pinned: { by: 'rick', text: 'Holiday market is on through the 24th. Parking behind the library.' } },
  { name: 'Cedar Grove Weather Spotters', image: M('ai_fbr-dam-news'), members: '8.1K', joined: false, privacy: 'Public group', about: 'Rain gauges, radar and photos of clouds.', admin: 'jerry', rules: ['Location and time on every photo', 'No screenshots of other people’s radar'], pinned: { by: 'jerry', text: 'It is not a tornado. It is a cloud. I will let you know.' } },
  { name: 'Truth & Health Uncensored', image: M('ai_tt-marcus-ingredient'), members: '61K', joined: false, privacy: 'Private group', about: 'What they won’t tell you. For informational purposes only.', admin: 'carl', rules: ['No negativity', 'No doctors'], pinned: { by: 'carl', text: 'If your post was removed it was the platform, not us. Repost it.' } },
];
export const groupByName = (name: string) => FB_GROUPS.find((g) => g.name === name);
/** People on your friends list; everyone else shows an Add friend button. */
export const FB_FRIENDS = ['linda', 'ashley', 'brenda', 'trevor', 'gary'];
