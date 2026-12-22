/** Personal Facebook timelines: [days ago, text, image?, relative reach?]. Newest first. */
export interface FbTimeline {
  intro: string[];
  cover: string;
  friends: string;
  posts: Array<[number, string, string?, number?]>;
  /** Comments per post index: [person key, text]. */
  replies?: Record<number, Array<[string, string]>>;
}

export const FB_TIMELINES: Record<string, FbTimeline> = {
  linda: {
    intro: ['Lives in Cedar Grove', 'Retired teacher at Cedar Grove Elementary', 'Married to Harold Whitmore', 'From Dayton, Ohio'], cover: 's:lake', friends: '1.2K',
    posts: [
      [1, 'Does anybody know how to get the phone to stop reading my texts out loud in church', undefined, 2],
      [3, 'Harold’s tomatoes. He talks to them. I have stopped asking.', 's:salad@40,60,1.4'],
      [8, 'Happy birthday in heaven Mom. 91 today. I still go to call you when I burn the rice.', undefined, 3],
      [15, 'chicken thighs 2.99', undefined, 1],
      [15, 'Sorry everyone that was meant to be a note to myself', undefined, 2],
      [29, 'Lake trip with the whole crew!! Eleven of us in one bathroom ❤️', 's:mountain_lake@50,50,1.3', 2],
    ],
    replies: {
      0: [['mike', 'Settings > Accessibility > Spoken Content, Mrs. W. I’ll fix it Sunday'], ['pastorjim', 'It was a highlight of the service, Linda.'], ['brenda', 'WE ALL HEARD ABOUT YOUR HIP 😂']],
      2: [['patty', 'She was one of a kind ❤️'], ['deb', 'Hugs neighbor']],
      4: [['robert', 'That is a good price though'], ['bob', 'where'], ['brenda', 'where??']],
    },
  },
  gary: {
    intro: ['Retired after 42 years at Whitfield Tool & Die', 'Lives in Cedar Grove', 'Widowed'], cover: 's:forest', friends: '805',
    posts: [
      [2, 'I have been on hold with the cable company for 51 minutes. The song is actually not bad.', undefined, 2],
      [6, 'Eggs $4.89. I am going to buy a chicken.'],
      [13, 'I bought a chicken', undefined, 4],
      [20, 'Her name is Eileen. She will not hold still for a picture', undefined, 4],
      [41, 'Two years without my Joanie today. I made her pot roast. It wasn’t right but I ate it.', undefined, 5],
    ],
    replies: {
      1: [['dave', 'they WANT you to buy the chicken Gary'], ['linda', 'Hannah on Instagram has 28']],
      2: [['jerry', 'You did not'], ['trevor', 'I have a coop. $150 OBO'], ['karenw', 'Is this zoned?']],
      3: [['karenw', 'I looked it up. It is NOT zoned.'], ['hoa', 'Mr. Peterson, please see your inbox.'], ['bob', 'Leave Eileen alone']],
      4: [['linda', 'Come for supper Sunday. Not a question.'], ['robert', 'Thinking of you pal']],
    },
  },
  brenda: {
    intro: ['Digital creator', 'Admin of Recipes That Never Fail', 'Lives in Cedar Grove'], cover: 's:food_table', friends: '4.9K',
    posts: [
      [1, 'If you comment “too much butter” on my casserole I will simply pray for you', undefined, 3],
      [5, 'Church supper went through six pans. SIX. Somebody took the last scoop and left the spoon in it like I wouldn’t notice.', 'fbr-casserole@50,60,1.4', 2],
      [12, 'Not naming names but someone in this town is using MY pancake recipe and calling it her grandmother’s', undefined, 3],
      [26, 'Pie weather', 's:cooking@50,60,1.3'],
    ],
    replies: { 1: [['pastorjim', 'It was me. I have no regrets.'], ['linda', 'JIM']], 2: [['patty', '👀'], ['tina', 'Is it Crystal'], ['crystal', 'It was a FAMILY recipe Brenda']] },
  },
  dave: {
    intro: ['Self-employed', 'Lives in Cedar Grove', 'Studied at The School of Hard Knocks'], cover: 's:city_night', friends: '640',
    posts: [
      [1, 'Nobody finds it interesting that the streetlights on Elm all came back on at the SAME TIME?', undefined, 2],
      [7, 'Replaced my own water heater. $340 in parts. They quoted me $2,900. Do with that information what you will.', undefined, 2],
      [19, 'My daughter got into nursing school. I’m not crying it’s the chemtrails.', undefined, 6],
    ],
    replies: { 0: [['jerry', 'They’re on a timer Dave'], ['carl', 'That’s what they WANT you to think'], ['jerry', 'I installed the timer Carl']], 2: [['linda', 'Oh Dave!! So proud of her ❤️'], ['karenw', 'Congratulations. Genuinely.'], ['gary', 'Good kid. Good dad.']] },
  },
  patty: {
    intro: ['Realtor® at Cedar Grove Homes', '3 open houses this weekend', 'Lives in Cedar Grove'], cover: 's:house', friends: '3.4K',
    posts: [
      [2, 'Cozy, full of character, and ready for your vision! (It has no floor in the kitchen.) DM for a tour 🏡', 's:interior@50,60,1.3', 1],
      [9, 'Someone used the staged bathroom at my open house. There is no water connected. I have nothing else to say.', undefined, 6],
      [22, '12 years in real estate today! Still can’t park in front of the sign.', 's:house@40,50,1.4', 2],
    ],
    replies: { 1: [['bob', 'Wasn’t me'], ['patty', 'Nobody asked you Bob'], ['bob', 'Just saying']] },
  },
  deb: {
    intro: ['Block captain, Oak Street Neighborhood Watch', 'Three cats, two adopted, one just showed up'], cover: 's:rain', friends: '920',
    posts: [
      [1, 'Update: the suspicious van was a florist. I have apologized. The lilies are lovely.', undefined, 4],
      [6, 'Whoever is leaving zucchini on my porch please identify yourself. I am not mad. I need it to stop.', undefined, 3],
      [16, 'He came back 😭 Eleven days. He has gained weight. Who has been feeding him', 's:cat2', 4],
    ],
    replies: { 0: [['sharon', 'Marking this thread resolved.'], ['dave', 'or was it']], 1: [['robert', 'It has to go somewhere, Deb.'], ['deb', 'ROBERT']], 2: [['gary', 'He likes turkey'], ['deb', 'Gary Peterson.']] },
  },
  ashley: {
    intro: ['Engaged to Tyler B.', 'Boy mom 💙', 'Works at Lake Norman Family Dental'], cover: 's:beach', friends: '4.2K',
    posts: [
      [2, 'Wedding quote #1 came back at $41,000. For a BARN. Where the ANIMALS LIVE.', undefined, 4],
      [10, 'He ate a crayon but like… the washable kind. We’re fine. It’s a Tuesday.', undefined, 3],
      [24, 'Six years ago today I almost cancelled because he said he “wasn’t a waffles guy” 🙄💙', 'fbr-waffle-house@50,40,1.3', 3],
    ],
    replies: { 0: [['trevor', 'I have a barn'], ['tina', 'My cousin does weddings she’s only been sued once'], ['bob', 'I’ll smoke the brisket. No charge.']], 1: [['linda', 'You ate chalk in my classroom Ashley'], ['ashley', 'MRS WHITMORE 😭']] },
  },
  trevor: {
    intro: ['Realtor? at Self-employed', 'Father of two', 'Marketplace seller · 4.1 ★'], cover: 's:gym', friends: '2.1K',
    posts: [
      [1, 'To the gentleman who drove 40 minutes and offered me $80 and a ham: the ham was a nice touch but no.', undefined, 5],
      [8, 'Price drop on the kayak. It is still free. The leak is smaller.', undefined, 2],
      [18, 'Grill szn never ended 🔥', 's:burger@50,50,1.3'],
    ],
    replies: { 0: [['bob', 'Was it a good ham'], ['trevor', 'It was honestly a good ham']] },
  },
  karenw: {
    intro: ['Lives in Cedar Grove', 'Former regional manager', 'Secretary, HOA landscaping subcommittee'], cover: 's:forest@50,60,1.2', friends: '1.7K',
    posts: [
      [3, 'I spoke with the manager. It was a very productive conversation. We are having lunch on Thursday.', undefined, 3],
      [14, 'My hydrangeas won second place. SECOND. I have requested the scoring sheet.', undefined, 3],
      [33, 'My son called just to talk today. No reason. Stayed on for an hour.', undefined, 5],
    ],
    replies: { 1: [['denise', 'First place here 👋'], ['karenw', 'I am aware, Denise.']], 2: [['linda', 'Those are the good ones ❤️'], ['brenda', 'Save that one Karen']] },
  },
  mike: {
    intro: ['Works at Torres Heating & Air', 'Day 47', 'Coaches Little League'], cover: 's:workout', friends: '5.6K',
    posts: [
      [1, 'Day 46. Knees said no. Went anyway.', 's:gym2@50,40,1.3', 2],
      [2, 'Day 45. Ate a donut. I’m not going to lie to you people.', undefined, 4],
      [46, 'Day 1. Doctor used the word “pre.” I don’t want to be a pre anything.', undefined, 6],
    ],
    replies: { 1: [['bob', 'What kind'], ['mike', 'Maple bacon'], ['bob', 'Worth it']], 2: [['gary', 'Proud of you son'], ['linda', 'We need you around, Michael.']] },
  },
  jerry: {
    intro: ['Weather spotter #114', 'Lives on Cedar Lake', 'Shop is open Saturdays'], cover: 's:mountain_lake', friends: '1.9K',
    posts: [
      [2, 'Rain gauge says 2.4 inches. TV said 1.1. Trust the gauge.', undefined, 1],
      [11, 'Rocking chair for my granddaughter. Fourth try. First three are firewood.', 's:interior@30,70,1.6', 4],
      [27, 'Fog', 's:fog_forest', 2],
    ],
    replies: { 0: [['rick', 'We stand by our instruments, Jerry.'], ['jerry', 'Your instrument is on a roof next to an AC unit Rick']], 2: [['robert', 'Yep'], ['jerry', 'Yep']] },
  },
  bob: {
    intro: ['Smokes meat', 'Married 31 years', 'Lives in Cedar Grove'], cover: 's:burger', friends: '1.1K',
    posts: [
      [1, 'Wife says I love the smoker more than her. Told her the smoker lets me nap.', undefined, 4],
      [9, '16 hours.', 'fbr-bob-brisket@50,60,1.4', 4],
      [10, 'Starting a brisket', undefined, 2],
    ],
    replies: { 1: [['trevor', 'I would like to trade a kayak'], ['gary', 'Save me an end piece']] },
  },
  robert: {
    intro: ['Built his own dock (1987)', 'Grandfather of five', 'Lives on Cedar Lake'], cover: 's:lake', friends: '1.1K',
    posts: [
      [4, 'My granddaughter says I have to stop signing my comments. Robert', undefined, 6],
      [17, 'I have extra zucchini. Robert', undefined, 3],
      [30, 'Replaced board 14. Robert', 'fb-linda-lake-memory@50,80,1.6', 3],
    ],
    replies: { 0: [['gary', 'Don’t change a thing. Gary'], ['linda', 'Love you Robert. Linda'], ['jerry', 'Jerry']] },
  },
  sharon: {
    intro: ['Admin of 6 groups', 'Please read the rules before posting', 'Lives in Cedar Grove'], cover: 's:city_dusk', friends: '2.8K',
    posts: [
      [1, 'Comments on the leaf blower thread are closed. You know what you did.', undefined, 4],
      [12, 'Reminder that “DM’d you” is not a comment.', undefined, 2],
      [21, 'Taking a week off from moderating. Please be normal.', undefined, 4],
      [20, 'I was gone for nine hours.', undefined, 7],
    ],
    replies: { 1: [['tina', 'DM’d you'], ['sharon', 'Tina.']], 3: [['jerry', 'It got out of hand'], ['karenw', 'I kept a log.']] },
  },
  tina: {
    intro: ['Deals, coupons & more', 'Independent consultant (x4)'], cover: 's:groceries', friends: '6.3K',
    posts: [[2, 'Got 40 yogurts for $3.16. We don’t like yogurt.', undefined, 4], [15, 'ladies the 70% off is REAL I repeat REAL aisle 9 😱', undefined, 2], [31, 'Anybody need yogurt', undefined, 3]],
    replies: { 0: [['bob', 'I’ll take some'], ['cass', 'What brand']] },
  },
  carl: {
    intro: ['Independent researcher', 'Host of “Carl Asks” (paused)'], cover: 's:space', friends: '2.4K',
    posts: [[2, 'Look up. That’s all I’m going to say.', 's:space@50,50,1.4', 2], [8, 'Facebook keeps “restoring” my deleted posts. Or I’m pressing the wrong button. Either way.', undefined, 3], [25, 'My brother and I haven’t spoken since 2021. He called today. We talked about fishing.', undefined, 5]],
    replies: { 0: [['jerry', 'It’s Venus'], ['carl', 'Is it']], 2: [['pastorjim', 'Good. That’s good, Carl.'], ['dave', '👍']] },
  },
  denise: {
    intro: ['First place, Cedar Grove Garden Show', 'Waters responsibly'], cover: 's:forest', friends: '1.3K',
    posts: [[3, 'First place. Again. Not that anyone’s counting (Karen).', undefined, 3], [16, 'The gnome stays.', 'fb-hoa-gnome@50,50,1.3', 6]],
    replies: { 1: [['hoa', 'Ms. Alvarez, per Section 4.2(b)…'], ['bob', 'THE GNOME STAYS'], ['gary', 'The gnome stays.'], ['karenw', 'I never thought I’d say this but the gnome stays.']] },
  },
  pastorjim: {
    intro: ['Pastor at Cedar Grove Community Church', 'Sundays 9:30 · Coffee is bad, people are good'], cover: 's:golden', friends: '3.1K',
    posts: [[2, 'Sermon is done. It is Friday. Miracles happen.', undefined, 3], [9, 'To whoever fixed the church boiler and left without saying: we know it was you, Dave. Thank you.', undefined, 6], [23, 'Food pantry is low on cereal and peanut butter. No questions asked, giving or taking.', undefined, 3]],
    replies: { 1: [['dave', 'No comment'], ['linda', '❤️❤️'], ['mike', 'It was me on the ladder but sure']] },
  },
  crystal: {
    intro: ['Diamond Leader 💎', 'Mom boss', 'Ask me about my why'], cover: 's:skin', friends: '4.4K',
    posts: [[1, 'Hey hun!! Not selling anything I just miss you 💕', undefined, 1], [11, 'Went to urgent care (the oils were a SUPPLEMENT to the antibiotics)', undefined, 4]],
    replies: { 0: [['ashley', 'Is this about the oils'], ['crystal', 'It could be!! 💕']] },
  },
  rick: {
    intro: ['Reporter & editor at Cedar Grove Daily', 'Tips: DM anytime'], cover: 's:city_dusk', friends: '8.9K',
    posts: [[1, 'Traffic light at Main & 3rd is fixed. It was unplugged.', undefined, 4], [6, 'CORRECTION: The mayor did not “eat” the ribbon. He cut it. Autocorrect. We regret the error.', undefined, 7], [18, 'High school football: Cedar Grove 14, Millbrook 13. Parking lot: Millbrook 1, Cedar Grove 0.', undefined, 3]],
    replies: { 0: [['dave', 'Unplugged by WHO'], ['jerry', 'Me. I needed the outlet. I said sorry.']] },
  },
};
