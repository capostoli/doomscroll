/**
 * Deep profile history for the 25 most-followed threads of the night.
 *
 * One line per post, newest first:
 *   image(+image…) | days ago | relative reach | flags | location | caption | on-video hook
 *
 * image:  library name, `s:` prefix for the stock library, optional `@x,y,zoom[,look]` reframing
 *         (look: w warm · c cool · b black & white · f faded), or `t:style:text` for a text tile.
 * flags:  v = video, p = pinned
 */
export interface ArchiveProfile {
  posts: string;
  /** Regulars and running jokes that show up under this creator's posts. */
  fans: string[];
  /** Other creators who actually turn up in the comments: [creator key, text]. */
  friends: Array<[string, string]>;
  /** Story highlights: title | image+image+image | captions separated by ~ */
  highlights: string[];
}

export const ARCHIVE: Record<string, ArchiveProfile> = {
  camille: {
    posts: `
igp-camille-gstaad_2@30,70,1.5 | 9 | 1.1 | p | Gstaad, Switzerland | Some houses remember you.
igr-camille-paris@60,60,1.4 | 16 | .8 | | Paris 6e | Same table. Same order. Eleven years.
s:paris@50,30,1.3,f | 23 | .9 | | Paris, France | Home is a verb.
igp-camille-gstaad_5@40,60,1.6,w | 31 | .7 | | | Dinner for six. We were four by dessert.
tt-private-jet@70,65,1.5 | 44 | 1.4 | v | En route | I don’t pack light. I pack right. | what’s in my carry-on (nothing with a logo)
s:fashion@50,30,1.2 | 58 | 1.2 | | Paris Fashion Week | Vintage. Please stop asking.
s:santorini@40,50,1.4 | 97 | .9 | | Santorini, Greece | The last week of September is the only week.
s:italy@50,40,1.3,w | 121 | 1 | p | Liguria, Italy | We don’t say the name of the village.
t:cream:Quiet is the last luxury. | 150 | .6 | | | a note to self
s:lake@60,60,1.5 | 178 | .8 | | Lago di Braies | Rowed badly. Laughed quietly.
igp-camille-gstaad_2@72,40,1.7,c | 362 | .6 | | Verbier, Switzerland | The chalet, again. Some traditions you don’t explain.
s:fashion2@50,50,1.3,f | 401 | .5 | | | Seven pieces. One winter.
s:cafe@60,40,1.4 | 640 | .2 | | Lyon, France | first day at the new job!! wish me luck 🥐`,
    fans: ['the way she never says what she does for work', 'wait wasn’t this fireplace in the Verbier post last year', 'I aspire to be this unbothered', 'who is taking these photos camille. who', 'no logo, no price, no link. iconic', 'I need the coat id and I need it to be under $80'],
    friends: [['livia', 'See you Thursday, darling 🤍'], ['ines', 'that light 😮‍💨'], ['sienna', 'I have so many questions'], ['amara', 'skin is SKINNING']],
    highlights: ['Gstaad | igp-camille-gstaad_1+igp-camille-gstaad_3+igp-camille-gstaad_4 | arrival~coffee, always outside~the walk back', 'Paris | igr-camille-paris+s:paris | my corner~7:14 PM', 'Wardrobe | s:fashion2+s:clothes | winter, edited~vintage only', 'Q&A | t:dark:“What do you do for work?”+t:dark:A little of everything. | ask me something~next question'],
  },
  sienna: {
    posts: `
igp-sienna-pipeline_1@50,60,1.4 | 2 | 1.3 | vp | New York, NY | the couch. the tissues. the beige. they all have the same couch. | why does every apology have the SAME couch
t:notes:I want to start by saying I’m sorry to anyone who was hurt by the way my actions were perceived. | 5 | 1.6 | v | | grading this one: 3/10. “perceived” is doing a lot of work | grading apology statements pt. 41
igp-sienna-pipeline_3@60,40,1.5 | 8 | .9 | v | | ring light reflection in the eyes at 0:14. she set up LIGHTING for this | she set up a ring light to cry
igp-sienna-pipeline_2@50,30,1.4 | 12 | 1.5 | vp | | a rented jet photo costs $49 an hour. I called and asked. | I called the fake jet studio
tt-sienna-apology@40,60,1.5,c | 17 | .8 | v | | week 2: the soft relaunch. week 3: the “healing” trip. week 4: the skincare line. | the 4-week comeback calendar
igp-sienna-pipeline_5@50,50,1.3 | 24 | .8 | v | | “I needed time offline” (posted 9 times from the pool) | offline (9 stories)
igp-sienna-pipeline_6@50,50,1.4 | 33 | .9 | | | PR packages I got after saying I don’t do PR
t:tweet:nobody:\\nabsolutely nobody:\\ninfluencers: “so a lot of you have been asking” | 40 | 1 | | | who. who was asking
igr-sienna-receipt@40,60,1.4 | 52 | 1.1 | v | | $214. four items. one of them was a lemon | I bought the influencer grocery list
s:city_night@50,50,1.3 | 75 | .5 | v | Lower East Side | walking home and explaining the whole feud to my mom | explaining it to my mom
t:dark:2 MILLION OF YOU ARE THIS NOSY | 110 | 1.2 | | | thank you. truly. get help
s:workspace@50,50,1.4 | 420 | .3 | v | | hi so I’ve never done this before | my first video. be nice`,
    fans: ['she did NOT miss', 'the forensic accounting in this one', 'sienna you should be running the FBI', 'I came straight here when I saw the notes app', 'pt. 42 is going to be crazy', 'my roman empire is the couch theory'],
    friends: [['clara', 'we should do a crossover episode. respectfully.'], ['nightdesk', 'Cited you in tonight’s essay.'], ['yasmin', 'the group chat is on FIRE'], ['chloe', 'I have been waiting for this all day']],
    highlights: ['Couch theory | igp-sienna-pipeline_1+tt-sienna-apology | exhibit A~exhibit B. same tray', 'Receipts | igr-sienna-receipt+igp-sienna-pipeline_6 | $214~I did not pay for these', 'Jet studio | igp-sienna-pipeline_2 | $49/hour. two hour minimum'],
  },
  maya: {
    posts: `
igp-maya-rooftop_3@50,50,1.3 | 4 | 1.2 | p | Brooklyn, NY | still looking at my own hand in elevators
s:city_dusk@40,40,1.4,w | 11 | .9 | | | golden hour did all the work
s:latte@60,60,1.4 | 14 | .6 | | Greenpoint | client call but make it a cortado
igp-maya-rooftop_1@70,40,1.6 | 21 | .7 | v | Brooklyn, NY | the rooftop playlist is in my bio, it’s all songs I’ve cried to | rooftop playlist, ranked by damage
s:interior@50,60,1.3 | 36 | .8 | | | we got the keys. we do not have a table.
s:workspace@40,60,1.4,f | 48 | .5 | | | freelance is just asking “just circling back!” in different fonts
s:planewing@50,50,1.2 | 63 | .7 | | JFK → LIS | window seat people understand each other
igp-ines-lisbon_4@50,40,1.5 | 66 | 1 | | Lisbon, Portugal | staying with @interiorsbyines and touching all her walls
s:journal@50,50,1.3 | 88 | .4 | | | designing a life I don’t need a vacation from (currently on vacation)
s:coffee@50,50,1.3,w | 130 | .6 | | | the girls, the gossip, the $7 foam
s:rain@50,50,1.2 | 190 | .5 | | | he forgot an umbrella on our first date. I pretended I did too.
s:apartment@50,50,1.3,f | 700 | .3 | | Bushwick | $1,150/month and the shower is in the kitchen. we made it`,
    fans: ['maya drop the ring details PLEASE', 'the umbrella post healed something in me', 'who is he does he have a brother', 'I’ve been here since the shower in the kitchen era', 'the way I gasped at the second slide', 'this account is my cable tv'],
    friends: [['sofia', 'MAID OF HONOR REPORTING FOR DUTY'], ['ines', 'the walls miss you'], ['claudia', 'crying in a café, very on brand'], ['luke', 'he told me in APRIL. do you know how hard that was']],
    highlights: ['He asked | igp-maya-rooftop_1+igp-maya-rooftop_2+igp-maya-rooftop_3 | he was so nervous~I kept saying “stop”~ok. ok.', 'New flat | s:interior+s:apartment | table pending~where we started', 'Lisbon | igp-ines-lisbon_4+igp-ines-lisbon_1 | morning 1~her living room. illegal.', 'Playlist | s:city_dusk | songs I’ve cried to, vol. 3'],
  },
  claudia: {
    posts: `
igp-claudia-slow_2@50,50,1.3 | 3 | .9 | | | Sunday, but on a Tuesday. Nobody can stop you.
igp-claudia-lifeupdate_4@40,60,1.5 | 10 | 1 | | Ericeira | the juice was €2 and I’ve thought about it every day since
igr-sunday-reset@60,60,1.4,w | 15 | 1.2 | vp | | change the sheets first. everything else is a bonus. | the only 3 steps that matter
igp-claudia-lifeupdate_1@60,40,1.4 | 22 | .8 | | Ericeira | I walk down this street to buy one (1) onion
igp-claudia-lifeupdate_6@50,60,1.4 | 34 | .6 | | | the camera is film. the anxiety is digital.
s:journal@40,40,1.5 | 45 | .5 | v | | five things. that’s the whole list. five. | my list has 5 things on it
igp-claudia-lifeupdate_5@50,50,1.2 | 60 | 1.4 | p | | I quit. I’ll tell you everything on Sunday.
s:latte@40,40,1.5,f | 74 | .5 | | London | last desk coffee at the old job
s:livingroom@50,50,1.3 | 92 | .6 | | | moved the chair 40cm. new person.
t:cream:you are allowed to have a small life. | 120 | 1.6 | | | send this to someone who needs it
s:rain@40,60,1.3 | 160 | .5 | v | London | listening to rain is free therapy, unlike therapy | 60 seconds of rain. go.
s:office@50,50,1.3,c | 510 | .2 | | London | promoted 🎉 senior associate`,
    fans: ['sunday scaries: cured (temporarily)', 'I moved my chair too. nothing happened', 'claudia I need you to narrate my commute', 'the onion walk lives in my head', 'day 9 of asking for the mug', 'how do you afford the small life though genuinely'],
    friends: [['maya', 'the onion walk is my personality now'], ['nina', 'chair lore 😭'], ['rae', 'which book is on the tray'], ['ines', 'come back and steal my light again']],
    highlights: ['Reset | igr-sunday-reset+igp-claudia-slow_2 | sheets first~then breakfast', 'Ericeira | igp-claudia-lifeupdate_1+igp-claudia-lifeupdate_2+igp-claudia-lifeupdate_3 | onion route~6:58 PM~the room', 'Why I left | t:cream:I cried in the lift 3 days in a row.+t:cream:So I counted the money and I left. | part 1~part 2'],
  },
  hannah: {
    posts: `
tt-tradwife-bread@50,60,1.4 | 2 | 1.4 | vp | Bozeman, MT | Day 1,411 of the same starter. She’s older than my youngest. | 5 AM. nobody else is up yet
tt-homestead-day@40,70,1.6 | 6 | 1.1 | v | | 28 chickens. 27 names. We don’t talk about the other one. | meet the chickens
igp-hannah-home_2@50,50,1.4 | 11 | .9 | | | Forty-one jars. My grandmother did two hundred and never posted about it.
igp-hannah-home_4@60,60,1.4,w | 18 | .8 | | | The power was out for nine hours. The kids asked if we could do it again.
s:golden@50,40,1.2 | 27 | 1.3 | | | Everyone, this is Pickle. He has eaten one (1) shoe.
igr-hannah-home@60,70,1.5 | 33 | 1 | v | | You don’t need a farm. You need to stay home on a Saturday. | romanticize your own kitchen
igp-hannah-home_3@50,40,1.3 | 47 | .7 | | | Front door season.
s:forest@50,50,1.3 | 70 | .8 | | Gallatin County | The commute.
t:cream:He works. I work. Mine just smells like bread. | 90 | 2.1 | p | | Comments are open. Be kind.
s:groceries@50,50,1.3 | 115 | .6 | v | | what we still buy (it’s a longer list than you think) | honest grocery haul
s:city_dusk@50,40,1.3,f | 1300 | .4 | | Chicago, IL | Last night in the apartment. 14th floor. Scared to death.`,
    fans: ['what happened to the 28th chicken HANNAH', 'who is watching the 3 kids while you film', 'I made the bread. it was a brick. I love it anyway', 'justice for chicken 28', 'my grandma would like you', 'the kitchen is bigger than my apartment and my hopes'],
    friends: [['kenji', 'starter update when'], ['cass', 'the JARS 😍 what bins are those'], ['tara', '5AM CLUB'], ['zoe', 'pickle and ziggy playdate?!']],
    highlights: ['Starter | tt-tradwife-bread+igr-hannah-home | feed her daily~day 1,411', 'Chickens | tt-homestead-day | 27 names', 'We moved | s:city_dusk+igp-hannah-home_3 | 14th floor~first morning', 'FAQ | t:cream:“Is your husband rich?”+t:cream:He fixes tractors. | ok let’s do it~no'],
  },
  kenji: {
    posts: `
tt-kenji-burger@50,45,1.5 | 1 | 1.5 | vp | | 1:12 AM. no notes. | …
tt-kenji-pancakes@50,50,1.4 | 5 | 1.1 | v | | breakfast is a time zone | …
igp-kenji-midnight_2@50,50,1.4,w | 9 | 1 | v | | the cheese pull took four tries. I ate all four. | take 4 of 4
s:pizza@50,50,1.3 | 14 | .8 | v | | cold. from the box. standing up. chef’s way. | plating: none
igp-hannah-kenji-collab_2@50,40,1.4 | 20 | 1.2 | | Bozeman, MT | drove 16 hours for this bread. worth 11 of them.
s:food_table@50,60,1.4 | 28 | .7 | v | | leftover steak. every salad needs a villain | …
igp-ari-dumplings_1@50,50,1.3 | 37 | 1.1 | v | Chinatown, NYC | @ari.after.hours said “trust me.” I trust her now. | 4 AM. cash only.
s:cooking@30,40,1.4 | 52 | .6 | | | day job
s:burger@50,50,1.3 | 66 | .9 | v | | someone asked for the “healthy version.” here’s a photo of the regular one | …
t:dark:1 am is a valid dinner time | 80 | 1.3 | p | | sticker drop, link in bio
s:pancakes@50,50,1.4 | 101 | .7 | v | | my dad’s recipe. he measured in “enough” | dad’s pancakes
s:japan@50,50,1.3 | 200 | .8 | | Kyoto, Japan | visited him. he said I’m using too much butter. he had thirds.`,
    fans: ['no talking challenge: failed (I said “oh my god” out loud)', 'he said …', 'it’s 1:40 and I am putting on SHOES', 'the captions get shorter as he gets more powerful', 'kenji blink twice if you’ve slept', 'how does this have a plot'],
    friends: [['hannah', 'Bread’s in the mail.'], ['ari', 'told you.'], ['marco', 'the sear. ok. OK.'], ['sofia', 'I’m on my way']],
    highlights: ['1 AM | tt-kenji-burger+tt-kenji-pancakes+igp-kenji-midnight_1 | tonight~last night~the night before', 'Dad | s:japan+s:pancakes | he had thirds~“enough”', 'Dumplings | igp-ari-dumplings_1+igp-ari-dumplings_2 | cash only~worth it'],
  },
  ari: {
    posts: `
igr-ari-nightlife@50,60,1.3 | 1 | 1.2 | vp | Brooklyn, NY | last track 4:51. sun 7:16. dumplings in between. | POV: my 9 to 5 (PM to AM)
igp-ari-dumplings_2@50,40,1.3 | 3 | .9 | | Chinatown, NYC | he knows my order. he doesn’t know my name. perfect relationship.
s:city_night@50,60,1.3,c | 8 | .8 | v | Manhattan | walking home against the joggers | the walk of no shame
tt-owen-agents@60,60,1.5 | 13 | .5 | | | home studio. neighbors are being “super understanding”
s:rain@50,40,1.3 | 19 | .6 | v | | made this one between 5 and 6 am. it doesn’t have a name yet | unreleased / no name
s:macbook@50,50,1.3 | 29 | .5 | | | 214 unfinished tracks. this is the year.
igp-maya-rooftop_3@50,20,1.7 | 41 | .7 | v | Williamsburg | rooftop set. someone proposed during the breakdown. you’re welcome | someone got ENGAGED mid-set
s:pizza@50,40,1.5,w | 55 | .5 | | | touring rider: this
t:dark:SOLD OUT\\nBushwick, both nights | 72 | 1 | p | | what is happening
s:planewing@50,40,1.3,c | 95 | .4 | | JFK → BER | sleeping is a skill and I don’t have it
s:coffee@50,60,1.4,b | 260 | .2 | | | barista by day. (it was a good job. hi Marcos)`,
    fans: ['the unnamed track at 0:21 please I’m begging', 'saw you at the bushwick show, my ears are still ringing 🖤', 'neighbors being “super understanding” 💀', 'name it “rent is due”', 'she’s going to blow up and we were HERE', 'girl eat a vegetable'],
    friends: [['kenji', 'dumplings: confirmed'], ['priya', 'hi it’s your downstairs neighbor. love the new track. it’s 4am.'], ['maya', 'THAT WAS US'], ['dato', 'round two next week?']],
    highlights: ['Sets | igr-ari-nightlife+s:city_night | bushwick n1~after', '4 AM food | igp-ari-dumplings_1+igp-ari-dumplings_2 | #1~also #1', 'Unreleased | s:macbook+s:rain | 214 of these~no name yet'],
  },
  priya: {
    posts: `
igr-priya-spend@50,60,1.4 | 2 | 1.2 | vp | New York, NY | week 31. the $9 iced coffee is a line item and I will not be taking questions | what I spend in a week, 26, nyc, $78k
igp-priya-spend_2@50,40,1.5 | 7 | .8 | | | expensed the coffee. did not expense the breakdown.
t:notes:rent 2,950\\ngroceries 94\\n“treats” 212\\ntherapy 40 (copay)\\ngirl math: free | 12 | 1.4 | | | the honest one
igp-priya-spend_4@50,50,1.4 | 18 | .7 | v | | returns count as income | returning things for profit
s:office@50,50,1.3,f | 25 | .5 | | Midtown | the desk where I pretend to be a different person
t:tweet:my upstairs neighbor is a DJ and I need everyone to understand what that means for my sleep | 32 | 1.9 | p | | update: she’s actually really nice which makes it worse
igp-priya-spend_3@50,50,1.4 | 39 | .7 | v | | $16 salad vs me making it for $4 and being sad | the $16 salad, but sad
s:groceries@40,50,1.4 | 53 | .6 | v | | meal prepped 5 lunches. ate 4 on Monday | I meal prepped
igr-if-he-wanted@50,50,1.4 | 68 | .8 | | | he venmo requested me $4. for the fries. block and delete.
s:money@50,50,1.3 | 86 | .6 | | | tax season outfit check
s:livingroom@50,50,1.4 | 180 | .5 | | East Village | my first NYC lease!!! (one bedroom. the roommate is a cat) (I’m not crying)`,
    fans: ['the “treats” line item is SO real', 'update on the DJ neighbor please', '$2,950 and the cat is the one on the lease I need to lie down', 'I made a spreadsheet because of you. I hate it.', 'he requested FOUR DOLLARS??', 'week 31 and still no savings account 🫶'],
    friends: [['ari', 'I got a rug!! for you!!'], ['dre', 'the rent is too high. that’s the whole comment.'], ['nia', 'the $4 fries man is in my DMs now'], ['sophie', 'the honest one >>>']],
    highlights: ['Weekly spend | igr-priya-spend+igp-priya-spend_2 | week 31~line item', 'The DJ | t:dark:4:12 AM. bass.+t:dark:she baked me banana bread. I can’t even be mad. | day 1~day 60', 'The apartment | s:livingroom+igp-priya-spend_1 | home~all of it. that’s all of it'],
  },
  luke: {
    posts: `
igr-run-club@40,50,1.4 | 2 | 1.2 | vp | Melbourne | 41 people at 6 AM on a Tuesday. what is wrong with us | 6 AM. 41 people. why
igp-luke-discipline_1@50,30,1.4 | 6 | .8 | | | fries at 7:40 AM. recovery is a mindset
igp-runclub-reel_1@50,60,1.4 | 13 | .9 | v | | the conversational pace is a lie and we all know it | “conversational pace”
s:coffee@50,40,1.4 | 17 | .7 | | | the run is for the coffee. the coffee is for the talking.
s:gym2@50,50,1.3 | 26 | .5 | v | | strength day (I did 3 exercises and stretched dramatically) | runners in a weights room
t:tweet:first rule of run club: you will tell everyone about run club | 34 | 1.1 | | | rule two is electrolytes
s:mountain_lake@50,60,1.3 | 49 | .8 | | | 21km. cried at 18. fine by 19.
s:beach@50,60,1.2 | 71 | .7 | | St Kilda | rest day (walked 24,000 steps)
s:puppy@50,30,1.4 | 90 | 1.3 | p | | honorary pacer. 3:58/km. no training.
s:rain@50,50,1.3,b | 140 | .5 | | | nobody showed up today. ran anyway. told nobody (until now)
igr-burned-out@50,40,1.3 | 720 | .4 | | | I couldn’t get up the stairs without stopping. posting this so I remember.`,
    fans: ['I came for coffee and accidentally ran 8k', 'the 720 day post 🥹 look at you now', 'is run club just tinder with electrolytes', 'I’ll be there tomorrow (I will not)', 'the dog is faster than all of us', 'proud of you mate'],
    friends: [['matt', 'pasta after. non negotiable.'], ['maya', 'you knew for EIGHT MONTHS'], ['dylan', 'come lift you coward'], ['tara', '6? we start at 5 😌']],
    highlights: ['Run club | igr-run-club+igp-runclub-reel_1 | tuesday~thursday', 'Post-run | s:coffee+igp-luke-discipline_1 | the point~also the point', 'Start here | igr-burned-out+s:mountain_lake | two years ago~last month'],
  },
  sofia: {
    posts: `
igr-what-i-eat@50,55,1.4 | 1 | 1.1 | vp | Miami, FL | what I eat in a day (the version where I tell you about the 11 PM cereal) | the REAL version
tt-pancakes@50,50,1.4 | 4 | 1.3 | v | | stack height is a personality test | 6 high. fight me
igp-sofia-cat_1@50,30,1.4 | 7 | 1.4 | | | he doesn’t eat the pancakes. he just needs to supervise.
igr-cafe-ranking@50,55,1.4 | 12 | .9 | v | | ranked every croissant within 10 blocks. lost friends. | croissant ranking, final
s:salad@50,50,1.3 | 19 | .6 | | | me when someone’s watching
s:pizza@50,50,1.4 | 19 | 1.1 | | | me when they leave
igp-pancakes_1@50,40,1.5 | 27 | .8 | | | ok but the butter placement
s:bowl@50,50,1.3 | 40 | .5 | | | “I had a big lunch”
s:latte@50,60,1.5,w | 58 | .6 | | Wynwood | third coffee. can hear colors.
t:cream:I had an eating disorder for six years. This page is how I learned to like dinner. | 84 | 2.6 | p | | thank you for being here. that’s all. pancakes tomorrow.
s:food_table@50,50,1.3 | 112 | .7 | | | mom’s table. nobody leaves without a container.`,
    fans: ['the 11 PM cereal representation we needed', 'the cat’s face says “under-buttered”', 'your pinned post got me through a hard week. thank you', 'croissant #4 was ROBBED', 'I’m going to need the container policy at my house', 'eating this with my eyes at 1am'],
    friends: [['maya', 'bring a container to the wedding'], ['kenji', 'butter placement: correct'], ['hannah', 'Six high is the right answer.'], ['kai', 'So proud of you. 🤍']],
    highlights: ['Pancakes | tt-pancakes+igp-pancakes_1 | 6 high~the butter', 'The boss | igp-sofia-cat_1+s:cat | on shift~on break', 'Ranking | igr-cafe-ranking+s:latte | #1~#4 (sorry)'],
  },
  ines: {
    posts: `
igr-lisbon-apartment@50,50,1.3 | 3 | 1.2 | vp | Lisbon, Portugal | 47 seconds of light. that’s why I signed the lease. | the light lasts 47 seconds
igp-ines-lisbon_2@70,70,1.5 | 8 | 1.3 | | | Yes. That is the dishwasher. Yes. He is new.
igp-ines-lisbon_1@40,50,1.4 | 15 | .8 | | | moved the sofa again. it’s fine. we’re fine.
igp-ines-lisbon_3@50,60,1.4 | 24 | .8 | | | curtains: €12 a metre, hemmed badly, by me
s:apartment@50,60,1.3 | 38 | .7 | v | | before. I know. I KNOW. | the before (don’t scream)
s:interior@50,50,1.4,w | 50 | .6 | | Paris | the old flat. I left the good lamp there. I think about it.
igp-ines-lisbon_4@40,50,1.4 | 62 | 1 | p | Alfama | Dona Teresa next door waters these when I travel. She has opinions about how often I travel.
s:santorini@50,50,1.4,f | 100 | .5 | | | research (sunburn)
t:cream:Beige is not a personality.\\nBut it is a start. | 133 | .9 | | | I said what I said
s:livingroom@40,60,1.4 | 170 | .6 | v | | styling a rental where you can’t drill anything | no drill. no problem. (one problem)`,
    fans: ['WE NEED MORE DONA TERESA', 'the dishwasher has better lighting than me', 'the abandoned lamp… I feel that', 'how is it always 5pm in this apartment', 'I moved my sofa. it’s blocking the door now', 'the before made me scream'],
    friends: [['maya', 'I miss touching the walls'], ['claudia', 'the 47 seconds >>>'], ['nina', 'go back for the lamp'], ['camille', 'Beautiful, as ever.']],
    highlights: ['Before | s:apartment+igp-ines-lisbon_1 | I cried~I cried (good)', 'Dona Teresa | igp-ines-lisbon_4 | she says I’m too thin', 'Sources | igp-ines-lisbon_3+igp-ines-lisbon_2 | curtains €12/m~he’s not for sale'],
  },
  livia: {
    posts: `
tt-private-jet@50,50,1.3 | 2 | 1.5 | vp | Somewhere over France | they asked if I wanted the window. darling, I wanted the quiet. | things that just make sense when you fly private
s:fashion@50,40,1.4 | 6 | 1 | | Milan | three trunks. one mood.
s:house@50,50,1.3 | 11 | 1.1 | v | Miami, FL | “just” the guest house | tour the guest house with me
s:beach@50,50,1.2 | 20 | .8 | | Private island | no signal. (posted with signal)
s:clothes@50,50,1.3 | 29 | .7 | v | | a uniform is not boring. it’s expensive | the $11,000 basics
igp-sponsored-fete_1@50,50,1.4 | 41 | .6 | | | hosted. (I pointed at things.)
s:santorini@60,40,1.4 | 63 | .9 | | Santorini | we came for a night
t:dark:Money talks.\\nWealth unfollows. | 80 | 1.2 | | | saved this for a reason
igp-camille-gstaad_3@50,50,1.4 | 103 | 1 | | Gstaad | with @camille.curated, who has never once been late
s:bedroom@50,50,1.3 | 145 | .6 | | | hotel standard. at home. obviously.`,
    fans: ['“they asked if I wanted the window” I’m on the bus', 'what is the job. WHAT IS THE JOB', 'I have $11 and basics', 'the guest house has a guest house', 'I pointed at things 💀 icon', 'manifesting (I make $41k)'],
    friends: [['camille', 'Never once.'], ['tess', 'dupe coming tomorrow 🫡'], ['amara', 'mother.'], ['sienna', 'which studio is this jet from 👀']],
    highlights: ['Aboard | tt-private-jet+s:planewing | seat 1A (there’s only 1)~above it', 'Wardrobe | s:clothes+s:fashion2 | uniform~uniform (cream)', 'Stays | s:beach+s:house | no signal~guest house'],
  },
  claire: {
    posts: `
tt-cortisol-face@50,60,1.4 | 1 | 1.5 | vp | Austin, TX | If your face is puffy in the morning, it’s not sleep. It’s STORAGE. | your face is storing stress
igp-claire-cortisol_2@50,50,1.4 | 5 | .8 | | | my evening mocktail. it has 9 ingredients and none of them are joy (kidding!) (sort of)
tt-cortisol-signs@50,60,1.5 | 9 | 1.2 | v | | number 4 is “you wake up tired.” I know. I KNOW. | 7 signs (you have 6)
t:cream:Tired is not a personality.\\nIt’s a symptom. | 14 | 1 | | | save + share with a tired woman
igp-claire-cortisol_3@50,40,1.5 | 22 | .7 | | | journaled for 4 minutes. healed a generation.
s:skin@50,50,1.3 | 30 | .5 | v | | #partner. I only share what I’d give my sister | the serum I’d give my sister (code CLAIRE15)
igp-claire-cortisol_4@50,50,1.4 | 44 | .8 | | | in bed by 9:15 (posted at 1:08 AM because I scheduled it!!)
s:salad@50,50,1.4 | 60 | .6 | v | | no coffee before protein. no protein before water. no water before sunlight. | the morning order that changed me
t:dark:DOORS CLOSE AT MIDNIGHT | 61 | .5 | | | the $197 reset. last time at this price*
s:journal@50,50,1.4 | 240 | .3 | | | officially certified!!! 6 weekend modules later 🎓
s:office@40,50,1.4,f | 600 | .1 | | | goodbye HR!! hello healing`,
    fans: ['doors have been closing at midnight since march', 'my face is just my face claire', 'bought the reset. still tired. now poorer', 'I have 7 of the 6 signs', '“scheduled it” queen it says posted from iPhone', 'this actually helped me take a nap so thank you'],
    friends: [['brooke', 'my CGM agrees 👀'], ['jules', 'nurse here. please see a doctor if you’re actually exhausted.'], ['marcus', 'Great points here. Many people miss #4.'], ['dani', 'claire go to bed']],
    highlights: ['Reset | igp-claire-cortisol_1+igp-claire-cortisol_3 | day 1~day 14', 'Results | t:cream:“I cried at the module 2 video.”+t:cream:“My husband noticed.” | Dana, 41~Kim, 38', 'Quiz | tt-cortisol-signs | 90 seconds. link in bio'],
  },
  brooke: {
    posts: `
igr-brooke-glucose@50,55,1.4 | 1 | 1.1 | vp | Venice, CA | the grape did THIS to my blood sugar. one grape. | one grape. ONE.
igp-brooke-bali_2@50,60,1.4 | 6 | .9 | | Ubud, Bali | 112 mg/dL and thriving
igp-brooke-bali_1@60,50,1.4 | 10 | 1.2 | | Ubud, Bali | sleep score: 97. personality: also 97.
s:workout@50,50,1.3 | 18 | .7 | v | | zone 2 is a love language | zone 2, no talking
igp-brooke-bali_3@50,50,1.4 | 25 | .6 | | | non-negotiables: sunlight, minerals, being insufferable
t:notes:5:00 light\\n5:10 water + salt\\n5:20 gratitude (3)\\n5:25 cold\\n5:40 cry | 33 | 1.3 | | | the real routine
s:skin@40,50,1.4 | 46 | .5 | v | | red light mask + tape on mouth. yes I have a boyfriend. (had) | my bedtime routine cost me a man
s:beach@50,40,1.3 | 59 | .7 | | Canggu | grounding (sand in everything)
s:pizza@50,50,1.4 | 77 | 1.9 | p | | I ate a pizza in Naples and my glucose was FINE. I think I’ve been a little crazy. discuss.
s:coffee@50,50,1.5 | 300 | .2 | | | pumpkin spice + a croissant = happiness 🍂`,
    fans: ['the grape is innocent', 'your pinned post is the only wellness content I trust', 'the boyfriend (had) 😭', 'she has a spreadsheet for joy', 'my sleep score is “no”', 'one grape heard round the world'],
    friends: [['claire', 'THIS is what I’ve been saying about fruit'], ['sofia', 'the pizza post is my favorite thing you’ve ever done'], ['tara', '5AM CREW'], ['jules', 'your glucose is supposed to go up when you eat. that’s the thing it does.']],
    highlights: ['CGM | igr-brooke-glucose+s:bowl | the grape~the bowl (fine)', 'Bali | igp-brooke-bali_1+igp-brooke-bali_2 | sleep 97~112 mg/dL', 'Naples | s:pizza+s:italy | don’t look at me~I was happy here'],
  },
  mitch: {
    posts: `
tt-mitch-10x@50,60,1.4 | 1 | 1.2 | vp | Miami, FL | not financial advice but if you’re not watching this ticker I can’t help you | this one’s about to 10x
tt-mitch-crash@50,40,1.3 | 4 | 1.4 | v | | everyone’s panicking. I’m shopping. (I am also panicking) | it’s a DISCOUNT
igp-mitch-loss_1@50,50,1.4 | 9 | 1.6 | v | | $31,000 in 11 minutes. filming this so I learn. | I lost $31k before lunch
t:tweet:the 9-5 is a scam. anyway I start at 5:30 and finish at 11 | 15 | 1 | | | freedom
s:macbook@50,50,1.4 | 21 | .6 | v | | setup tour. the third monitor is just for Discord | my $9k setup (up only)
s:house@50,50,1.4 | 35 | .9 | | Miami, FL | one day. (this is an open house. they asked me to leave)
igp-mitch-loss_2@50,60,1.5 | 48 | 1 | | | handwriting the trades now. my therapist’s idea.
t:dark:IT’S NOT A LOSS\\nIF YOU DON’T LOG IN | 66 | 2 | p | | print it on my grave
s:city_night@50,50,1.4,c | 85 | .5 | | | markets closed. me: open.
s:money@50,50,1.4 | 130 | .5 | | | apparently you owe taxes on the good months even after the bad months??
s:office@50,50,1.4 | 520 | .3 | v | | quit today. told my boss I’m a trader now. he said “ok” | I QUIT (day 1)`,
    fans: ['the 10x pinned one is down 71%', 'mitch where are the deleted posts mitch', 'he started at 5:30 and finishes at 11 but it’s FREEDOM', 'I put in $200. I have $38. see you at the discord', 'the therapist arc is actually good for him', 'his old boss said “ok” 💀'],
    friends: [['sam', 'the 9–5 is hiring btw. I checked. it’s not.'], ['dev', 'Respectfully: index funds.'], ['brad', 'comment START bro 🚀'], ['priya', 'the taxes post is my villain origin']],
    highlights: ['Wins | tt-mitch-10x | (updated less often)', 'Discord | t:dark:40,000 members+t:dark:11 online | join free~hey guys', 'Lessons | igp-mitch-loss_1+igp-mitch-loss_2 | 1–14~15–31'],
  },
  dev: {
    posts: `
igp-dev-raise_1@50,50,1.3 | 2 | 1.3 | vp | San Francisco, CA | We raised $12M to delete your meetings. Here’s the pitch that worked on the 41st try. | 40 no’s. then this.
igp-dev-raise_2@40,60,1.4 | 7 | .7 | | SoMa | A meeting about deleting meetings. We see it.
igr-marcus-seed@50,50,1.6 | 13 | .2 | | | wrong account lol. (olive oil for my mom)
t:tweet:Hired our 14th person. She asked what our strategy is. We’ve scheduled a meeting. | 19 | 1.1 | | | Week 45
igp-dev-raise_4@50,50,1.3 | 26 | .9 | | | Series A dinner. Dmitri cried. Dmitri always cries.
s:office@50,50,1.3 | 40 | .5 | | | New office. Forty desks. Eleven people. Optimism is a floor plan.
s:code@50,50,1.3 | 55 | .5 | v | | Shipped at 3:40 AM. Rolled back at 3:52. | the longest 12 minutes of my life
igp-dev-raise_3@50,50,1.3 | 73 | .6 | | | They asked me to be “more vulnerable” on stage so I told them about payroll.
s:coffee@50,50,1.4,w | 140 | .8 | p | | The coffee cart. Exit #1. $6,200 and I’ve never been prouder.
s:workspace@50,50,1.4,b | 400 | .4 | | | Laid off today. Going to go sell coffee until I figure it out.`,
    fans: ['Dmitri is the heart of this company', 'exit #1: $6,200 is genuinely the best founder story', 'raised $12M to invent email', 'forty desks eleven people I’m screaming', 'can you delete my 4pm specifically', 'I interviewed here. there were 6 meetings.'],
    friends: [['sam', 'are you hiring. asking for me.'], ['owen', 'You could replace 9 of those people with agents bro'], ['theo', 'cable management in the new office: 2/10'], ['mitch', 'is there a ticker']],
    highlights: ['Coffee cart | s:coffee+s:latte | 5 AM~$6,200', 'Building | igp-dev-raise_2+s:code | week 12~week 40', 'Dmitri | igp-dev-raise_4 | he’s fine'],
  },
  zoe: {
    posts: `
igr-zoe-vanlife@50,50,1.3 | 2 | 1.2 | vp | Baja California | coffee’s ready. ocean’s right there. toilet is a longer story. | van life: what they don’t show
igp-zoe-vantour_4@50,60,1.4 | 6 | .8 | | | eggs, 6:50 AM, wind: rude
igp-zoe-vantour_3@70,70,1.8 | 9 | 1.5 | | | ziggy found a crab. the crab won.
igp-zoe-vantour_1@50,40,1.3 | 15 | 1 | | San Ignacio | tonight’s bedroom
igp-zoe-vantour_2@50,60,1.4 | 24 | .9 | v | | 62 sq ft. 2 adults. 1 dog. 0 secrets. | full van tour, 62 sq ft
s:beach@50,60,1.3 | 36 | .7 | | | country 34. underwear: 4 pairs.
s:mountain_lake@50,50,1.3 | 51 | .8 | | Dolomites | we drove 9 hours because a stranger at a gas station said “go left”
t:notes:fuel 412\\nrepairs 1,380 (!!!)\\nfood 390\\nziggy 88\\nrent 0 | 64 | 1.3 | p | | the budget nobody posts
s:rain@50,50,1.3 | 82 | .6 | v | | day 6 of rain. we love each other. we love each other. | it’s been raining for 6 days
s:office@50,50,1.3,b | 800 | .3 | | Denver | two weeks notice: given. mom: crying. van: doesn’t start.`,
    fans: ['the crab won 😭', 'ziggy is the breadwinner', 'repairs 1,380 there it is', 'WE LOVE EACH OTHER. WE LOVE EACH OTHER.', 'watching this from my cubicle in denver. hi', 'go left is my new life motto'],
    friends: [['june', 'country 35 is waiting for you 👀'], ['hannah', 'Pickle says hi to Ziggy.'], ['benny', 'justice for ziggy vs crab'], ['luke', 'who drives when it’s raining']],
    highlights: ['Ziggy | igp-zoe-vantour_3+s:puppy | vs crab~retired', 'The van | igp-zoe-vantour_2+igp-zoe-vantour_5 | 62 sq ft~“Brenda”', 'Money | t:cream:We had $19k saved.+t:cream:We have $6k. | month 1~month 26'],
  },
  dylan: {
    posts: `
igr-dylan-75hard@50,60,1.4 | 1 | 1.1 | vp | Austin, TX | day 11 of 75-ish. nobody’s clapping. do it anyway. | day 11. nobody cares. go.
igp-dylan-checkin_1@50,50,1.4 | 4 | .7 | | | two gallons a day. I know every bathroom in Austin
tt-roman-cardio@50,60,1.4 | 10 | .6 | v | | hot girl walk but I’m 6’1 and wheezing | cardio (bad)
s:gym@50,50,1.3 | 16 | .6 | | | re-racking your weights is flirting
s:gym2@50,60,1.4 | 23 | .8 | v | | if you’re new here: nobody is looking at you. promise. | for anyone scared of the gym
t:dark:Day 0.\\nAgain. | 38 | 1.8 | p | | had a beer at my brother’s wedding. restarting. worth it.
s:bowl@50,50,1.4 | 50 | .4 | v | | chicken rice chicken rice chicken | meal 4 of 6 (help)
tt-transformation@50,40,1.3 | 69 | 1 | | | my client Jess hit bodyweight on the bar today. I cried. she didn’t.
s:pancakes@50,50,1.4 | 88 | .8 | | | off-season is a spiritual practice
igr-burned-out@50,50,1.4,c | 460 | .7 | | | I don’t post about this part. some days the whole workout is showering. that counts.`,
    fans: ['Day 0. Again. is tattoo worthy', 'nobody is looking at you 🥹 I went today because of this', 'he knows every bathroom in austin', 'JESS!!!!', 'nicest guy at the gym can confirm he spotted me', 'some days the whole workout is showering'],
    friends: [['luke', 'you’d last 2k'], ['roman', 'Mid shoulders king, fix the lighting'], ['tara', 'so proud of Jess!!'], ['kai', 'The last one. Thank you for saying it.']],
    highlights: ['75 Hard-ish | igr-dylan-75hard+igp-dylan-checkin_1 | day 11~gallon 22', 'Clients | tt-transformation | JESS', 'New here? | s:gym2+s:gym | nobody’s looking~rerack', ],
  },
  cass: {
    posts: `
tt-cass-restock@50,50,1.4 | 1 | 1.5 | vp | Nashville, TN | *clink* *clink* *clink* | fridge restock, no talking
tt-cass-reset@50,60,1.4 | 5 | 1 | v | | they’re at school. I have 5 hours and a vacuum. | the 5-hour window
igp-cass-fridge_2@50,40,1.5 | 9 | .9 | | | berries: washed. children: unwashed. balance.
s:groceries@50,50,1.3 | 14 | .8 | v | | $412. it will be gone Thursday. | $412 grocery haul for 6
t:cream:I found a waffle in the piano. | 21 | 2.3 | p | | that’s it. that’s the post.
igp-cass-fridge_1@50,50,1.4 | 30 | .9 | v | | refilling the snack drawer like it’s a job (it’s my job) | snack drawer ASMR
s:bedroom@50,50,1.3 | 45 | .6 | | | made my bed at 10 PM just to feel something, then got in it
s:interior@50,50,1.3 | 60 | .5 | | | clean for 11 minutes. framed it.
s:golden@50,50,1.2 | 78 | 1.1 | | | the fifth child
tt-groceries@50,50,1.4 | 101 | .7 | v | | teaching the 9 y/o to read a receipt. she gasped. good. | my kid read the receipt`,
    fans: ['A WAFFLE IN THE PIANO', 'the dishwasher is the favorite child and we respect it', 'my husband watches these to fall asleep', 'who eats 14 yogurts by thursday', 'this fridge is worth more than my car', 'the 9 year old gasping at eggs is all of us'],
    friends: [['hannah', 'Come out here, I’ll teach you jars.'], ['sophie', 'this is my therapy'], ['tess', 'bins are 30% off tonight 👀'], ['brenda', 'You’re doing a wonderful job honey']],
    highlights: ['Restocks | tt-cass-restock+igp-cass-fridge_1 | monday~monday (again)', 'Found it | t:cream:sock in the freezer+t:cream:waffle. piano. | march~april', 'Links | igp-cass-fridge_2 | the bins'],
  },
  sophie: {
    posts: `
tt-sophie-59@50,60,1.3 | 1 | 1.2 | vp | Toronto, ON | 4:45. pilates. matcha. pretend the 9-5 isn’t happening. | my 5–9 before my 9–5
igp-sophie-59_1@50,50,1.3 | 5 | .8 | | | reformer pilates is $38 a class and I’m being reformed
igp-sophie-59_2@50,50,1.4 | 9 | .7 | | | the desk is for the photo. I work from bed.
tt-sophie-lucky@50,50,1.4 | 16 | 1.4 | v | | lucky girl syndrome day 12: found $5. it’s working. | everything always works out for me (day 12)
t:cream:romanticize the commute | 23 | .9 | | | (the streetcar smelled like soup)
s:latte@50,50,1.4 | 31 | .6 | v | | $8.75. she’s an investment | rating matchas until I run out of money
s:journal@50,50,1.3 | 44 | .5 | | | goals this month: 5. goals completed: buying the journal.
s:clothes@50,60,1.3 | 60 | .6 | v | | capsule wardrobe (87 pieces) | capsule wardrobe!!
t:notes:slept 4 hrs\\ncried on the streetcar\\nposted a sunrise | 75 | 2.2 | p | | ok honest one. I’m tired. are you tired?
s:bedroom@50,50,1.3 | 98 | .5 | | | soft weekend. phone in a drawer. (typing from the drawer)`,
    fans: ['typing from the drawer 😭', 'the honest one made me text my sister', '4:45 is not morning that’s still yesterday', 'soup streetcar supremacy', 'capsule wardrobe (87 pieces)', 'I am also tired sophie'],
    friends: [['priya', 'I AM tired'], ['dani', 'proud of the honest one'], ['claudia', 'come do nothing with me'], ['claire', 'This is cortisol, babe. DM me.']],
    highlights: ['5–9 | tt-sophie-59+igp-sophie-59_1 | 4:45~reformed', 'Matcha | igp-sophie-59_2+s:latte | 9/10~4/10 grassy', 'Lucky | tt-sophie-lucky | $5'],
  },
  dani: {
    posts: `
tt-dani-sign@50,60,1.4 | 1 | 1.6 | vp | Brooklyn, NY | this is it. this is the sign. put it down. (I’ll be here tomorrow) | this is your sign to log off
tt-dani-40min@50,50,1.3 | 3 | 1.3 | v | | you’ve been here 40 minutes. what was the first video? | what was the FIRST video?
t:dark:You weren’t even\\nlooking for anything. | 7 | 1.8 | | | hey.
tt-affirmation@50,60,1.4 | 12 | .7 | v | | plugged my phone in across the room. walked across the room. we’re learning. | phone across the room, night 1
s:rain@50,50,1.3 | 20 | .8 | v | | no hook. no payoff. just rain. notice how fast you want to leave. | nothing happens in this video
t:notes:screen time: 7h 12m\\n(yes, me)\\n(yes, this week) | 31 | 2 | p | | I teach this for a living and I still can’t do it alone. so let’s not do it alone.
s:books@50,50,1.3 | 42 | .5 | | | read 11 pages. checked my phone 6 times. new record (low)
s:forest@50,50,1.3 | 57 | .7 | | Prospect Park | nobody here has a handle
s:journal@50,40,1.4 | 80 | .5 | v | | write down why you picked it up. every time. it’s always the same 3 reasons. | the 3 reasons
s:office@50,50,1.3,f | 500 | .3 | | | quit my job in “engagement.” I was good at it. that’s the problem.`,
    fans: ['see you tomorrow dani 🫡', 'I don’t remember the first video', 'I’ve seen this four times tonight', 'she used to work IN ENGAGEMENT', 'the rain video called me out by name', 'logging off (I will be back in 4 min)'],
    friends: [['kai', 'Together. 🤍'], ['nightdesk', 'The most honest account on here.'], ['naomi', 'boundaries queen'], ['sam', 'what were the metrics called. actually don’t tell me']],
    highlights: ['Why | s:office+t:dark:I wrote the push notifications. | before~yes, those', 'Try tonight | tt-affirmation+s:books | across the room~11 pages', '3 reasons | t:cream:bored+t:cream:lonely+t:cream:avoiding something | 1~2~3'],
  },
  marcus: {
    posts: `
tt-marcus-ingredient@50,50,1.3 | 1 | 1.5 | vp | Beverly Hills, CA | Turn the box around. Read the 4th ingredient. Now you’re angry too. | it’s in 94% of kitchens
tt-gut-foods@50,60,1.4 | 5 | 1.1 | v | | Your gut has a second brain. Mine went to medical school. | 5 foods I’d never eat
igr-marcus-seed@50,50,1.3 | 10 | 1 | v | | I drink olive oil. Straight. My wife has asked me to stop. | I drink this. every morning.
igp-marcus-sponsored_1@50,50,1.4 | 18 | .5 | | | Partnering with a company I believe in (and own).
t:dark:YOUR DOCTOR\\nWON’T TELL YOU THIS | 27 | 1.4 | | | (Your doctor would tell you to come in.)
s:salad@50,50,1.3 | 39 | .5 | v | | The order you eat matters. Fiber. Protein. Then joy. | you’re eating it BACKWARDS
s:workspace@50,50,1.4 | 55 | .4 | | | Podcast day. The microphone is small so I’ll seem approachable.
igp-marcus-sponsored_2@50,50,1.4 | 72 | .6 | | | My morning stack: 14 capsules, no regrets.
t:notes:Statement:\\nMy comments about sunscreen were taken out of context. | 95 | 1.9 | | | Please read in full.
s:house@50,50,1.4 | 160 | .4 | | | Blessed. GUT40.`,
    fans: ['it’s always the 4th ingredient', 'his wife has asked him to stop 💀', 'the statement about sunscreen WHAT', 'my actual doctor sighed when I said your name', 'tiny mic big claims', 'what are the boards. which boards.'],
    friends: [['jules', 'Night-shift nurse here: no.'], ['claire', 'Obsessed with this breakdown 👏'], ['deeppill', 'come on the show doc'], ['sienna', 'grading the sunscreen statement tonight']],
    highlights: ['Ingredients | tt-marcus-ingredient+tt-gut-foods | #4~#1–5', 'GUT40 | igp-marcus-sponsored_1+igp-marcus-sponsored_2 | the bottle~the other bottle', 'As seen on | t:dark:The Deep Pill Podcast, ep. 212 | 3h 40m'],
  },
  yasmin: {
    posts: `
tt-yasmin-texted-first@50,50,1.4 | 1 | 1.4 | vp | Los Angeles, CA | you texted first. again. sit down. we need to talk. | you texted first didn’t you
tt-yasmin-test@50,60,1.4 | 5 | 1.1 | v | | question 31: does he know your sister’s name | the 47-point test
igr-ex-girlfriend@50,40,1.4 | 9 | 1.3 | v | | close the app. she is not prettier. she is just backlit. | get off his ex’s page
t:cream:“wyd” is not a plan. | 14 | 1.7 | | | tattoo it somewhere he won’t see
igr-date-night@50,60,1.4 | 21 | .7 | v | | he ordered for both of us. here’s why I stayed | green flag or red flag? be honest
s:fashion@50,30,1.4 | 34 | .6 | | | revenge dress. (returning it Monday)
t:notes:draft 1: hey\\ndraft 2: hey!\\ndraft 3: hope you’re well\\nsent: 👍 | 46 | 2.1 | p | | I’m a coach and I’m also a person
s:rain@50,50,1.3 | 60 | .5 | v | | crying in a parked car is a self-care practice | parked car hours: 24/7
s:latte@50,50,1.4 | 85 | .4 | | | first date coffee: 45 min. exit strategy: iced.
s:apartment@50,50,1.3,f | 380 | .6 | | | he took the couch. I kept the lamp and the audience.`,
    fans: ['she’s just BACKLIT', 'I texted first. I’m sitting down.', 'the 👍 took me OUT', 'question 31 ended my relationship', 'kept the lamp and the audience is a book title', 'yasmin he said wyd. what do I do. it’s 1am'],
    friends: [['nia', 'podcast. you. me. wine.'], ['len', 'Clinically: yes.'], ['sienna', '“she’s just backlit” is getting stitched'], ['chloe', 'draft 2 was the one']],
    highlights: ['Detox | t:cream:Day 1: mute.+t:cream:Day 7: you forgot his birthday. | go~see?', 'Red flags | tt-yasmin-test+igr-date-night | q. 31~he ordered', 'Lamp | s:apartment | she survived'],
  },
  owen: {
    posts: `
tt-owen-agents@50,60,1.3 | 1 | 1.3 | vp | Austin, TX | 7 agents. 0 employees. 1 divorce. DM “AGENCY.” | 7 AI agents run my life
tt-owen-jobs@50,50,1.3 | 4 | 1.5 | v | | these 9 jobs are gone by June. (it was June last year too) | 9 jobs that won’t exist
tt-ai-money@50,60,1.4 | 11 | .9 | v | | $28k while I slept. (I did not sleep) | make money while you sleep
s:macbook@50,50,1.4 | 17 | .6 | | | my whole business fits in a backpack
t:dark:AI won’t replace you.\\nA person using AI will.\\n(That person is me.) | 25 | 1 | | | DM “AGENCY”
s:code@50,50,1.3 | 33 | .7 | v | | my agent emailed my other agent and they agreed to meet Thursday | my agents have a meeting
s:office@50,50,1.3 | 47 | .4 | | | new office!! (day pass)
t:tweet:one of my agents apologized to a client I don’t have | 61 | 2 | p | | we’re so back / it’s so over
s:cafe@50,50,1.3 | 90 | .3 | | | laptop. latte. leverage.
s:workspace@50,50,1.3,f | 450 | .2 | | | officially a dropshipper 💪`,
    fans: ['it was June last year too 😭', 'the agents have a meeting before he has a client', 'dropshipping → AI → what’s next owen', 'I DMed AGENCY. a bot asked for $997', 'the day pass office', '1 divorce just casually in there'],
    friends: [['brad', 'legend. comment START'], ['sam', 'I was job #4'], ['dev', 'One of your agents pitched me. Twice.'], ['nightdesk', 'An agent apologizing to a client who doesn’t exist is the best short story of the year.']],
    highlights: ['Agents | tt-owen-agents+s:code | meet the team~they met', 'Proof | t:dark:$28,114.20 | (screenshot)', 'Start | t:cream:DM “AGENCY” | link in bio'],
  },
  nia: {
    posts: `
igr-date-night@40,60,1.5 | 2 | 1.3 | vp | Atlanta, GA | he brought a coupon AND a pitch deck | date #41: the pitch deck
tt-dating@60,60,1.4 | 6 | 1.2 | v | | he sent a voice note. 11 minutes. I listened twice. I’m the problem | the 11 minute voice note
t:tweet:he said he’s “between apartments” and then gestured at his car | 10 | 1.8 | | | date #40
igp-amara-datenight_1@50,50,1.4 | 17 | .8 | | | he ordered fries “for the table.” we were two people. husband.
s:pizza@50,50,1.3 | 26 | .6 | v | | cancelled on me at 7:58 for an 8:00. anyway here’s a pizza | solo date > date #39
t:notes:RED: called his ex “a lawyer unfortunately”\\nGREEN: tipped 25%\\nRED: told me he tipped 25% | 37 | 1.7 | p | | field notes
s:city_night@50,50,1.3 | 49 | .5 | v | | texting the group chat from the bathroom is a sport | live from the bathroom
s:coffee@50,50,1.4 | 63 | .5 | | | coffee dates only until further notice
s:cat@50,30,1.3 | 81 | 1.2 | | | he’s met every one of them. approved: 0.`,
    fans: ['THE PITCH DECK', 'he gestured at his car I’m on the floor', 'fries for the table husband update when', 'the cat approved 0 I trust him', 'we are all in the bathroom with you nia', 'a lawyer unfortunately'],
    friends: [['yasmin', 'BLOCK. (send me the voice note)'], ['len', 'The coupon isn’t the red flag. The deck is.'], ['priya', 'was he the $4 fries guy'], ['chloe', 'eleven MINUTES']],
    highlights: ['1–20 | t:cream:#7 brought his mom+t:cream:#12 WAS someone’s mom’s boyfriend | the early days~yep', 'Fries guy | igp-amara-datenight_1 | date 2: tbd', 'Judge | s:cat+s:cat2 | no~also no'],
  },
};

