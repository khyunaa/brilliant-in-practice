/* Work detail content (12.16 — BOLT from the 'bolt' Figma board; 12.15 — TOKY · flAsk from the 2026 portfolio PDF and the '인턴지원 포폴' Figma). English, first person.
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
   img     fit (phone | phone n3 | phone n4 | narrow | — ), cols, head, imgs [[file, caption]]
   track   head, items [[title, sub, done]]
   icons   rows [{ k, items: [[file, label]] }]
   qmenu   fixed, items [[file, label, note]]
   list    head, items [...] */
window.BIP_CASES = {
  BOLT: {
    about: 'BOLT (Boundless Operational Livestock Technology) is a vehicle-mounted field-care system for large-animal vets who visit Hanwoo cattle farms. The car brings out the care modules a case needs, and an autonomous mobility base that doubles as a work surface carries them to the animal’s side. Around the hardware, two apps connect the vet and the farmer from before the visit to the follow-up care.',
    timeline: 'Capstone design · 2026', team: 'Team of two', tools: 'Rhino · Figma',
    did: [
      'Ran field research on Hanwoo farms with vets, farmers and inseminators, and synthesised it into 14 pain points.',
      'Researched cold-chain equipment, drug requirements and restraint hardware, and checked that the system fits in a large car’s boot.',
      'Drew the AI system architecture, and wrote the story and scripts for the final presentation.'
    ],
    cover: 'bolt/cover.jpg', coverAlt: 'The BOLT mobility base carrying two care modules across a cattle farm at sunset',
    glance: {
      problem: 'Large-animal vets diagnose and treat alone in the barn, carrying the equipment, the decisions and the physical load themselves.',
      solution: 'A system built into the vet’s car that prepares the right modules before arrival, brings them to the animal and closes the care loop afterwards.',
      outcome: 'An autonomous mobility base, 14 care modules, an automated central deck, and apps for the farmer and the vet.'
    },
    cs: [
      { key: 'context', label: 'Context', title: 'Doctors who work outside the hospital',
        intro: 'Large-animal vets treat cattle, horses, pigs and sheep, and look after the health, productivity and disease control of whole farms, not just single animals. They work in barns and fields rather than clinics, making quick calls with limited equipment in conditions no one controls.',
        blocks: [
          { t: 'stats', items: [['3', 'regions of Hanwoo farms visited: Gyeongbuk, Jeonnam and Gangwon'], ['14', 'pain points from the research synthesis'], ['67%', 'of large-animal vets have been injured at work']] },
          { t: 'steps', head: 'Research process', items: [
            ['Desk research', 'Literature, digital ethnography and technology benchmarking, to map care by species and the shortage of vets.'],
            ['Hypotheses', 'Emergency calls and routine visits split into stages, with a pain-point hypothesis for each, to design the field study.'],
            ['Field research', 'In-depth interviews and shadowing on farms with vets, an industrial-animal clinical professor, farmers and inseminators.'],
            ['Synthesis', 'Utterance coding, sentiment analysis and co-occurrence maps, clustered in an affinity diagram into 14 pain points.']] }
        ] },
      { key: 'problem', label: 'Problem', title: 'Care that rests on one person’s memory and strength',
        intro: 'Today, deciding what to bring, carrying it and finding it on site all depend on the vet’s memory and stamina. The most precise medical calls are made in the most basic conditions, and one missing item means stopping the treatment and walking back to the car.',
        blocks: [
          { t: 'cards', cols: 3, head: 'Three challenges in the AS-IS workflow', items: [
            ['01', 'Information lost in phone calls', 'Requests and handovers travel by word of mouth, so details about the animal and the case go missing before the vet arrives.'],
            ['02', 'No assistant, all the physical load', 'With no one to help, the vet carries the kit and handles the animal alone. Better tools alone don’t fix that.'],
            ['03', 'Non-standard sites, wasted trips', 'Every barn is laid out differently, so the vet goes back and forth between the car and the animal.']] }
        ] },
      { key: 'solution', label: 'Solution', title: 'A field-care system that rides in the car',
        intro: 'BOLT is built into the vet’s car. It prepares the care before arrival, brings what is needed within the vet’s reach, and turns what was used into records for the follow-up.',
        blocks: [
          { t: 'cards', cols: 3, items: [
            ['01', 'Prepare before arrival', 'Preparation starts before the visit, from what the farmer has shared.'],
            ['02', 'Reduce field friction', 'The supplies come to the vet, not the other way round.'],
            ['03', 'Close the care loop', 'What was used carries on into the follow-up care.']] },
          { t: 'img', imgs: [['bolt/system.jpg', 'The system: care modules racked in the boot, a central deck and ramp, and the mobility base that carries modules to the animal.']] }
        ] },
      { key: 'mobility', label: 'Mobility', title: 'Mobility base: a work surface that drives itself',
        intro: 'The mobility base takes the modules coming down from the central deck and drives them to the treatment spot. It reads each module’s size, and the omni-wheels in its top line the module up and lock it in place, so it can carry several at once. At the animal’s side it raises its top to working height, and if something runs out mid-surgery, it can fetch the right module on its own.',
        blocks: [
          { t: 'img', imgs: [['bolt/base-top.jpg', 'Each module is placed by its size; the omni-wheel top moves it into position.']] },
          { t: 'img', imgs: [['bolt/modes.jpg', 'Mobility mode keeps the top low for driving; workstation mode lifts it to working height.']] }
        ] },
      { key: 'modules', label: 'Modules', title: '14 care modules and a deck that hands them out',
        intro: 'Care modules are made for large-animal work and picked by procedure: five common modules (C1–C5) and nine procedure modules (P1–P9), such as obstetrics. Translucent panels show what is inside without opening them, and the bottom tray doubles as the carrying base, so nothing has to be repacked.',
        blocks: [
          { t: 'cards', cols: 3, items: [
            ['C1–C5', 'Common modules', 'The basic supplies every visit needs.'],
            ['P1–P9', 'Procedure modules', 'Kits for specific procedures, such as P1 Obstetrics.'],
            ['VOICE', 'Hands-free records', 'When both hands are busy, a voice interface looks up the animal’s record and saves spoken notes.']] },
          { t: 'img', imgs: [['bolt/deck.jpg', 'The central deck: modules in three-tier racks on either side of a central lane.']] },
          { t: 'steps', head: 'Only approved modules leave the car', items: [
            ['Approve', 'The vet approves the module in the app.'],
            ['Retrieve', 'The deck rises to that rack, and a belt in the cell floor pushes the module onto it.'],
            ['Align', 'The omni-wheel deck turns the module toward the ramp.'],
            ['Release', 'The deck lowers and the ramp sends the module out, with no lifting by hand.']] }
        ] },
      { key: 'service', label: 'Service', title: 'One loop between the farmer and the vet',
        intro: 'BOLT ties the farmer’s request, the vet’s preparation, the equipment on site and the follow-up into one flow. The vet prepares from the symptoms and treatments the farmer has shared, calls up the modules with the right drugs and tools on site, and afterwards both share the care schedule and how the animal is doing.',
        blocks: [
          { t: 'steps', items: [
            ['Before: a case-based checklist', 'From the animal and the farm, the vet checks which modules and supplies the case needs.'],
            ['During: store, carry and use', 'Supplies stay organised in the car, and only the modules the case needs come out.'],
            ['After: return and restock', 'Used supplies are returned and refilled, and the record links to the follow-up and the next visit.']] },
          { t: 'img', fit: 'narrow', imgs: [['bolt/loop.jpg', 'BOLT between the farmer app and the vet dashboard.']] },
          { t: 'img', fit: 'duo', imgs: [
            ['bolt/farmer-app.webm', 'Farmer app prototype: the farm’s pens at a glance, a visit request with the symptoms recorded by voice, and each case as it moves along.', '', 640, 1386],
            ['bolt/vet-dashboard.webm', 'Vet dashboard prototype: a briefing before each farm visit with the recommended modules, and each animal’s case as a timeline of records and the modules used.', '', 1600, 1080]] }
        ] }
    ]
  },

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
            ['axiis/s-dash.jpg', '4 — The dashboard keeps the record, risk summary and follow-ups after the job.']] }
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
  },

  /* 12.15 — from the team's 'repicka' Figma file: final screens (the '목업용' mock-up frames, the latest
     PICK · chat sections) and the launch posters, not the QA screenshots or reference captures. */
  Repicka: {
    about: 'Repicka is a marketplace where Korea University students rent or buy replica jerseys from each other — for the Ipselenti festival, the Korea–Yonsei games and every match in between. A listing can show a rental fee, a deposit and a sale price; a PICK in the chat settles the dates, the place and the price, and the app follows the deal through to a review.',
    team: 'DevKor', role: 'Product Designer',
    did: [
      'Designed the core flows — listing, search, product pages, chat and PICK — for renting and selling replica jerseys.',
      'Shaped PICK, a card in the chat that holds the dates, places and price, so a deal is agreed in one place.',
      'Built the dark, orange-accented UI kit and made the launch posters and banners.'
    ],
    cover: 'repicka/cover.jpg', coverAlt: 'Repicka launch poster: the home feed and a jersey listing on two phones, with the line “From Ipselenti to the Korea–Yonsei games, rent your replica at Repicka”',
    glance: {
      problem: 'A replica jersey matters for a few big days a year, and there was no easy way to borrow one from another student.',
      solution: 'A student marketplace to rent or buy replicas, with PICK to agree the dates, place and price inside the chat.',
      outcome: 'An app with listing, search, chat, PICK, trade-day reminders, reviews and reports, launched in 2025.'
    },
    cs: [
      { key: 'idea', label: 'Idea', title: 'A replica for the days that matter',
        intro: 'At Korea University, replica jerseys come out for a few big days — the Ipselenti festival and the Korea–Yonsei games. Repicka lets students rent one for the day, or buy one, from each other.',
        blocks: [
          { t: 'cards', items: [
            ['RENT', 'Rent it for the day', 'A listing can show a daily rental fee and a deposit.'],
            ['SELL', 'Or sell it on', 'The same listing can carry a sale price too — rent, sell, or both.'],
            ['TRUST', 'Students only', 'A school-verification badge shows who you are dealing with.']] }
        ] },
      { key: 'find', label: 'Find', title: 'Built around jerseys, not general goods',
        intro: 'Home leads with curated banners and sports — football, baseball, basketball, rugby, ice hockey, vintage. Search filters follow what matters when choosing a jersey: rent or buy, sport, size, colour, price, condition and how to trade, plus the dates you need it.',
        blocks: [
          { t: 'img', fit: 'phone n3', imgs: [
            ['repicka/home.webp', 'Home: a curated banner, sports and the newest listings.'],
            ['repicka/search.webp', 'Search with filters, sorting and the dates you need it.'],
            ['repicka/detail.webp', 'A listing: rental fee and deposit, then chat or pick the dates.']] }
        ] },
      { key: 'list', label: 'List', title: 'Listing a jersey, one choice at a time',
        intro: 'Putting a jersey up is split into short steps, one decision per screen. Leaving halfway warns first that the progress won’t be saved.',
        blocks: [
          { t: 'steps', items: [
            ['What and how', 'Rent, sell or both; then the kind of jersey — football, basketball, baseball, hockey, a varsity jacket or custom-made.'],
            ['Tags and trade', 'Size and colour as tags; meet in person, send it by post, or offer both.'],
            ['Photos and price', 'Up to six photos, a title and a description; a rental fee, deposit and sale price, each under ₩1,000,000.']] }
        ] },
      { key: 'pick', label: 'PICK', title: 'PICK: settling the deal inside the chat',
        intro: 'Renting means agreeing on dates, places and money. Instead of scattering that across messages, a PICK gathers it into one card that lives in the chat.',
        blocks: [
          { t: 'steps', items: [
            ['Create', 'From a listing, set the dates, where to hand it over and return it, or a shipping date — and suggest a price if haggling is allowed.'],
            ['Send', 'The PICK arrives in the chat as a card both people can open.'],
            ['Accept or edit', 'The other person checks the period, places and total, then accepts, declines or edits it.'],
            ['Trade and review', 'On the day, the app reminds both people of the deal; afterwards, each can leave a review.']] },
          { t: 'img', fit: 'phone n3', imgs: [
            ['repicka/pick-create.webp', 'Creating a PICK: places, dates and a suggested price.'],
            ['repicka/chat.webp', 'The PICK arrives in the chat as a card.'],
            ['repicka/pick-accept.webp', 'Checking the request, then accepting or declining it.']] },
          { t: 'cards', items: [
            ['PRIVACY', 'No address in the form', 'For delivery, a PICK doesn’t ask for a name, phone number or address. Before a deal is confirmed, a note asks people to share them in the chat.'],
            ['CARE', 'Leaving mid-rental', 'Leaving a chat while a rental is still running shows a warning first.']] }
        ] },
      { key: 'launch', label: 'Launch', title: '“From Ipselenti to the Korea–Yonsei games”',
        intro: 'For the launch, the posters and banners carried one line: from Ipselenti to the Korea–Yonsei games, rent your replica at Repicka. The orange asterisk logo, soft 3D clothing objects and the app’s own screens set the dark, orange-accented look.',
        blocks: [
          { t: 'img', imgs: [['repicka/poster.jpg', 'A launch poster.']] }
        ] }
    ]
  },

  /* 12.16 — VERi, from the '베리 서비스' Figma (LZr8SVemwmky1vZ7zYogI9). Screens only from its 'Page 11' page (1206:2627);
     story from its onboarding, splash, feature-plan and to-do pages. Year, team and role to confirm.
     12.16 41차: images in two sections only (Shelf · Reading card); cover from the '베리 마케팅 컨텐츠' post 186:3489.
     12.16 42차: four screens in each of the two (no loading screen, shelf as a list only). */
  VERi: {
    about: 'VERi is a reading app for keeping the sentences you want to remember. The books you are reading and the ones you have finished sit on one shelf. Photograph a page and the app reads the text for you, so a sentence becomes a reading card: filed under its book, kept to yourself or shared with other readers. Its line: “Harvest your own sentences.”',
    role: 'UI Design · Planning', tools: 'Figma',
    did: [
      'Planned the service and designed the app, from onboarding and home to the shelf, reading cards and community.',
      'Put the reading card at the centre of onboarding, as the feature that sets VERi apart.',
      'Worked out how privacy works between a book and its cards, and designed the flow from a photo to a shared card.'
    ],
    cover: 'veri/cover.jpg', coverAlt: 'A VERi marketing post: “See the sentences other people harvested”, above reading cards shared by other readers',
    glance: {
      problem: 'Keeping a sentence from a book means typing it out, and the note ends up apart from the book it came from.',
      solution: 'Photograph the page; text recognition turns the sentence into a reading card that lives with its book and can be shared.',
      outcome: 'An app with a shelf, reading cards made from photos, privacy by book and by card, and sharing to the community and Instagram.'
    },
    cs: [
      { key: 'concept', label: 'Concept', title: 'Read. Record. Share.',
        intro: 'VERi is built around one habit: keeping the sentences that stay with you. Onboarding makes three promises, and the rest of the app follows them.',
        blocks: [
          { t: 'cards', cols: 3, items: [
            ['READ', 'Every book in one place', 'The books you are reading and the ones you have finished, on one shelf.'],
            ['RECORD', 'Just take a photo', 'Photograph the sentence you want to keep, and text recognition types it for you.'],
            ['SHARE', 'Meet other readers’ sentences', 'Share your sentences, and find the ones other people kept.']] }
        ] },
      { key: 'shelf', label: 'Shelf', title: 'A shelf that picks up where you left off',
        intro: 'Home opens on the book you are reading, with a link to carry on, then your latest reading cards and today’s most-read books. The shelf lists every book with its rating, reading status and date, filtered, sorted and searchable; the cards tab keeps every reading card with its sentence and book.',
        blocks: [
          { t: 'img', fit: 'phone n4', imgs: [
            ['veri/home.webp', 'Home: the book you are reading, your reading cards and today’s picks.'],
            ['veri/shelf-list.webp', 'The shelf, with rating, status and the date added.'],
            ['veri/cards-list.webp', 'Reading cards: the sentence, the book and the date.'],
            ['veri/profile.webp', 'My profile, with the account settings.']] }
        ] },
      { key: 'card', label: 'Reading card', title: 'From a photo to a reading card',
        intro: 'The camera sits in the middle of the tab bar. Take a photo of the page, check the text the app found, and the sentence becomes a card with the photo, a title and the book it came from.',
        blocks: [
          { t: 'steps', items: [
            ['Photograph', 'Take a photo of the page with the sentence on it.'],
            ['Check the text', 'The app reads it; tap the text box to fix anything, or retake the photo.'],
            ['Make the card', 'The sentence sits on the photo with a title and the book, ready to save or share to Instagram.'],
            ['Choose who sees it', 'Keep the card to yourself, or open it to the community.']] },
          { t: 'img', fit: 'phone n4', imgs: [
            ['veri/ocr.webp', 'The recognised text, editable before moving on.'],
            ['veri/done.webp', 'The finished reading card.'],
            ['veri/public.webp', 'Keep it to yourself, or show it to the community.'],
            ['veri/story.webp', 'A reading card shared to an Instagram story.']] }
        ] },
      { key: 'cards', label: 'Cards', title: 'Cards that stay with their book',
        intro: 'Every reading card belongs to a book. The cards tab lists them with their sentence, book and date, and a card can go straight to an Instagram story. Privacy follows the same link between a book and its cards.',
        blocks: [
          { t: 'cards', cols: 3, head: 'Privacy, book by book', items: [
            ['LOCK A BOOK', 'Its cards lock too', 'Making a book private hides every reading card from it at once.'],
            ['OPEN IT AGAIN', 'Cards stay as they were', 'Opening the book again leaves its cards private; each card is opened on its own.'],
            ['OPEN ONE CARD', 'The book comes first', 'Opening a card from a private book asks to open the book as well.']] }
        ] },
      { key: 'community', label: 'Community', title: 'Following, not chatting',
        intro: 'The community gathers public reading cards and posts about books. It is built on following other readers and sharing by link, not on messages.',
        blocks: [
          { t: 'cards', cols: 3, items: [
            ['POSTS', 'Write about a book', 'Reviews, recommendations, new books, authors, questions and event write-ups, each tagged with a book.'],
            ['FOLLOW', 'A feed of people you follow', 'Follow other readers, see only their posts, and share profiles and posts by link.'],
            ['NO CHAT', 'Likes, not messages', 'Posts collect likes and comments; there is no chat or DM.']] }
        ] }
    ]
  },

  /* 12.15 — three Prometheus (intercollegiate AI club) projects, from each team's Figma file.
     Content follows the final demo-day panel (export page) and the final UI, not the references or early screens. */
  Nikeypoint: {
    about: 'Nikeypoint began with a familiar story: people start running to get healthier, then end up with sore knees because of how they run. You film a short clip of yourself running; the app reads your form, measures three things that describe a stride, compares them with ground truth built from expert runs, and tells you in plain words what to change.',
    team: 'Prometheus AI club · five members', role: 'UX/UI Designer',
    did: [
      'Designed the app end to end — onboarding, video upload, analysis and results.',
      'Turned the filming rules into a four-step guide before upload: 5–10 seconds, side view, one runner, running only, whole body.',
      'Designed the results: each measure on a bar against the normal range, feedback in plain words, and a button back to that moment in the video.'
    ],
    cover: 'nikeypoint/cover.jpg', coverAlt: 'Five iPhones in an isometric group showing Nikeypoint: personal details, the side-view and whole-body filming guides, results and the analysis screen',
    glance: {
      problem: 'People start running to get healthy, then hurt their knees through poor form — and nothing tells them what is wrong.',
      solution: 'Upload a short side-view clip; the app measures three running metrics and gives feedback grounded in expert runs.',
      outcome: 'One flow from video to feedback: pose analysis, three measures with overlays, and advice in plain words.'
    },
    cs: [
      { key: 'service', label: 'Service', title: 'From a short clip to feedback',
        intro: 'Nikeypoint came from a real experience: starting to run to get healthier, then feeling your knees ache because of how you run. The aim was to give runners feedback on their form, so running stays fun and lasts. The service works in four steps.',
        blocks: [
          { t: 'steps', items: [
            ['Read the video', 'You film yourself running and upload the clip. Mediapipe reads your running form from it.', 'Mediapipe'],
            ['Calculate three measures', 'From the key points Mediapipe finds, set formulas calculate overstride, vertical bounce and trunk lean.', 'Formulas'],
            ['Compare with ground truth', 'Your values are compared with ground truth built from expert videos, and an LLM gives feedback on your form.', 'LLM'],
            ['Show it on the video', 'For overstride and vertical bounce, the feedback is drawn on the video so you can see it.', 'Overlay']] }
        ] },
      { key: 'measures', label: 'Measures', title: 'Three numbers that describe a stride',
        intro: 'Each measure stands for a habit that costs runners: landing too far ahead, bouncing up and down, and leaning the wrong amount. The app judges each one against the normal range of expert runners.',
        blocks: [
          { t: 'cards', items: [
            ['OVERSTRIDE', 'Landing ahead of the body', 'How far the foot lands in front of the body’s centre of mass. The bigger it is, the harder the impact — and the higher the cost in efficiency and injury risk.'],
            ['VERTICAL BOUNCE', 'Moving up and down', 'How much the centre of mass, taken from the shoulders and hips, moves up and down. A wide bounce counts as inefficient form.'],
            ['TRUNK LEAN', 'The angle of the upper body', 'How far the upper body leans forward. A bent trunk, or a lean that is too large or too small, counts as inefficient.']] },
          { t: 'table', cls: 'tw', head: ['Measure', 'How it is calculated', 'Detail'], rows: [
            ['Overstride', 'The landing foot’s toe position minus the midpoint of the hips, divided by height.', 'Recorded only on frames where the foot lands. Dividing by height corrects for body size.'],
            ['Vertical bounce', 'The height of the point where the diagonals of the shoulder–hip quadrilateral cross.', 'If the diagonals are close to parallel, the average of the four points is used instead.'],
            ['Trunk lean', 'arctan2(Δy, |Δx|) between the shoulder and hip midpoints, in degrees.', 'Using |Δx| ignores which way the runner faces; arctan2 stays stable in every quadrant.']] }
        ] },
      { key: 'guide', label: 'Guide', title: 'Getting one good clip',
        intro: 'The analysis is only as good as the video, and there is no sign-up or login to slow people down. Before upload, a four-step guide sets the filming rules. The app then asks for a name and height — height scales overstride to the runner’s body.',
        blocks: [
          { t: 'img', fit: 'phone n3', imgs: [
            ['nikeypoint/guide-2.webp', 'Film from the side, one person at a time.'],
            ['nikeypoint/guide-4.webp', 'Show the whole body.'],
            ['nikeypoint/upload.webp', 'See a good example, then film or pick a clip from the gallery or Google Drive.']] }
        ] },
      { key: 'results', label: 'Results', title: 'Feedback you can act on',
        intro: 'Results open on the video, with the three measures underneath. Each sits on a bar against the normal range — a point for a single value, a longer bar for a range — with a button to see that moment in the video. Below, the feedback says what the number means and what to try next.',
        blocks: [
          { t: 'cards', items: [
            ['01', 'Against expert runs', 'Values are read against a normal range from expert videos — for example, 0.05 above the pro range for overstride.'],
            ['02', 'See the moment', 'An overlay shows the moments that were normal and the ones that weren’t, for each measure.'],
            ['03', 'Advice in plain words', 'For overstride: land under your body, shorten your stride by 5–10%, raise your cadence a little, and try running on the spot.']] }
        ] }
    ]
  },

  'Seongjae’s Sushi': {
    about: 'Seongjae’s Sushi is a 3D turn-based strategy game where you face an AI bot trained with reinforcement learning. It keeps the rules of Buckshot Roulette, retold as a sushi bar, and runs in Unity. The agent learned with D3QN, then sharpened its play against itself. I designed the game’s 3D look.',
    team: 'Prometheus AI club · five members', role: '3D Designer',
    did: [
      'Designed the 3D world of the game: a sushi bar where you sit across from the AI.',
      'Modelled and rendered the sushi set — shrimp, salmon, tuna, egg, a roll and salmon roe.'
    ],
    cover: 'sushi/cover.jpg', coverAlt: 'Six 3D sushi pieces — salmon roe in the middle, with shrimp, salmon, tuna, egg and a roll around it',
    glance: {
      problem: 'Buckshot Roulette runs on chance and bluffing — an AI can learn to collect points without learning to win.',
      solution: 'A D3QN agent, pre-trained on rule-based play and sharpened through self-play against a league of opponents.',
      outcome: 'Over about 10,000 test games, it beat the rule-based AI about 70% of the time.'
    },
    cs: [
      { key: 'game', label: 'Game', title: 'Buckshot Roulette, retold as a sushi bar',
        intro: 'The team set out to train an agent with reinforcement learning and put it in a game people could play against. We kept the rules of Buckshot Roulette, rebuilt them as a sushi bar, and made it a 3D turn-based strategy game in Unity.',
        blocks: [
          { t: 'flow', head: 'One turn for the agent', items: ['Observe the state', 'Read the situation', 'Act', 'Get a reward'] },
          { t: 'cards', items: [
            ['STATE', 'What the agent sees', 'Both sides’ HP, how many live and blank rounds are left and in what ratio, and the items each side holds.'],
            ['ACTION', 'What it can do', 'Shoot the opponent or itself, and decide whether to use an item.'],
            ['REWARD', 'What it is scored on', 'Winning or losing (+/−), hitting the opponent (+), getting hit (−), and using items well.']] }
        ] },
      { key: 'design', label: '3D design', title: 'Designing the sushi bar',
        intro: 'My part was the game’s look: a bright sushi bar in place of the original’s gloom, and a set of sushi modelled to belong together — soft forms, clear colours, each piece easy to tell apart at a glance.',
        blocks: [
          { t: 'img', imgs: [['sushi/set.jpg', 'The sushi set — shrimp, salmon, tuna, egg, a roll and salmon roe.']] },
          { t: 'img', imgs: [['sushi/scene.jpg', 'The sushi bar scene, as it appears on the demo-day panel.']] }
        ] },
      { key: 'agent', label: 'Agent', title: 'D3QN: two fixes to plain DQN',
        intro: 'The agent uses D3QN, which adds two ideas to the basic DQN algorithm. Together they help it find the best move in a game where luck plays a large part — and tell a wrong choice from plain bad luck.',
        blocks: [
          { t: 'cards', cols: 2, items: [
            ['01', 'Double DQN — cross-checking', 'Plain DQN uses one network. Double DQN uses two that check each other, which stops it overestimating moves and makes it more precise.'],
            ['02', 'Dueling network — situation and action apart', 'It judges two things separately: how good the situation is (value), and how much better one action is than the others (advantage).']] }
        ] },
      { key: 'training', label: 'Training', title: 'Training it to win, not to farm points',
        intro: 'Rewards went up while the real win rate didn’t: the agent settled for using items to collect points. Two methods and a self-play set-up pushed it back toward winning.',
        blocks: [
          { t: 'table', cls: 'tw', head: ['Method', 'Problem', 'What we did', 'Effect'], rows: [
            ['Behavioural cloning pre-training', 'Rewards rose and levelled off, but the win rate didn’t climb.', 'Before training, the agent learned from a rule-based AI’s moves, so its Q-function started from expert patterns.', 'Less time wasted exploring at the start, and steadier convergence toward winning play.'],
            ['Trend-based dynamic exploration', 'It chased rewards instead of wins — reward hacking and local optima.', 'The win rate was checked at checkpoints during training; when it trended down, exploration was raised for a while.', 'It broke out of stalled, inefficient strategies.']] },
          { t: 'cards', cols: 2, head: 'Self-play — learning by playing itself', items: [
            ['PROBLEM', '“Who am I?”', 'Early on, the agent couldn’t tell whether it moved first or second and shot itself. One model, but the red and blue sides saw the game differently.'],
            ['FIX', 'Always the protagonist', 'A shared viewpoint: whichever side it plays, the agent sees itself as the protagonist.']] },
          { t: 'stats', head: 'League training — who it plays against', items: [
            ['80%', 'Its current self — to learn the newest strategy'],
            ['10%', 'Its past selves — to stay ready for old mistakes and odd moves'],
            ['10%', 'The veteran, a rule-based AI — to keep the basics']] }
        ] },
      { key: 'result', label: 'Result', title: 'About 70% against the rule-based AI',
        intro: 'Over 10,000 training games, the average score rose about five times, from 20–30 to 140–150. Exploration started at 20% random moves and fell to 4%, so the agent leaned more and more on what it had learned. In about 10,000 test games, it beat the rule-based AI about 70% of the time.',
        blocks: [
          { t: 'stats', items: [
            ['~70%', 'Win rate against the rule-based AI, over about 10,000 test games'],
            ['5×', 'Average score over 10,000 training games, from about 20–30 to 140–150'],
            ['0.20 → 0.04', 'Exploration rate (ε), lowered as it learned']] },
          { t: 'img', cols: 2, imgs: [
            ['sushi/score.png', 'Training score — each game, and the 100-game moving average.'],
            ['sushi/epsilon.png', 'Exploration rate (ε) over 10,000 games.']] }
        ] }
    ]
  },

  Foodragon: {
    about: 'Foodragon starts from a simple idea: you can’t undo the meal you just had, but you can balance the next one. Take a photo of what you’re eating; it recognises the food, recommends what to eat next in the category you choose, and explains how the two work together — what you gain, and what you might still be missing.',
    team: 'Prometheus AI club · five members', role: 'UX/UI Designer',
    did: [
      'Designed the service flow in five steps — history, photo, preferred category, recommendations, pairing grade.',
      'Set the UI concept, fresh and trustworthy: dark screens with a green accent, and an icon for each food category.',
      'Designed the screens from the camera to the final grade, including the nutrient comparison charts.'
    ],
    cover: 'foodragon/cover.jpg', coverAlt: 'Five iPhones in an isometric group showing Foodragon: the camera, the pairing grade, the recognised dish, category choice and food details',
    glance: {
      problem: 'Most health services focus on long-term tracking, so they don’t say what to eat right now — after a meal you can’t take back.',
      solution: 'Photograph your meal; YOLOv8 recognises it, an LLM recommends the next dish, and GraphRAG explains what the pairing does.',
      outcome: 'Food detection reached 0.993 mAP after tuning, on a dataset grown about nine times by automatic labelling.'
    },
    cs: [
      { key: 'problem', label: 'Problem', title: '“I already ate it. Now what?”',
        intro: 'Foodragon began with the thought that the last meal is done, so at least the next one can be more balanced. Instead of regretting what you ate, it points your next choice in a better direction.',
        blocks: [
          { t: 'cards', cols: 2, items: [
            ['RIGHT NOW', 'A fix you can act on today', 'Most health services focus on long-term care and don’t say what to eat next. Foodragon suggests what to eat now to make up for it.'],
            ['PERSONAL', 'Explained by nutrient', 'Nutrient units are hard to read. Foodragon fits them to you and explains the meal in detail.']] }
        ] },
      { key: 'flow', label: 'Flow', title: 'One touch to a nutrient analysis',
        intro: 'The goal was to cut the steps between a meal and its analysis, so looking after your diet takes almost no effort.',
        blocks: [
          { t: 'steps', items: [
            ['History', 'See your earlier meals.'],
            ['Photo', 'Take or upload a photo of the meal.'],
            ['Category', 'Choose the category you want next.'],
            ['Recommendations', 'Check the nutrients of the foods it suggests.'],
            ['Pairing grade', 'See how well your meal and the chosen food go together.']] },
          { t: 'img', fit: 'phone n4', imgs: [
            ['foodragon/confirm.webp', 'The dish is recognised and named — step 1 of 5.'],
            ['foodragon/category.webp', 'Pick a category: rice, soup, Western, noodles, side dishes or dessert.'],
            ['foodragon/detail.webp', 'Carbohydrate, protein and fat before and after the pairing, and what it makes up for.'],
            ['foodragon/grade.webp', 'The pairing grade, on a scale from −15 to 40.']] }
        ] },
      { key: 'concept', label: 'UI concept', title: 'Fresh, and worth trusting',
        intro: 'A modern style meant to feel both fresh and trustworthy: green as the accent for a friendly, healthy image, on a dark, polished base for the confidence of an AI service.',
        blocks: [
          { t: 'cards', cols: 2, items: [
            ['COLOUR', 'Green on dark', 'One bright green for actions, progress and charts; greys for everything else, so the numbers stand out.'],
            ['ICONS', 'One per category', 'Rice, soup, Western, noodles, side dishes and dessert each have a small icon, used in the choice chips and the lists.']] }
        ] },
      { key: 'system', label: 'System', title: 'Three models behind one photo',
        intro: 'Behind the screens, a photo goes through three stages: recognising the food, recommending what to eat next, and diagnosing the pair.',
        blocks: [
          { t: 'steps', items: [
            ['Recognise the food', 'When you photograph a meal, the YOLOv8 object detector works out what the food is.', 'YOLOv8'],
            ['Recommend the next dish', 'It looks up carbohydrate, protein, fat and serving size in the nutrient database, adds your preferences to the prompt, and the LLM picks the best next food.', 'LLM'],
            ['Diagnose the pair', 'For both foods, GraphRAG lets the LLM explain their effects, what eating too much can cause, and what a shortfall might lead to.', 'GraphRAG']] },
          { t: 'cards', cols: 2, items: [
            ['RICH OR LACKING', 'By daily value', 'Each nutrient is measured as a share of the daily value: 20% or more counts as rich, 5% or less as lacking.'],
            ['GRAPH DB', 'Three kinds of links', 'Each nutrient links to its benefits (good_effect), the downsides of too much (side_effect) and the effects of too little (lack_effect).']] }
        ] },
      { key: 'data', label: 'Data', title: 'From 10,000 labelled photos to about 100,000',
        intro: 'The nutrient database holds standard names and nutrients for Korean dishes and processed foods, per 100 g and per serving. From 10,000 labelled images, the team built an automatic labelling pipeline on YOLOv8 that labelled 90,000 more — about nine times the data, without manual work.',
        blocks: [
          { t: 'stats', items: [
            ['0.993', 'mAP for food detection, after tuning YOLOv8’s hyperparameters'],
            ['~9×', 'Dataset growth from automatic labelling — 10,000 labelled images, 90,000 more'],
            ['67.3%', 'Accuracy of the best classifier tried; very similar Korean dishes are still hard to tell apart']] }
        ] }
    ]
  }
};
