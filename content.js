/* Hermometer v2 content library.
   Every line is first person, in her voice. Two voices: plain and between-us.
   Four phases. Eight open lines per phase per voice, plus a few partner-only lines
   about closeness, which a partner sees only when she switches them on.

   A line is either a plain string, meaning anyone can see it, or {x:'p', t:'...'},
   meaning partners only. Intimate material never leaves the partner bucket,
   whatever voice is set.

   She can switch any line off and add her own (the "Your lines" screen). A share
   link carries her choices, so a guest only ever sees what she kept.

   Rules the lines are written against, so a new one can be checked:
   - no fixed day counts, weekdays or "today": a line can show on any day of its phase
   - nothing that ranks her days ("best", "peak", "at my best")
   - nothing that tells a guest when to get something out of her
   - nothing that explains away what she says ("it's the hormones", "not myself") */

const PHASES = ['low','rising','steady','tender'];

/* Four states, down from seven. An average of typed dates cannot place a two-day
   window, so the old late-follicular and ovulation states were precision the engine
   did not have. There is deliberately no separate "high" or ovulation state: nothing
   a guest sees marks the fertile days.

   Colours are four of the seven values validated with the dataviz six-checks
   validator (the old menstruation, follicular, early-luteal and mid-luteal steps).
   Any subset of a passing set passes. Dark keeps the one deutan WARN on low vs
   rising, which is legal because each phase also has its own icon and its name in
   text. Do not hand-tune `accent` or `dark` without re-running the validator.

   The phase name is drawn in ink, never in the phase colour: three of the old
   seven failed 3:1 as text. Colour lives in the badge only.

   g1/g2 are the icon-badge gradient stops, light to dark at 160deg. Nothing
   animates. Icons are a mug, a sprout, a crescent and a leaf: no sun, no storm
   cloud, nothing that grades a day as good or bad. */
const PHASE_META = {
  'low':     { soft:'Running on low',  accent:'#AE2F4E', dark:'#E36279',
               g1:'#E36279', g2:'#AE2F4E', shadow:'174,47,78',
               icon:'<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Z"/><path d="M16 11h1.5a2.2 2.2 0 0 1 0 4.4H16"/><path d="M8.5 3.5v2.2M12.5 3.5v2.2"/>' },
  'rising':  { soft:'On the way up',   accent:'#5FAF50', dark:'#3D9A38',
               g1:'#8ED67F', g2:'#3D9A38', shadow:'61,154,56',
               icon:'<path d="M12 21V10"/><path d="M12 10c0-4 3-6 6-6 0 4-2 7-6 6Z"/>' },
  'steady':  { soft:'Steady',          accent:'#8D5FD6', dark:'#9A72E4',
               g1:'#AC8CE8', g2:'#8D5FD6', shadow:'141,95,214',
               icon:'<path d="M17 15a5 5 0 1 1-4.6-6.98A6 6 0 0 0 17 15Z"/>' },
  'tender':  { soft:'Go gently',       accent:'#A8631F', dark:'#A55D1E',
               g1:'#C68B4E', g2:'#A8631F', shadow:'168,99,31',
               icon:'<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14Z"/><path d="M5 19l8-8"/>' }
};

const TONES = {
  'plain':      { label:'Plain',      blurb:'Warm and direct. No jokes.' },
  'between-us': { label:'Between Us', blurb:'Funny and affectionate. The voice you use with people you joke with anyway.' }
};

/* Who the person is decides how far ahead they see and which asks they get. Every
   relationship starts in the Plain voice; Between Us is one tap away on the invite. */
const RELATIONSHIPS = {
  'partner': { label:'Partner',      preset:{ tone:'plain', detail:1, horizon:14 },
               blurb:'The next two weeks. The only one who can be shown lines about closeness, and only if you switch that on.' },
  'friend':  { label:'Close friend', preset:{ tone:'plain', detail:1, horizon:5 },
               blurb:'The next five days. Nothing intimate.' },
  'family':  { label:'Family',       preset:{ tone:'plain', detail:1, horizon:0 },
               blurb:'Today only, one day at a time. Nothing intimate.' }
};

/* Links made by earlier builds name phases, voices and roles that are gone. Each
   maps to the nearest thing that still exists, and always to the more careful one. */
const PHASE_ALIAS = { 'menstruation':'low', 'follicular':'rising', 'late-follicular':'rising',
                      'ovulation':'rising', 'early-luteal':'steady', 'mid-luteal':'steady',
                      'late-luteal':'tender' };
