/* Hermometer v2 content library.
   Every line is first person, in her voice. Three tones: plain, curious, between-us.
   8 variants per phase per tone, 168 lines. Variant selection is seeded from the date,
   so a line holds all day and rotates the next.

   A line is either a plain string, meaning anyone can see it, or {x:'p', t:'...'},
   meaning partners only. Intimate material never leaves the partner bucket,
   whatever tone is set. */

const PHASES = ['menstruation','follicular','late-follicular','ovulation','early-luteal','mid-luteal','late-luteal'];

/* Palette validated with the dataviz six-checks validator against both surfaces.
   Light passes all checks. Dark passes with one deutan WARN on menstruation vs
   follicular at dE 7.5, which is legal because the phase name is always shown as
   text beside the colour. Since the flashier direction, each phase also carries its
   own icon, so colour is now the third cue rather than the second. Do not hand-tune
   `accent` or `dark` without re-running the validator.

   g1/g2 are the icon-badge gradient stops, light to dark at 160deg. anim is the
   handful of phases that move: nothing else animates, deliberately. */
const PHASE_META = {
  'menstruation':     { soft:'Running on low',    clinical:'Menstruation',      accent:'#AE2F4E', dark:'#E36279', forecast:'a low stretch',
                        g1:'#E36279', g2:'#AE2F4E', shadow:'174,47,78',
                        icon:'<path d="M12 2.5c3 5 7 9.2 7 13.2A7 7 0 0 1 5 15.7C5 11.7 9 7.5 12 2.5Z"/>' },
  'follicular':       { soft:'Coming back up',    clinical:'Follicular',        accent:'#5FAF50', dark:'#3D9A38', forecast:'her energy coming back',
                        g1:'#8ED67F', g2:'#3D9A38', shadow:'61,154,56',
                        icon:'<path d="M12 21V10"/><path d="M12 10c0-4 3-6 6-6 0 4-2 7-6 6Z"/>' },
  'late-follicular':  { soft:'Building',          clinical:'Late follicular',   accent:'#1C7CB8', dark:'#4193D2', forecast:'a high, sociable stretch',
                        g1:'#4FA9DE', g2:'#1C7CB8', shadow:'28,124,184',
                        icon:'<path d="M3 17h18"/><path d="M6 17a6 6 0 0 1 12 0"/>' },
  'ovulation':        { soft:'Full tank',         clinical:'Ovulation',         accent:'#E39B1F', dark:'#C08A1E', forecast:'her best few days',
                        g1:'#F4B94A', g2:'#E39B1F', shadow:'227,155,31', anim:'spin',
                        icon:'<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2.4M12 18.6V21M21 12h-2.4M5.4 12H3"/>' },
  'early-luteal':     { soft:'Steady',            clinical:'Early luteal',      accent:'#8D5FD6', dark:'#9A72E4', forecast:'things settling down',
                        g1:'#AC8CE8', g2:'#8D5FD6', shadow:'141,95,214',
                        icon:'<path d="M17 15a5 5 0 1 1-4.6-6.98A6 6 0 0 0 17 15Z"/>' },
  'mid-luteal':       { soft:'Winding down',      clinical:'Mid luteal',        accent:'#A8631F', dark:'#A55D1E', forecast:'a quieter, sleepier stretch',
                        g1:'#C68B4E', g2:'#A8631F', shadow:'168,99,31',
                        icon:'<path d="M20 13c0 4-3.5 7-8 7s-8-3-8-7c3 1 5-.5 5-3 2 1.5 4 1 4-1.5 3 1 7 1.5 7 4.5Z"/>' },
  'late-luteal':      { soft:'Thin-skinned week', clinical:'Late luteal (PMS)', accent:'#EE8CBE', dark:'#CE6D9E', forecast:'a sensitive stretch',
                        g1:'#F5AED0', g2:'#CE6D9E', shadow:'206,109,158', anim:'float',
                        icon:'<path d="M6 12a4 4 0 0 1 3.8-4A5 5 0 0 1 19 10a3.5 3.5 0 0 1-1 6.9H8a3 3 0 0 1-2-4.9Z"/>' }
};

