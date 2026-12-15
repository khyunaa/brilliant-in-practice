/* Work detail content (12.15 — TOKY · flAsk from the 2026 portfolio PDF and the '인턴지원 포폴' Figma). English, first person.
   data.js merges this into works by name. The detail page draws only what is here (site.js renderProject).
   Sections: { key, label, title, intro, blocks: [...] } — block types:
   chain   items [[kicker, text]]                       cause → cause, the last one highlighted
   cards   cols, head, items [[kicker, title, text]]
   steps   head, items [[title, text, tag]]             numbered
   ins     k, q, s                                       one-line insight
   stats   items [[value, label]]
   compare items [{ k, title, flow: [...], pts: [...], on }]
   table   cls, head [...], rows [[...]], hi (row index)
   trade   nodes [[name, sub] ×3], links [[left→centre, back], [right→centre, back]]
   flow    items [...]
   img     fit (phone | narrow | — ), cols, head, imgs [[file, caption]]
   track   head, items [[title, sub, done]]
   icons   rows [{ k, items: [[file, label]] }]
   qmenu   fixed, items [[file, label, note]]
   list    head, items [...] */
window.BIP_CASES = {
  AXIIS: {
    about: 'AXIIS is a remote collaboration platform that brings a distant expert’s eyes and hands to the site. A video call carries words and screens; AXIIS carries action. Through VR and controllers, the expert connects to a robot on site to look around, reach the object and step in — so the expert doesn’t have to travel for the work to arrive.',
    team: 'Team of four', tools: 'Rhino · Midjourney · Figma',
    did: [
      'Researched teleoperation systems and haptic gloves, and built the aviation-maintenance scenario from field research.',
      'Explored controller forms — capsule, pistol grip, exoskeleton glove — and planned the Rhino surfacing.',
      'Built a tool that turns field-work videos into a data matrix, and wrote the story and scripts for the final presentation.'
    ],
    cover: 'axiis/cover.jpg', coverAlt: 'The AXIIS robot raising its hand in front of a blue gradient and the AXIIS wordmark',
    glance: {
      problem: 'Experts can join from anywhere, but their hands can’t. A fault on site waits until someone travels in.',
      solution: 'A robot on site that becomes the remote expert’s eyes and hands — with swappable tools, VR controls and an AI service around the job.',
      outcome: 'A modular system of robot, end-effectors, controllers and service, shown through an aviation-maintenance scenario.'
    },
    cs: [
      { key: 'problem', label: 'Problem', title: 'Some problems can only be fixed on site',
        intro: 'Before a flight, a fault turns up in an engine’s wiring. The technicians can see it, but fixing it needs an expert who knows the aircraft — and that expert is on another continent. Until they arrive, the plane stays on the ground and every later schedule slips.',
        blocks: [
          { t: 'img', imgs: [['axiis/tasks.jpg', 'Work that still needs someone on site — diagnosing an engine, inspecting landing gear, handling a sample, guiding a technician.']] },
          { t: 'cards', cols: 2, items: [
            ['01', 'Calls carry words, not hands', 'Video calls and messengers share knowledge and judgement, but can’t look closely, touch or act on site.'],
            ['02', 'So someone has to move', 'Either the expert travels in, or the worker on site carries out instructions from afar — slow, and limited to what can be explained.']] },
          { t: 'ins', k: 'OPPORTUNITY', q: 'Move the action, not the person — bring the expert’s eyes and hands to the site.', s: 'Remote collaboration already shares knowledge. AXIIS sets out to share the work itself.' }
        ] },
      { key: 'concept', label: 'Concept', title: 'Working together without sharing a room',
        intro: 'The moment a remote expert connects, the robot on site becomes their eyes and hands. They look through VR, move the robot with controllers and join the work — sharing the situation with the team on site, deciding together and solving the problem with real actions.',
        blocks: [
          { t: 'img', imgs: [['axiis/keyvisual.jpg', 'Key message — Anywhere you are, work beyond distance.']] },
          { t: 'cards', cols: 3, head: 'One axis between people and sites — three values behind the brand', items: [
            ['PRESENCE', 'Feel present on site', 'The remote expert is seen and felt by the people working next to the robot.'],
            ['CONTINUITY', 'Keep the context unbroken', 'What happened before, during and after the job stays connected.'],
            ['ACTION', 'Turn talk into action', 'Communication goes on into physical work, not just advice.']] },
          { t: 'img', imgs: [['axiis/wordmark.jpg', 'The wordmark — separate people and sites joined on one axis.']] }
        ] },
      { key: 'system', label: 'System', title: 'One modular language: robot, end-effector, controller, service',
        intro: 'AXIIS is made of four parts that work as one modular system. People set up the robot and tools for their site, and choose how to control it by how hard the task is and how closely they need to step in.',
        blocks: [
          { t: 'cards', cols: 4, items: [
            ['01', 'Robot', 'Does the physical work on site.'],
            ['02', 'End-effector', 'Swapped to fit each task.'],
            ['03', 'Controller', 'Carries the expert’s movements, matched to the level of intervention.'],
            ['04', 'Service', 'Connects the job, from spotting a problem to sharing the result.']] },
          { t: 'img', imgs: [['axiis/hangar.jpg', 'On site — the robot working alongside technicians in a hangar.']] }
        ] },
      { key: 'robot', label: 'Robot', title: 'The expert’s hands, arriving on site',
        intro: 'AXIIS Robot lets a remote expert sense the space, check objects and step in physically, as if they were there. A head camera, two precise hands and an autonomous mobile base move as one body.',
        blocks: [
          { t: 'img', imgs: [['axiis/robot.jpg', 'AXIIS Robot — the physical operator.']] },
          { t: 'img', cols: 2, imgs: [
            ['axiis/hands.jpg', 'Hands — a dedicated controller tracks each finger and maps the movement 1:1 to the robot hand.'],
            ['axiis/head.jpg', 'Head display — shows who has connected, and whether the robot is waiting, connected or charging.'],
            ['axiis/arms.jpg', 'Arms — joints from shoulder to wrist allow a wide range of working poses.'],
            ['axiis/base.jpg', 'Mobility base — LiDAR on four corners, status lights and suspension for steady driving.']] },
          { t: 'img', imgs: [['axiis/effectors.jpg', 'Modular end-effectors — a precise hand, a gripper for cylindrical tools, a three-point gripper and an ultra-fine gripper.']] }
        ] },
      { key: 'service', label: 'Service', title: 'From before the connection to after the job, the context carries on',
        intro: 'Remote work doesn’t start when someone connects to the robot. It starts when a problem is found and the right expert is sought, and it goes on until the result is shared. AXIIS Service ties people, robots and tasks into that one flow — here, in an aviation-maintenance scenario.',
        blocks: [
          { t: 'steps', items: [
            ['Spot the anomaly', 'Signals from the site reach the app and dashboard in real time, with where it happened and what changed.', 'App'],
            ['Bring in the expert', 'AI gathers photos, location, robot data and the conversation, recommends an expert and translates in real time.', 'AI'],
            ['Work through the robot', 'The camera follows the head and the arms follow the hands; haptic feedback lets the expert feel resistance.', 'VR'],
            ['Keep the record', 'Before-and-after views and measurements stay on the dashboard, and AI sums up decisions for the next person.', 'Dashboard']] },
          { t: 'img', cols: 2, imgs: [
            ['axiis/s-alert.jpg', '1 — A hazard alert in the hangar, with the zone and the robot that found it.'],
            ['axiis/s-match.jpg', '2 — Asking for an expert; AI recommends one and shares what has been found so far.'],
            ['axiis/s-vr.jpg', '3 — The VR interface: switch between View, Sync and Work to look, talk and act in one place.'],
            ['axiis/s-dash.jpg', '4 — The dashboard keeps the record, risk summary and follow-ups after the job.']] },
          { t: 'ins', k: 'POINT', q: 'A remote job isn’t one connection — it’s a flow from spotting the problem to handing over the record.' }
        ] }
    ]
  },

  TOKY: {
    about: 'TOKY is a match-prediction service for the annual Korea–Yonsei games, used by more than a thousand people every year for three years. It had no data to build content on, so I set up a way to source it and turned it into player content and an admin the designer runs.',
    timeline: '2023–2025 · three seasons', team: 'DevKor', role: 'PM · Product Designer', tools: 'Figma · Amplitude · Excel',
    did: [
      'Sourced player data through partnerships with campus sports media and the KUBS broadcaster — promotion in exchange for data.',
      'Planned and designed player content: likes, profiles, achievement badges and activity points.',
      'Proposed an admin that lets the designer upload Excel data and update players without a developer.'
    ],
    cover: 'toky/cover.jpg', coverAlt: 'Five TOKY screens: home, prediction, match analysis, players and a player profile',
    glance: {
      problem: 'People predicted the score and left. There was no player data to build anything else on.',
      solution: 'A data partnership with campus media, player content built on it, and an admin the designer runs.',
      outcome: 'In the 2025 games: 37,686 page views, and 62.4% of visitors kept browsing after their first page.'
    },
    cs: [
      { key: 'problem', label: 'Problem', title: 'People predicted, then left — and there was no data to change that',
        intro: 'We ran user interviews and usability tests every year and kept fixing the screens. The one-off pattern stayed: people made their predictions and left, without getting curious about the players or the games.',
        blocks: [
          { t: 'chain', items: [['Symptom', 'People leave as soon as they finish predicting'], ['Why', 'They don’t know who is playing, or who stands out'], ['Cause', 'The app has nothing that introduces the players'], ['Root cause', 'No player data to build on — only a few photos, gathered by hand each year']] },
          { t: 'cards', cols: 2, head: 'Checking the old hypothesis: “the screens are inconvenient, so people predict and leave”', items: [
            ['01', 'The screens weren’t it', 'We fixed the screens through usability tests every year, and drop-off after predicting stayed the same.'],
            ['02', 'Prizes don’t bring people back', 'Most people came for the prize draw — once they had predicted, there was no reason to return.']] },
          { t: 'ins', k: 'KEY INSIGHT', q: 'Not a flashier screen, but a steady supply of data to build content on.', s: 'Drop-off came from missing content, not from the UI.' }
        ] },
      { key: 'data', label: 'Data', title: 'Trading promotion for player data',
        intro: 'I looked for the groups that already held player data — the two schools’ sports media (Sports KU, SISBOOMBAH), the campus broadcaster KUBS and college sports clubs — and proposed a partnership: we promote them, they share player profiles.',
        blocks: [
          { t: 'trade', nodes: [['Sports media', 'Sports KU · SISBOOMBAH'], ['TOKY', ''], ['Broadcaster', 'KUBS']], links: [['Player profiles', 'Promotion'], ['Live broadcast', 'Promotion']] },
          { t: 'steps', head: 'What I ran myself — outreach, agreement and checks', items: [
            ['Define the fields', 'Decided what the player screens needed and set it up as an Excel template.'],
            ['Pitch', 'Proposed a data partnership to the sports media, with promotion built in.'],
            ['Agree the handoff', 'Agreed with KUBS on the format for sending player data — Excel.'],
            ['Check and fix', 'Fixed missing values and format errors before the data went into the service.']] },
          { t: 'img', cols: 3, head: 'Where the partners show up — in the app and in promotion', imgs: [
            ['toky/credit-tab.jpg', 'Player tab banner — a “data from” credit for the sports media'],
            ['toky/credit-banners.jpg', 'App banners — each one links to the partner’s page'],
            ['toky/credit-poster.jpg', 'Games poster — the credit line and the partners’ social accounts']] },
          { t: 'ins', k: 'POINT', q: 'Instead of just asking for files, I designed what the partners would get back — and a few photos a year became a clean Excel dataset.' }
        ] },
      { key: 'content', label: 'Content', title: 'A reason to look up players after predicting',
        intro: 'With the data in hand, I designed likes, detailed profiles, achievement badges and activity points — so that even people new to college sports could get to know the players and come back to cheer for them.',
        blocks: [
          { t: 'cards', cols: 4, items: [
            ['01', 'Player likes', 'Photo, name and school — mark the players you cheer for.'],
            ['02', 'Detailed profile', 'Position, height and weight, and career highlights to explore.'],
            ['03', 'Achievement badges', 'Records such as top scorer, readable at a glance even without knowing college sports.'],
            ['04', 'Activity points', 'Points for likes, profile views and predictions, so browsing becomes a habit.']] },
          { t: 'img', fit: 'phone', imgs: [
            ['toky/players.webp', 'Players — the partner credit, national-team players, and every player with likes'],
            ['toky/profile.webp', 'Player profile — career highlights, profile and recent records']] }
        ] },
      { key: 'admin', label: 'Admin', title: 'Player updates without waiting for a developer',
        intro: 'More content brought a new bottleneck. Results from college championships kept coming in until just before the games, and every badge or profile change had to go through a developer. I proposed an admin the designer could run directly, so the content could keep up and stay accurate.',
        blocks: [
          { t: 'compare', items: [
            { k: 'Before · Admin v1', title: 'Working through a backend developer', flow: ['Designer', 'Request to a developer', 'Update'], pts: ['Every edit was a request to a developer', 'Players were typed in one by one'] },
            { k: 'After · Admin v2', title: 'Proposed and adopted', flow: ['Designer', 'Admin', 'Live'], pts: ['The designer edits, and it goes live at once', 'KUBS’s Excel file uploads as is, in bulk'], on: true }] },
          { t: 'img', fit: 'narrow', imgs: [['toky/admin.webp', 'The real admin, player management. It also handles scores, prediction questions, match records, likes, live URLs, prizes, chat and users.']] },
          { t: 'flow', items: ['Excel data', 'Check and fix', 'Bulk upload in the admin', 'Live in the app'] },
          { t: 'ins', k: 'RESULT', q: 'With no developer time, the designer kept player information current right up to the games.' }
        ] },
      { key: 'result', label: 'Result', title: 'People came back for the players, not the prizes',
        intro: 'During the 2025 games I followed visits in Amplitude. Page views reached 37,686, and 62.4% of visitors went on to another action after their first page.',
        blocks: [
          { t: 'stats', items: [['62.4%', 'Went on after the first page'], ['7.98', 'Pages per session, on average'], ['37,686', 'Page views during the games']] },
          { t: 'list', head: 'Why page views rose', items: ['Friends of players came to see likes and league rankings.', 'Marketing content — service guides and live prediction status — worked as promotion.'] },
          { t: 'cards', cols: 3, head: 'What I learned', items: [
            ['01', 'Buzz brings sign-ups; content keeps people', 'Pages per visit went up — a sign the content had improved.'],
            ['02', 'People return for players they know', 'Even without a reward, people came back when there was a player to cheer for.'],
            ['03', 'The edge is organised records', 'Player information gathered in one place worked better than broadcasts people can watch anywhere.']] }
        ] }
    ]
  },

  flAsk: {
    about: 'flAsk is an app for SKY students and alumni that builds on the existing posts of Gopass and of Yonsei’s and SNU’s communities. Working with Campus Friends, the team behind Gopass, I led the early planning and design: I proposed an AI topic system to fix what board-based communities get wrong, and designed the tests before launch.',
    team: '2 developers · 3 designers', role: 'PM · Product Designer', tools: 'Figma · Claude',
    did: [
      'Designed the information architecture around topics instead of boards, with AI tagging and a way to correct it (proposed).',
      'Set the rules for a trending quick menu, and built a prototype that draws its icons in the house style.',
      'Planned the checks before launch and defined an eight-step activation funnel for the beta.'
    ],
    links: [['Icon kit demo', 'https://khyunaa.github.io/flask-icon-kit/demo']],
    cover: 'flask/cover.jpg', coverAlt: 'flAsk poster: the home and community screens on two phones',
    glance: {
      problem: 'Boards keep multiplying, so people must pick one before they can write or search — and posts in the wrong board get buried or start arguments.',
      solution: 'A topic-first structure: AI suggests topics and anyone can flag a wrong one, while a quick menu and an icon tool keep up with what’s trending.',
      outcome: 'Design QA is done across 190 scenarios. The beta is designed around an eight-step activation funnel; it was delayed and hasn’t run yet.'
    },
    cs: [
      { key: 'problem', label: 'Problem', title: 'Gopass and Everytime both make you pick a board first',
        intro: 'Boards only grow over time. The more there are, the harder it gets to decide where to post and where to look.',
        blocks: [
          { t: 'table', cls: 'cmp', head: ['', 'Who adds topics', 'Writing', 'Finding'], rows: [
            ['Gopass today', 'Admins add boards', 'Pick a board → write', 'Board → list · search'],
            ['Everytime today', 'Students open boards', 'Pick a board → write', 'Board → list · search'],
            ['flAsk proposal', 'Topic tags, approved by admins', 'Write → AI suggests a topic', 'Topic menu on home → posts']], hi: 2 },
          { t: 'cards', cols: 3, head: 'What picking a board costs', items: [
            ['①', 'Unsure where to post', 'Choosing a board comes first, so writing starts late.'],
            ['②', 'Posted in the wrong board', 'A post in the wrong place never reaches the people looking for it.'],
            ['③', 'Arguments between users', 'Posts that don’t fit a board’s tone draw call-outs and fights.']] },
          { t: 'ins', k: 'DIRECTION', q: 'Take the choice off the user — let AI sort posts by topic, and design a way to fix it when the AI is wrong.', s: 'One post can sit under several topics: write right away, find by topic.' }
        ] },
      { key: 'tagging', label: 'AI tagging', title: 'Tag automatically only when the AI is sure',
        intro: 'A wrong topic buries a post and quickly costs the AI people’s trust. So before anything else, I designed how people correct it. This part is a proposal and hasn’t been built yet.',
        blocks: [
          { t: 'table', cls: 'rules', head: ['Case', 'What happens'], rows: [
            ['High confidence', 'Tagged automatically and marked “AI”; the writer can change it'],
            ['Low confidence', 'Not tagged; the writer picks from two or three suggestions'],
            ['Several topics', 'Up to two are shown'],
            ['No topic fits', 'Filed under “Other” for admins to review as a new topic'],
            ['Wrong topic spotted', 'A “wrong topic” report goes to admins, and the rules are updated']] },
          { t: 'img', fit: 'phone', imgs: [
            ['flask/tag-upload.webp', 'Low confidence on upload — the sheet says why choosing helps (1), offers two or three AI suggestions (2) and lets you pick another (3)'],
            ['flask/tag-feedback.webp', 'A wrong topic — AI topics are marked “AI” (4), and the note says your fix improves the next tagging (5)']] }
        ] },
      { key: 'menu', label: 'Quick menu', title: 'Two of six quick-menu slots follow the buzz',
        intro: 'To make the community feel alive, the home quick menu changes with what’s trending. But slots that keep moving make familiar menus hard to find, and sensitive topics could surface. So the first four stay fixed and only the last two change — once a day, to topics an admin has approved.',
        blocks: [
          { t: 'qmenu', fixed: 4, items: [['campus', 'Campus life'], ['career', 'Jobs & careers'], ['courses', 'Course registration'], ['calendar', 'Academic calendar'], ['hobby', 'Clubs', 'Existing icon'], ['exams', 'Past exams', 'New icon, approved']] },
          { t: 'cards', cols: 3, items: [
            ['SLOTS', 'Only two change', 'The first four stay put; the last two follow trends.'],
            ['CYCLE', 'Once a day', 'Swapped only at a set time.'],
            ['CRITERIA', 'Approved topics only', 'No incidents, accidents, individuals or hate.']] },
          { t: 'steps', head: 'How a trend slot changes', items: [
            ['Collect candidates', 'Gather hot topics and keep only those that meet the rules.', 'Auto'],
            ['Approve', 'Safety filter, then approval, then an icon is chosen.', 'Admin'],
            ['Show in the menu', 'If there’s no candidate, the default menu stays.', 'Live']] }
        ] },
      { key: 'icons', label: 'Icon tool', title: 'A tool that draws trend icons in the house style',
        intro: 'Trend slots have to react as topics come up. If every icon were drawn by hand, design would fall behind operations — so I built a prototype that generates icons from style rules.',
        blocks: [
          { t: 'compare', items: [
            { k: 'As is', title: 'Drawn by hand', pts: ['A designer draws a new icon every time a trend changes', 'Meanwhile the trend slot shows a default icon'] },
            { k: 'To be', title: 'Generated, checked, approved', pts: ['The designer manages only the reference icons and check rules', 'Generation and checks run on their own; the designer approves before release', 'Anything that breaks a rule is redrawn automatically'], on: true }] },
          { t: 'steps', items: [
            ['Extract rules', 'Pull colour, size and accent rules from six existing icons.', 'Auto'],
            ['Generate', 'Keyword, rules and reference icons go in; Claude draws an SVG.', 'Auto'],
            ['Check', 'Code checks six items; if one fails, it draws again.', 'Auto'],
            ['Approve', 'Check it in a quick-menu preview, then take the SVG into Figma.', 'Designer']] },
          { t: 'icons', rows: [
            { k: 'Reference icons — drawn by hand', items: [['campus', 'Campus life'], ['career', 'Jobs & careers'], ['courses', 'Course registration'], ['dating', 'Dating'], ['hobby', 'Hobbies'], ['calendar', 'Academic calendar']] },
            { k: 'Generated from the rules', items: [['exams', 'Past exams'], ['clubs', 'Clubs'], ['cafeteria', 'Cafeteria'], ['finals', 'Finals'], ['ipselenti', 'Ipselenti festival'], ['shuttle', 'Shuttle bus']] }] }
        ] },
      { key: 'validation', label: 'Validation', title: 'Eight steps from install to return, with the first post as the key action',
        intro: 'A new community comes alive only once posts pile up, so I defined the behaviours to watch in the beta as eight events. The schedule slipped, so the beta is still being designed and is planned to run.',
        blocks: [
          { t: 'track', head: 'Checks before launch', items: [['Design QA', '190 scenarios', true], ['Usability test 1', '5 people · one-on-one'], ['Revisions', 'Apply what the test found'], ['Usability test 2', '5 people · one-on-one'], ['Closed beta', '100 people · 3 weeks']] },
          { t: 'table', cls: 'funnel', head: ['Step', 'Event', 'What it tells us'], rows: [
            ['1 · Install and open', 'app_install · app_open', 'Runs without crashing'],
            ['2 · Log in with Gopass', 'login_success', 'Drop-off at sign-in'],
            ['3 · Verify school', 'univ_verified', 'Rejection and retry rates'],
            ['4 · Reach home', 'home_view', 'Onboarding completion'],
            ['5 · Open a post', 'post_view', 'View conversion'],
            ['6 · First like or save', 'post_react', 'Start of participation'],
            ['7 · First post or comment', 'post_create', 'Activation rate — the key action'],
            ['8 · Come back', 'D2 · D7 return', 'Retention']], hi: 6 },
          { t: 'cards', cols: 2, items: [
            ['01', 'Every behaviour is an event', 'From install to return, each step has an event name and a measure.'],
            ['02', 'The key action is a first post or comment', 'Writing in the main board says more about activation than views or likes.']] }
        ] }
    ]
  }
};