/** Older posts, appended after each creator's main run. Same line format. */
const EARLIER: Record<string, string> = {
  luke: `
s:pancakes@50,50,1.4,w | 214 | .7 | | | post-run pancakes. the reason for all of it
s:forest@40,60,1.4 | 243 | .6 | v | | got lost. added 4k. calling it a long run | “it’s a shortcut”
t:dark:nobody:\\n\\nme: I’m training for something | 288 | .8 | | | it’s true every time I say it`,
  ines: `
s:livingroom@30,60,1.5,w | 232 | .8 | | Lisbon, Portugal | before the lamp. after the argument about the lamp.
s:books@60,50,1.5 | 271 | .5 | | | books by color. yes. I know. let me live.
s:paris@70,40,1.4,f | 420 | .6 | | Paris, France | the old flat, last morning. eleven square meters and I cried anyway.
t:cream:Buy the ugly chair.\\nIt knows something. | 447 | .5 | | | rule one`,
  livia: `
s:fashion@60,30,1.5,b | 226 | .8 | | Milan | Black and white because the pink was a mistake.
s:lake@40,40,1.5 | 259 | .7 | | Lake Como, Italy | One bag. (Three bags.)
s:skin@50,40,1.4 | 301 | .6 | | | Seven products. One of them works.`,
  brooke: `
s:salad@50,50,1.4 | 208 | .7 | v | | eat it in THIS order. fiber. protein. then the joy. | the order matters
s:beach@50,40,1.5,w | 241 | .8 | | Venice, CA | grounding. the sand is free, for now.
t:dark:your glucose heard that | 279 | .6 | | | tag a friend who had a bagel`,
  mitch: `
s:money@50,50,1.4 | 171 | .9 | v | | first $1k day. mom said congrats and asked if I’m eating | my first green day
s:workspace@40,50,1.4,c | 208 | .7 | | Miami, FL | four monitors. one tab open.`,
  dev: `
s:office@50,40,1.4 | 219 | .7 | | San Francisco, CA | New office. Same six people. Better plants.
s:code@50,50,1.3,c | 262 | .6 | | | Shipped at 2 AM. Broke at 2:04. Fixed at 5. Loved every minute (that’s a lie).
t:notes:Lessons from year 1:\\n\\n1. Nobody cares\\n2. Keep going\\n3. Call your sister | 318 | .9 | | | From the notes app. Number 3 is overdue.`,
  zoe: `
s:mountain_lake@50,50,1.4 | 204 | 1 | | Glacier National Park | parked here for three nights. ranger came by twice. nice guy.
s:fog_forest@50,40,1.4 | 238 | .6 | v | Oregon | day 4 of rain. we have played every card game. | rain day in 60 sq ft
s:cooking@50,60,1.4,w | 276 | .5 | | | one pan. one burner. one fight about the burner.`,
  dylan: `
s:gym2@50,40,1.4 | 192 | .8 | v | Austin, TX | restarted. again. the streak that matters is restarting | day 1. (5th one)
s:groceries@50,50,1.4 | 233 | .5 | | | 14 lbs of chicken. the cashier asked if I’m ok
t:dark:75 hard?\\n\\nI’m at like 60 medium | 270 | .9 | | | honesty hour`,
  cass: `
s:groceries@40,40,1.5 | 214 | .8 | v | Nashville, TN | *rip* *rip* *clink* | pantry day
s:interior@50,60,1.4 | 257 | .6 | | | labeled the labels`,
  sophie: `
s:journal@50,50,1.4 | 201 | .8 | | Toronto, ON | wrote “rest” in the planner. scheduled it for 6:40–7:00.
s:latte@50,50,1.4,w | 246 | .7 | | | matcha era had to start somewhere. this was coffee.
s:workout@50,50,1.4 | 290 | .6 | v | | pilates teacher said breathe. added it to the list | things I put on my to-do list`,
  dani: `
s:bedroom@50,50,1.4,c | 176 | .9 | v | | I put it in the kitchen. I can hear it. | night 1 without it in the bedroom
s:coffee@50,50,1.4 | 212 | .6 | v | Brooklyn, NY | had a whole coffee and looked at a wall. five stars. | nothing happened today
t:cream:You will not remember\\nthe 40th video. | 248 | 1.1 | | | I don’t either and I made it`,
  marcus: `
s:groceries@60,50,1.5 | 187 | .9 | v | Beverly Hills, CA | Aisle 4. Bring a flashlight and your anger. | what they hide on the bottom shelf
s:gym@50,50,1.3 | 223 | .7 | | | Zone 2. No music. Just me and the ingredients list.
t:dark:Read the label.\\nThen read it again.\\nThen put it back. | 258 | .8 | | | save this for the store
s:salad@40,50,1.6 | 296 | .6 | v | | This salad has nine ingredients. I trust six. | rating a $19 salad`,
  yasmin: `
s:cafe@50,50,1.4 | 188 | .8 | v | Los Angeles, CA | “I’m bad at texting” he said. texting. constantly. to someone. | he’s not bad at texting
s:city_night@50,40,1.4 | 226 | .7 | v | | go home. alone. it’s great there. | leaving the date at 8:40
t:dark:if he wanted to\\nhe’d have a calendar app | 263 | 1.2 | | | print it`,
  owen: `
s:macbook@50,50,1.3 | 181 | .7 | v | Austin, TX | I asked it to write my vows. (See: previous post.) | the prompt that saved me 11 hours
s:space@50,50,1.2 | 224 | .6 | v | | You are EARLY. I have said this for four years. | you are still early
t:dark:Your competition\\nisn’t sleeping.\\n\\nIt’s a script. | 267 | .9 | | | Comment “SCRIPT”`,
  nia: `
s:pizza@50,50,1.4 | 171 | .8 | v | Atlanta, GA | he ate the crusts off MY plate. I’ve never felt so seen or so robbed | date #29: the crusts
s:food_table@50,50,1.4,w | 209 | .7 | v | | his mom was there. at the next table. “coincidentally” | date #22: his mom
s:rain@50,50,1.4 | 251 | .6 | v | | we shared an umbrella and he kept it | date #17: the umbrella`,
};
for (const [key, posts] of Object.entries(EARLIER)) ARCHIVE[key].posts += posts;