const TONES = {
  'plain':      { label:'Plain',      blurb:'Warm and direct. No jokes, no lecture.' },
  'curious':    { label:'Curious',    blurb:'The actual biology, in readable English.' },
  'between-us': { label:'Between Us', blurb:'Funny and affectionate. The voice she uses with people she jokes with anyway.' }
};

/* Relationship is the only thing she picks. It decides voice, horizon, and subject
   matter in one go. detail 2, which adds cycle day and the hormone graph, is
   unreachable for now and waits for an advanced settings page. */
const RELATIONSHIPS = {
  'partner': { label:'Partner',      preset:{ tone:'between-us', detail:1, horizon:14 },
               blurb:'The jokes, and the next two weeks. The only one who sees anything about closeness.' },
  'friend':  { label:'Close friend', preset:{ tone:'between-us', detail:1, horizon:5 },
               blurb:'The jokes, and the next five days. Nothing intimate.' },
  'family':  { label:'Family',       preset:{ tone:'plain',      detail:1, horizon:0 },
               blurb:'Warm and plain, today only. Nothing about your dates can be worked out from a single day.' },
  'other':   { label:'Someone else', preset:{ tone:'plain',      detail:1, horizon:0 },
               blurb:'Brief and impersonal, today only. For colleagues, flatmates, anyone else.' }
};

const lineText = e => (typeof e === 'string') ? e : e.t;
const isPartnerOnly = e => (typeof e !== 'string') && e.x === 'p';