const TONE_ALIAS  = { 'curious':'plain' };
const REL_ALIAS   = { 'other':'family' };
const canonPhase = p => PHASE_META[p] ? p : (PHASE_ALIAS[p] || 'steady');
const canonTone  = t => TONES[t] ? t : (TONE_ALIAS[t] || 'plain');
const canonRel   = r => RELATIONSHIPS[r] ? r : (REL_ALIAS[r] || 'family');

const lineText = e => (typeof e === 'string') ? e : e.t;
const isPartnerOnly = e => (typeof e !== 'string') && e.x === 'p';

/* A line's id is a hash of its text, so her "off" list survives reordering and a
   reworded line simply comes back on. */
function lineId(text){
  let h = 2166136261;
  for(const c of String(text)){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

const LINES = {
  'low': {
    'plain': [
      "My period started. I'm tired in a way sleep doesn't fix, and I'd rather do less.",
      "Early in my period. Low battery, mild ache, short fuse for logistics. Gentle is the right setting.",
      "I'm bleeding and I'm wiped. If plans can move, move them. If they can't, I'll manage, just slower.",
      "First days of my period. I want warmth, quiet, and nobody asking me to decide anything.",
      "Period week. I'm slower and sorer than usual. Nothing needs fixing.",
      "I'm at the low point of my cycle. Less energy and a shorter attention span for a few days.",
      "Running low. I'd rather be warm and horizontal than anywhere else, and that's the whole update.",
      "My period's here. I'm doing less for a few days."
    ],
    'between-us': [
      "I have been colonised by my own uterus. I am not receiving visitors. I am receiving tea, blankets, and any food that is beige.",
      "Aching, and not interested in anyone's plans. Nothing personal. Bring paracetamol.",
      "I have the emotional range of a wet towel and the battery of a phone at 4%. Love you. Go away slightly.",
      "My womb is doing a controlled demolition and I have been asked to carry on as normal. I am declining.",
      "Currently a hot water bottle with opinions. The opinions are mostly about being left alone.",
      "Bleeding, bloated, and out of small talk. Back soon.",
      "My ambitions are horizontal. Don't ask what I want for dinner. Put food near me and back away.",
      "In bed with a heat pad and a grudge against my own anatomy. Visiting hours are cancelled."
    ]
  },

  'rising': {
    'plain': [
      "The worst of it has passed. Energy is coming back, and I'd like to actually do things.",
      "I'm on the way up. More patience, more capacity, more interest in leaving the house.",
      "Things feel lighter. If you've been sitting on a plan, bring it.",
      "Good stretch. I'm sleeping better and thinking straighter.",
      "Feeling good and a bit restless. Up for plans, up for people, up for something out of the ordinary.",
      "Lots of energy this week, and I'd like to spend it with people.",
      "Quick-thinking and a bit impatient with slow things. Bring me something interesting.",
      "I've got room for things again. I can take on more, and I want to.",
      { x:'p', t:"Feeling open and easy this week. Plans, people, closeness, all welcome." },
      { x:'p', t:"I've got energy this week and I'd rather spend it with you than on admin." }
    ],
    'between-us': [
      "Reanimated. I have opinions about brunch again.",
      "Back online. Energy restored, patience restored, willingness to be seen in daylight restored.",
      "I have re-entered society. Do not waste this on admin.",
      "Emerged from the cave, blinking, weirdly enthusiastic. Somebody give me a project.",
      "The horrors have receded. I am once again a person who owns shoes and leaves the house in them.",
      "Feeling suspiciously competent. This is the week I answer emails and pretend that's normal.",
      "Confident, and bored of sensible. Suggest something mildly expensive.",
      "I have entered the phase where I buy tickets to things. This is your warning and your invitation.",
      { x:'p', t:"I like you a lot this week. More than usual, and usual is high." },
      { x:'p', t:"I have energy and I would like to spend some of it on you. Make a plan with me in it." }
    ]
  },

  'steady': {
    'plain': [
      "Settled this week. Less buzz, more steadiness. Easy plans suit me.",
      "The high has levelled off. I'm content, just less outgoing.",
      "Comfortable stretch. Good for small things, less good for big crowds.",
      "Steady and unremarkable, in the good way. Nothing needed from anyone.",
      "The loud part of my month is over. This bit is quieter and honestly quite nice.",
      "Quieter week. I might be hungrier and more easily worn out than usual.",
      "Low-key stretch. I'd rather stay in than push through.",
      "Slowing down a bit. Small plans only, and I might still bail.",
      { x:'p', t:"I'd like an evening in with you and nothing planned." }
    ],
    'between-us': [
      "Coming down gently. Still nice, just less likely to dance. Cosy plans only.",
      "The party is over but the afterglow is decent. I'd like a sofa and some undivided attention.",
      "Calm, warm, and not going anywhere.",
      "Volume down, warmth up. I want takeaway and a series we have both already seen.",
      "I have used up my going-out allocation. I remain charming, indoors.",
      "Standards remain. I'm still fun, just seated.",
      "Entering hibernation. Snacks have become a personality trait. Judge quietly or not at all.",
      "I've entered my bear era. Sleeping for sport, socially unavailable."
    ]
  },

  'tender': {
    'plain': [
      "I'm in the week before my period. My energy is lower and small things land harder. Quiet plans are good. So is patience.",
      "Pre-period week. Things land harder. Being gentle with me goes further than fixing anything.",
      "A hard few days. I might be short or teary. Don't take the tone personally, and do take what I say seriously.",
      "I bruise easily this week. Low demands, and please don't take the mood personally.",
      "Everything feels louder and closer this week. Knowing why doesn't help much.",
      "Hardest few days of my month. A bit of slack would help.",
      "Short fuse, thin reserves. It eases in a few days.",
      "I'm running close to the edge this week. Kindness lands. So does quiet.",
      { x:'p', t:"I'd like to be held and not asked anything." }
    ],
    'between-us': [
      "This is the week I cry at adverts and mean it. Don't offer solutions. Do offer snacks. I'm still me, and what I say still counts.",
      "Everything is slightly too loud and slightly too much. Be on my side this week.",
      "Warning: I will cry, and then be furious about having cried. Both are scheduled. Neither is your fault.",
      "This week I am 40 percent hormones, 40 percent crisps, and 20 percent unresolved rage about something from 2019.",
      "My personality is currently held together with tape. Do not test the tape.",
      "My patience has gone home early. If I'm sharp, I mean the point and regret the tone.",
      "I am one mildly sad song away from a full collapse. Proceed gently.",
      "Small things are large this week. I know. They are still things."
    ]
  }
};

/* What she asks for, one set per relationship per phase. First person, like the
   lines: an ask from her cannot read as a manual about her, and it cannot scold.
   Nothing here tells a guest when to get something from her. */
const ASKS = {
  'low': {
    partner: ["Bring something warm and don't ask questions.", "Take one thing off my plate without being asked.", "Suggest staying in before I have to.", "Heat helps more than sympathy. A hot water bottle beats a text."],
    friend:  ["Move the plan indoors before I have to ask.", "Send me messages that don't need a reply.", "Don't read anything into a short answer this week.", "Offer to reschedule so I don't have to cancel."],
    family:  ["I know I look tired. No need to say it.", "If I'm quiet at dinner, let me be quiet.", "Practical help lands better than concern.", "A cup of tea and no questions is perfect."]
  },
  'rising': {
    partner: ["Say yes to going out.", "Make a plan that needs a bit of energy.", "Ask me about the thing I'm excited about.", "Book something out of the ordinary."],
    friend:  ["Make a plan with me.", "Ask me about the thing I've been working on.", "Suggest the outing we keep postponing.", "Somewhere with people and noise sounds good."],
    family:  ["Call me for a proper catch-up.", "I'd like to see people this week. Ask me over.", "Tell me your news. I've got the attention for it.", "Let's plan something."]
  },
  'steady': {
    partner: ["Cook something instead of going out.", "Long conversation, low stakes.", "Suggest the sofa version of the plan.", "Let me cancel without a negotiation."],
    friend:  ["Suggest the quieter version of the plan.", "One to one suits me better than a group this week.", "Let me cancel without a negotiation.", "Come round rather than going out."],
    family:  ["A phone call suits me better than an event.", "Keep it small and unhurried.", "Don't take a declined invitation personally.", "If I'm tired, let me be tired."]
  },
  'tender': {
    partner: ["Don't fix it. Sit with me.", "Take a chore off me without announcing it.", "Hear me out, even if my tone is off.", "Patience, and something sweet."],
    friend:  ["Don't fix it. Just listen.", "If I'm short with you, give me a day.", "No pressure to be fun, please.", "Check in, and don't expect a long reply."],
    family:  ["If I'm short, let it go this once.", "Don't ask if I'm alright in front of everyone.", "I'd rather have patience than advice this week.", "Keep plans optional."]
  }
};