const LINES = {
  'menstruation': {
    'plain': [
      "My period started. I'm tired in a way sleep doesn't quite fix, and I'd rather do less today. Nothing is wrong.",
      "First days of my period. Low battery, mild ache, short fuse for logistics. Gentle is the right setting.",
      "I'm bleeding and I'm wiped. If plans can move, move them. If they can't, I'll manage, just slower.",
      "Day one or two. My body is busy. I want warmth, quiet, and nobody asking me to decide anything.",
      "Period week. I'm slower and sorer than usual. Nothing that needs fixing, just less of me available.",
      "I'm at the bottom of the cycle. Expect less energy and a shorter attention span. It passes in a few days.",
      "Running low. I'd rather be warm and horizontal than anywhere else, and that's the whole update.",
      "My period's here. I'm fine, just operating at reduced capacity for a few days."
    ],
    'curious': [
      "Menstruation. Oestrogen and progesterone are both at their floor, which is why the energy is gone. The cramps are prostaglandins making the uterine muscle contract. Mechanical, not moral.",
      "Start of the cycle. Hormones are at baseline and iron is dipping slightly. Fatigue here is physiological, not attitude.",
      "Bleeding phase. Low oestrogen also means less serotonin available, so mood sits flatter. It lifts as oestrogen climbs over the next week.",
      "Days one to four. Prostaglandins drive the cramping and hit the gut too, which is why digestion goes strange. Heat genuinely helps, it relaxes the muscle.",
      "Day one is the reset. The lining sheds because progesterone collapsed at the end of last cycle, and the whole system starts again from near zero.",
      "Menstrual phase. Core temperature drops back down about half a degree here, which is part of why I feel cold and sluggish.",
      "Blood loss over a period averages around 30 to 40ml, which is less than it feels like. The iron cost is real though, and it shows up as tiredness.",
      "Early cycle. Pain sensitivity measures higher in this phase, so things that normally wouldn't register do."
    ],
    'between-us': [
      "I have been colonised by my own uterus. I am not receiving visitors. I am receiving tea, blankets, and any food that is beige.",
      "Currently leaking, aching, and radiating a faint hostility toward anyone with plans. Nothing personal. Bring paracetamol and no opinions.",
      "The red tide is in. My ambitions today are horizontal. Do not ask me what I want for dinner, just produce food and set it near me.",
      "Day two. I have the emotional range of a wet towel and the battery of a phone at 4%. Love you. Go away slightly.",
      "My womb is doing a controlled demolition and I have been asked to carry on as normal. I am declining.",
      "Currently a hot water bottle with opinions. The opinions are mostly about being left alone.",
      "Week one. I have become a small, warm, annoyed animal. Feed it and it will not bite.",
      "Bleeding, bloated, and entirely out of small talk. Normal service resumes in approximately four days."
    ]
  },

  'follicular': {
    'plain': [
      "The worst of it has passed. Energy is coming back and I feel more like myself. Good week to actually do things.",
      "I'm on the way up. More patience, more capacity, more interest in leaving the house.",
      "Post-period. Things feel lighter. If you've been sitting on a plan, now is a good time to bring it.",
      "Steadier this week. I can take on more, and I want to.",
      "Coming back to myself. The fog has cleared and I've got room for things again.",
      "Good stretch. I'm sleeping better, thinking straighter, and generally easier to be around.",
      "Energy's returning. Not peak yet, but the hard part is behind me.",
      "This is the reliable part of my month. Nothing dramatic, everything working."
    ],
    'curious': [
      "Follicular phase. Oestrogen is rising as a follicle matures, and that climb brings energy, better mood, sharper focus.",
      "Rising oestrogen this week. It improves verbal fluency and stress tolerance, which is a technical way of saying I'm easier to be around.",
      "Early follicular. Hormones are climbing off baseline. Recovery from exercise is better in this stretch too, if that's relevant.",
      "Oestrogen is on the up. Serotonin and dopamine signalling follow it, which is most of why this week feels better than last week.",
      "FSH is pushing a batch of follicles to mature, and the one that wins produces most of the oestrogen. That rising curve is the whole mood story this week.",
      "Follicular phase. Insulin sensitivity is at its best here, so energy from food is steadier and crashes are rarer.",
      "Body temperature stays low through this phase. That's one of the ways cycle tracking works: it only rises after ovulation.",
      "Oestrogen is building collagen and water retention is low, which is the boring physiological reason skin behaves better this week."
    ],
    'between-us': [
      "Reanimated. The gremlin has left the building and I have opinions about brunch again.",
      "Back online. Energy restored, patience restored, willingness to be seen in daylight restored. Use this window wisely.",
      "I have re-entered society. I am funny again. Do not waste this on admin.",
      "Rebooted and slightly smug about it. Suggest something. I will probably say yes.",
      "Emerged from the cave, blinking, weirdly enthusiastic. Somebody give me a project.",
      "The horrors have receded. I am once again a person who owns shoes and leaves the house in them.",
      "Feeling suspiciously competent. This is the week I answer emails and pretend that's normal.",
      "Batteries in, lights on. Ask me for things now, while I'm still agreeable."
    ]
  },

  'late-follicular': {
    'plain': [
      "Feeling good and a bit restless. Up for plans, up for people, up for something out of the ordinary.",
      "High energy this week and it wants somewhere to go. Ambitious plans land well right now.",
      "Sharp and sociable. Good time to ask me the big question, whatever it is.",
      "Confident stretch. I'll say yes to more than usual.",
      "Nearly at the top. I've got energy to spare and I'd rather spend it than sit on it.",
      "Quick-thinking and a bit impatient with slow things. Bring me something interesting.",
      "Good days. I feel capable, and that's not nothing.",
      "Building toward my best stretch. Anything you want from me, ask now."
    ],
    'curious': [
      "Late follicular. Oestrogen is climbing toward peak, and with it confidence, sociability, and pain tolerance.",
      "Approaching ovulation. Rising oestrogen does most of the work here: better mood, better focus, more appetite for risk.",
      "Oestrogen near peak. For most people this is the sharpest cognitive stretch of the cycle, verbal and spatial both.",
      "Pre-ovulatory. Testosterone starts nudging up alongside oestrogen, which is where the extra drive comes from.",
      "High oestrogen raises dopamine activity, and that's the mechanism behind feeling motivated rather than just awake.",
      "The dominant follicle is now producing oestrogen fast enough to flip the feedback loop from negative to positive. That flip is what triggers ovulation a day or two later.",
      "Late follicular. Verbal memory and fine motor coordination both measure higher in this window than any other.",
      "Oestrogen peaks just before the egg is released, not at release. So the best-feeling day usually comes a day or two before ovulation itself."
    ],
    'between-us': [
      "I am peaking and I know it. Take me somewhere with a good soundtrack.",
      "Currently operating at full charisma. It would be a waste to spend this evening indoors, is all I'm saying.",
      "Feeling dangerously capable. I might restructure my career or dye my hair. Please supervise loosely.",
      "Chemically confident. Suggest something reckless and mildly expensive.",
      "In my main character week. Everything is a montage and I have excellent lighting.",
      "Currently convinced I could run a small country. Do not talk me down, just enjoy it.",
      "Full battery, no patience for boring. Somebody put a plan in front of me.",
      "I have entered the phase where I buy tickets to things. This is your warning and your invitation."
    ]
  },

  'ovulation': {
    'plain': [
      "Peak of the cycle. Energy, mood, and appetite for company are all high. Good day for whatever you've been saving.",
      "This is my best stretch. Warm, social, up for things. Make the most of it.",
      "Top of the arc. Good week to catch me at my most sociable.",
      "Best few days of my month. I'm easy company and I've got the energy for plans.",
      "Everything is working at once: energy, mood, patience. It doesn't last, so use it.",
      "The high point. If there's something you want me at my best for, it's now.",
      { x:'p', t:"Feeling open and easy this week. Plans, people, closeness, all welcome." },
      { x:'p', t:"Best stretch of my month, and I'd rather spend it with you than on admin." }
    ],
    'curious': [
      "Egg release, roughly today. Oestrogen crests then drops sharply within a day or two, which is why the shift afterwards can feel abrupt.",
      "Peak oestrogen plus a testosterone bump. It shows up in skin, voice, energy and drive, all measurably.",
      "Ovulation. Oestrogen peaks and an LH surge releases the egg. Energy, mood and sociability usually peak alongside it.",
      "Mid-cycle. Pain tolerance and verbal fluency are both at their highest here, which is a strange but well documented combination.",
      "The egg survives about 24 hours after release. The hormonal aftermath runs for two weeks, which is a striking ratio.",
      "Some people feel ovulation as a one-sided twinge. It has a name, mittelschmerz, and it is the follicle rupturing.",
      { x:'p', t:"Ovulation. Oestrogen peaks and triggers an LH surge that releases the egg. Testosterone rises too, which is where the libido bump comes from." },
      { x:'p', t:"Mid-cycle. This is the fertile window, so if that matters to either of us, it matters now. Mood and sociability usually peak alongside it." }
    ],
    'between-us': [
      "Full bloom. I like everyone, I want to go out, and my skin is behaving. Enjoy me while stocks last.",
      "Peak week. I'm warm, I'm loud, I'm saying yes. This is not a drill and it does not last.",
      "Biologically this is my personality's best day of the month. Do not waste it on a supermarket run.",
      "Currently at maximum charm and minimum patience for staying in. Somebody make a plan.",
      "I am at the top of my own chart and I would like witnesses.",
      "This is the limited edition version of me. Four days only, no refunds.",
      { x:'p', t:"The hormones have decided I am irresistible and I am inclined to agree. Clear your evening." },
      { x:'p', t:"Everything is turned up this week, including me. Take the hint." }
    ]
  },

  'early-luteal': {
    'plain': [
      "Coming down from the peak into something calmer. Still good, just quieter.",
      "Settled this week. Less buzz, more steadiness. Easy plans suit me.",
      "The high has levelled off. I'm content, just less outgoing.",
      "Comfortable stretch. Good for small things, less good for big crowds.",
      "Steady and unremarkable, in the good way. Nothing needed from anyone.",
      "Post-peak calm. I'm warm but I'm slower, and I'd rather stay in than go out.",
      "The loud part of my month is over. This bit is quieter and honestly quite nice.",
      "Even keel. I've got capacity, I just don't want to spend it on anything big."
    ],
    'curious': [
      "Early luteal. Progesterone is rising after ovulation and it has a sedating effect, which is why things go quieter.",
      "Post-ovulation. Oestrogen has dropped from its peak and progesterone is taking over. Calmer, warmer, sleepier.",
      "Progesterone is climbing. Basal body temperature rises about half a degree here, which is why I'm running warm.",
      "Luteal phase begins. Progesterone acts on GABA receptors, so this is a genuine sedative effect rather than a mood.",
      "The ruptured follicle becomes the corpus luteum, the gland producing all this progesterone. It has a fixed lifespan of about 14 days, which is why the luteal phase barely varies in length.",
      "Progesterone is a smooth muscle relaxant, which is why digestion slows down in this half of the cycle.",
      "Oestrogen makes a smaller second rise here alongside progesterone. Two hormones climbing at once is why this phase feels different from the first.",
      "Body temperature stays elevated for the rest of the cycle now. That sustained shift is what confirms ovulation actually happened."
    ],
    'between-us': [
      "Coming down gently. Still nice, just less likely to dance. Cosy plans only.",
      "The party is over but the afterglow is decent. I'd like a sofa and your undivided attention.",
      "Descending from my peak with dignity. I am pleasant and I am tired and both are true.",
      "Volume down, warmth up. I want takeaway and a series we have both already seen.",
      "Post-peak, pre-slump. Currently the most reasonable version of me available this month.",
      "I have used up my going-out allocation. I remain charming, indoors.",
      "Running warm and slightly smug. The good part of my month isn't over, it just got quieter.",
      "Peak has passed, standards remain. I'm still fun, just seated."
    ]
  },

  'mid-luteal': {
    'plain': [
      "Slowing down. Energy is lower and I'm less interested in going out.",
      "Quieter week. I might be hungrier and more easily worn out than usual.",
      "Slowing. Nothing wrong, just less capacity. Keep things simple.",
      "Low-key stretch. I'd rather stay in than push through.",
      "Running out of steam a bit. Small plans only, and I might still bail.",
      "Hungrier and more tired than the week justifies. That's just where I am.",
      "The descent has started. Nothing dramatic yet, just less of everything.",
      "I'm fine, I'm just heavy. Expect less and you won't be disappointed."
    ],
    'curious': [
      "Mid luteal. Progesterone is at its peak, which brings drowsiness, appetite, and for some people the first edge of PMS.",
      "Peak progesterone. Metabolism runs a little higher here, so the extra hunger is real rather than a lapse.",
      "Progesterone crest. Sleep quality often drops in this stretch even as tiredness goes up, which is an unfair combination.",
      "Late in the luteal phase. Hormones are about to fall, and how sharply they fall is most of what determines next week.",
      "Resting metabolic rate rises by roughly 100 to 300 calories a day in this phase. The hunger is arithmetic, not weakness.",
      "Progesterone peaks around seven days after ovulation. With no pregnancy, the corpus luteum starts breaking down right after, and everything falls from there.",
      "Fluid retention rises with progesterone, which is why things feel tighter and heavier this week without anything actually changing.",
      "Insulin sensitivity is at its lowest in the luteal phase, so carbohydrate cravings here have a real metabolic driver behind them."
    ],
    'between-us': [
      "Entering hibernation. Snacks have become a personality trait. Judge quietly or not at all.",
      "Running at reduced capacity and eating like a Victorian orphan. Both are fine. Both are happening.",
      "I want carbohydrates and a blanket and no plans that involve shoes.",
      "The batteries are going. Still me, just the low-power version with a bigger appetite.",
      "Currently powered entirely by cheese and spite. It's going fine.",
      "My interests this week are: bread, lying down, and cancelling things.",
      "I've entered my bear era. Eating for winter, sleeping for sport, socially unavailable.",
      "Everything is slightly too much effort, including this sentence. Send snacks."
    ]
  },

  'late-luteal': {
    'plain': [
      "I'm in the week before my period. My energy is usually lower here and small things land harder than they should. Quiet plans are good. So is patience.",
      "Pre-period week. I'm more sensitive than usual and I know it. Being gentle with me goes further than fixing anything.",
      "The difficult stretch. I might be short, teary, or both. It isn't about you and it passes.",
      "I bruise easily this week. Low demands, no big conversations, and please don't take the mood personally.",
      "Everything feels louder and closer than it is. I know that's the hormones. Knowing doesn't help much.",
      "Hardest few days of my month. I'm not asking for anything except a bit of slack.",
      "Short fuse, thin skin, no reserves. Back to normal in a few days, I promise.",
      "This is the week I'm least like myself. Be patient and it'll pass."
    ],
    'curious': [
      "Late luteal. Oestrogen and progesterone are both falling now, and that drop is what's behind the mood and energy dip. It isn't in my head, it's endocrine.",
      "Premenstrual phase. Progesterone withdrawal affects GABA signalling, which is a real mechanism for the irritability and the broken sleep.",
      "Hormones in freefall before the period starts. Serotonin drops with oestrogen, which explains both the mood and the carbohydrate craving.",
      "Final days of the cycle. Water retention, tenderness and mood changes here are all downstream of the same hormonal withdrawal.",
      "The corpus luteum is breaking down, so both hormones collapse together. It is the steepest hormonal change in the whole cycle, compressed into a few days.",
      "PMS is a withdrawal effect. Allopregnanolone, a progesterone metabolite acting on the same receptors as alcohol and benzodiazepines, drops away fast. The symptoms follow from that.",
      "Around 80 percent of people report some premenstrual symptoms. Three to eight percent meet the criteria for PMDD, which is a different and much more serious thing.",
      "Sensitivity to the drop varies far more between people than the size of the drop itself does. Same hormones, very different weeks."
    ],
    'between-us': [
      "Entering the week where I cry at dog food adverts and mean every word of it. Do not offer solutions. Do offer snacks. This is a weather system, not a personality change, and it clears by Thursday.",
      "My tolerance has left the building. If I snap at you about the dishwasher, it is not about the dishwasher. Ride it out with me.",
      "Everything is slightly too loud and slightly too much, including me. Feed me chocolate and agree with things.",
      "Currently unreasonable and fully aware of it, which somehow makes it worse. Love me anyway, it's four days.",
      "I have the emotional stability of a shopping trolley. Steer gently.",
      "This week I am 40 percent hormones, 40 percent crisps, and 20 percent unresolved rage about something from 2019.",
      "Warning: I will cry, and then be furious about having cried. Both are scheduled. Neither is your fault.",
      "My personality is currently held together with tape. Do not test the tape."
    ]
  }
};

/* One set per relationship per phase. A single shared set does not survive contact
   with the range of people she might invite: each relationship fails differently. */
const SUGGESTIONS = {
  'menstruation': {
    partner: ["Bring something warm and don't ask questions.", "Take one thing off her plate without being asked.", "Suggest staying in before she has to.", "Heat helps more than sympathy. A hot water bottle beats a text."],
    friend:  ["Move the plan indoors before she has to ask.", "A message that needs no reply beats a phone call.", "Don't read anything into a short answer this week.", "Offer to reschedule rather than making her cancel."],
    family:  ["Don't comment on how tired she looks.", "If she's quiet at dinner, let her be quiet.", "Practical help lands better than concern.", "Skip the health advice. She has heard it."],
    other:   ["Lower the stakes on anything that can wait.", "Don't ask if she's alright. Just be easy to deal with.", "A short reply isn't a problem.", "Flexibility helps more than sympathy."]
  },
  'follicular': {
    partner: ["Good week to suggest the thing you've been meaning to suggest.", "Say yes to going out.", "Make a plan that needs a bit of energy.", "Ask her about something she's excited about."],
    friend:  ["Good week to make a plan with her.", "Ask about the thing she's been working on.", "She'll say yes to more than usual right now.", "Suggest the outing you both keep postponing."],
    family:  ["Good week to call her about the thing you've been meaning to.", "She has capacity again. Ask now if you need something.", "A good week to catch up properly.", "She'll be up for making plans this week."],
    other:   ["Good week to raise the thing you've been sitting on.", "She has more capacity this week.", "Good time to ask for something.", "She'll be more up for it than usual."]
  },
  'late-follicular': {
    partner: ["Book something out of the ordinary.", "Bring the big idea now.", "Say yes to the spontaneous version.", "Somewhere loud and good, not quiet and safe."],
    friend:  ["Good week to bring her the big idea.", "She's up for the ambitious version of the plan.", "Somewhere with people and noise will land well.", "Ask her the thing you've been putting off asking."],
    family:  ["She's on form. Good week for the difficult conversation if there is one.", "Ask her the favour now.", "Good week to get her to a family thing.", "She'll have the energy for people this week."],
    other:   ["She's sharp this week. Good time for the real conversation.", "Bring the ambitious version.", "Good week to ask her the difficult question.", "She has the energy for it now."]
  },
  'ovulation': {
    partner: ["Take the good evening you've been saving.", "Be present rather than busy.", "Say the nice thing out loud.", "Go out, and stay out a bit later than sensible."],
    friend:  ["Best week of her month to get her out of the house.", "She's on good form. Enjoy it rather than analysing it.", "Say the nice thing out loud.", "Good time to introduce her to people."],
    family:  ["She's at her most sociable. Good week for a get-together.", "Catch her this week if you want her at her best.", "Say the appreciative thing out loud.", "Good week to ask her over."],
    other:   ["Best week of her month. Make use of it.", "She's on form and easy to be around.", "Good time to ask for her input.", "Say the appreciative thing."]
  },
  'early-luteal': {
    partner: ["Cook something instead of going out.", "Long conversation, low stakes.", "Suggest the sofa version of the plan.", "Quality time beats a big night."],
    friend:  ["A long conversation will land better than a big night.", "Suggest the quieter version of the plan.", "Good week for one to one rather than a group.", "Low stakes, no logistics."],
    family:  ["A phone call will suit her better than an event.", "Keep it small and unhurried.", "Good week for one to one, not a gathering.", "No big plans, but she's good company."],
    other:   ["Steady week. Nothing special needed.", "Keep it straightforward.", "Good week for focused work rather than big occasions.", "She's fine, just less outgoing."]
  },
  'mid-luteal': {
    partner: ["Bring food. Genuinely, just bring food.", "Lower the bar on plans and don't mention it.", "Let her cancel without a negotiation.", "Comfort over novelty this week."],
    friend:  ["Let her cancel without a negotiation.", "Lower the bar on plans and don't mention it.", "Comfort over novelty this week.", "Bring snacks if you're seeing her."],
    family:  ["Don't take a declined invitation personally.", "Keep expectations low and say nothing about it.", "She's tired. Let her be tired without a conversation about it.", "Feed her if she's visiting."],
    other:   ["Don't stack anything extra on her this week.", "Keep the ask small.", "She's running low. Deadlines will feel heavier than usual.", "Comfort over novelty."]
  },
  'late-luteal': {
    partner: ["Don't fix it. Sit with it.", "Take a chore off her without announcing it.", "Skip the big conversation, it will keep.", "Chocolate, patience, and low expectations."],
    friend:  ["Don't fix it. Just listen.", "Skip the big conversation, it will keep.", "If she's short with you, it isn't about you.", "Low expectations and no pressure to be fun."],
    family:  ["If she's short, let it go. It isn't about you.", "Not the week for the difficult family conversation.", "Don't ask if she's alright in front of everyone.", "Advice is not wanted. Patience is."],
    other:   ["Not the week to spring something on her.", "If she's short, it isn't personal.", "Keep demands low and don't comment on it.", "Patience costs you nothing this week."]
  }
};
