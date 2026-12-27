// One thing to find in each spot. Each place opens the project itself first, its code second. The same list feeds the plain page.
const G = 'https://github.com/kkaziruk/', P = 'https://kkaziruk.github.io/';
// c: what you look at (or `spot`, a named point in the place), from: where the view stands (or `off`, measured from the spot)
// Where every door to the chess trainer leads. Its own site goes here once it is up.
export const TRAINER = P + 'chess-improvement-system/';
// act: what you are invited to do there. The project only shows itself afterwards.
export const PLACES = [
  { id: 'letter', sub: 'a letter with my name on it', zone: 'joburg', at: 'The gate', act: 'Take the letter out', name: 'The letterbox', c: [1.72, .95, -.85], r: .34, reach: 2.1, letter: true, stand: [.55, 1.7], off: [-.42, .27, 1.4],
    p: [], l: [] },
  { id: 'house', sub: 'about me', zone: 'joburg', at: 'The front door', act: 'Knock', snd: 'knock', name: 'Who lives here', spot: 'house', r: 1.35, off: [2.2, .2, 4.6], reach: 10.5,
    p: ['I’m Kaza-Zack Kazirukanyo, Zack for short. I study at the University of Notre Dame, and I build chips, robots and software.', 'This walk starts in Johannesburg and carries on through places I’ve been. Most stops hold a project, and a few are only there because I like them.'], l: [['GitHub', G.slice(0, -1)]], more: true },
  { id: 'trainer', sub: 'a chess trainer', zone: 'joburg', at: 'The bay window', act: 'Look up at the board in the window', name: 'Chess Improvement System', spot: 'bay', r: 1.15, off: [3.8, -1.05, 5.8], reach: 13.5, project: true, puzzle: 'Try a puzzle on the big board',
    p: ['Training for the part of the game with no hints: explain your plan, then see Stockfish test it.'], l: TRAINER ? [['Open the trainer', TRAINER], ['See the code', G + 'chess-improvement-system']] : [] },
  { id: 'lectures', sub: 'matches lecturers to alumni clubs', zone: 'joburg', at: 'The study', act: 'Look in at the study window', name: 'Hesburgh Lecture matching', spot: 'desk', r: .85, off: [2.6, .05, 4.1], reach: 7,
    p: ['It matches Notre Dame faculty to alumni clubs, compares several complete schedules and explains every match.'], l: [['Open the matcher', P + 'hesburgh-matching/'], ['Code', G + 'hesburgh-matching']] },
  { id: 'braai', zone: 'joburg', at: 'The fire', act: 'Sit down for lunch', name: 'Lunch is nearly ready', spot: 'pot', r: 2.2, off: [-5.4, 1.7, 5.4], reach: 9.5,
    p: ['Boerewors on the coals, a potjie that has been going since the morning, and a radio that has been on amapiano since breakfast.', 'No project here. Have a seat.'], l: [] },
  { id: 'chip', sub: 'a network chip, and a chess puzzle', zone: 'joburg', at: 'The chess court', act: 'White to move', name: 'Packet processor chip', spot: 'court', r: 3.9, off: [-2.4, 4.7, 9.6], reach: 18, court: true, stand: [-7.1, -49.4],
    p: ['It checks a network packet, then forwards, rewrites or drops it. We took it from logic to layout in 180 nm.', 'A team of three. It hasn’t been manufactured yet. That is planned for January 2027.'], l: [['Open the site', P + 'packet-processor-chip/'], ['Code', G + 'packet-processor-chip']] },
  { id: 'stones', sub: 'for Mandela', zone: 'joburg', at: 'The ridge', act: 'Walk into the ring', name: 'Twenty-seven stones', spot: 'stones', r: 3., off: [-7.2, 2.7, 6.4],
    p: ['For Nelson Mandela. One stone for each of the 27 years he spent in prison, each a little taller than the last. The ring is left open where he walked out.'], l: [] },
  { id: 'phone', sub: 'a tutor you ring up', zone: 'joburg', at: 'The telephone box', act: 'Answer the telephone', name: 'Voxa', spot: 'phone', r: 1.3, off: [-1.9, .35, 4.4], reach: 7.5, call: true,
    p: ['A tutor you reach by calling a phone number, in the language you speak. I started it with a teammate at the 2026 Hesburgh Libraries Hackathon.'], l: [['Code', G + 'voxa']] },
  { id: 'ride', sub: 'round the bay to the Gateway', zone: 'mumbai', at: 'The kerb', act: 'Hop in', name: 'Tuk-tuk ride', spot: 'ride', r: 1.6, off: [-3.6, 1.2, -4.6], reach: 8, ride: true,
    p: ['It knows the way.'], l: [] },
  { id: 'asteroids', sub: 'the arcade game, in Python', zone: 'mumbai', at: 'The arcade machine', act: 'Put in a coin', snd: 'coin', name: 'Asteroids', spot: 'arcade', r: 1.05, off: [-2.0, .3, 2.9], reach: 7,
    p: ['The arcade classic in Python. I added scoring, screen wrap and tests.'], l: [['Code', G + 'asteroids']] },
  { id: 'guardian', sub: 'a Chrome extension for prompts', zone: 'mumbai', at: 'The letter-writer’s table', act: 'Ask for a letter', snd: 'type', name: 'Prompt Guardian', spot: 'desk', r: 1.15, off: [2.7, 1.1, 2.5], reach: 7,
p: ['A Chrome extension that shows how much of the thinking a prompt hands over, then suggests one that keeps you doing the work.', 'It sits here because in Mumbai there are people who will write your letter for you, at a table on the pavement. It’s the same bargain.'], l: [['Code', G + 'prompt-guardian']] },
  { id: 'tuktuk', sub: 'follows a lane and reads signs', zone: 'mumbai', at: 'The edge of the square', act: 'Look at the little one on the stone', name: 'Tuk-tuk robot', title: 'We built a tuk-tuk', spot: 'tuk', r: .95, off: [.75, .62, 3.1], reach: 6,
    p: ['This is my autonomous auto rickshaw. It follows a lane, reads the signs at intersections, and tells you out loud what it’s doing.', 'It has about 90 printed parts, and the one on the stone is drawn from the real design files. In the final demo it needed help from a button on the turns.'], l: [['Open the site', P + 'tuktuk-robot/']] },
  { id: 'plane', zone: 'mumbai', at: 'The jetty', act: 'Climb aboard', name: 'Seaplane to Guna Yala', spot: 'plane', r: 4.2, off: [-5.6, 3.4, 11.5], fly: 'guna',
    p: ['It leaves when you do. Steer with the arrows or by dragging, or skip straight to the islands.'], l: [] },
  { id: 'shirt', sub: 'draws where it’s pressed', zone: 'guna', at: 'The washing line', act: 'Press a hand to the shirt', name: 'Tactile exercise shirt', spot: 'shirt', r: 1.0, off: [2.9, .35, 2.1], reach: 7.5,
    p: ['Two pressure grids, chest and back, read by a small microcontroller and drawn as a live heatmap.'], l: [['Open the site', P + 'tactile-shirt/'], ['Code', G + 'tactile-shirt']] },
  { id: 'scoreboard', sub: 'an Android app', zone: 'guna', at: 'The hoop', act: 'Look at the score', name: 'NCAA Scoreboard', spot: 'hoop', r: 1.7, off: [3.0, .4, 4.3], reach: 7.5,
    p: ['An Android app for college basketball scores. It keeps working without a connection.'], l: [['Code', G + 'ncaa-scoreboard-android']] },
  { id: 'hammock', zone: 'guna', at: 'The hammock', act: 'Lie down for a minute', name: 'The hammock', spot: 'next', r: 1.5, off: [-1.6, 1.0, 5.4], reach: 9,
    p: ['No project here either. When you’re ready, the plane at the short jetty goes on to Panama City.'], l: [] },
  { id: 'plane2', zone: 'guna', at: 'The short jetty', act: 'Climb aboard', name: 'Seaplane to Panama City', c: [47.4, 1.2, -111.2], r: 4.4, off: [-9.6, 2.6, -7.4], reach: 13, fly: 'panama',
    p: ['It lands below the old sea wall. Steer with the arrows or by dragging, or skip straight there.'], l: [] },
  { id: 'chairs', zone: 'panama', at: 'Two chairs under a tree', act: 'Sit down for a minute', name: 'Two chairs', title: 'Pull up a chair', spot: 'chairs', r: 1.1, off: [2.6, 1.15, 2.5], reach: 5.5, stand: [-8.6, -103.2],
    p: ['This table is being kept for a story.'], l: [] },
  { id: 'plane3', zone: 'panama', at: 'The jetty by the plaza', act: 'Climb aboard', name: 'Seaplane to Notre Dame', c: [31.5, 0, -100], r: 4.4, off: [-9.4, 3.4, 7.2], reach: 12, stand: [27.5, -104], fly: 'dome',
    p: ['It lands on the lake behind the trees. Steer with the arrows or by dragging, or skip straight there.'], l: [] },
  { id: 'foundfolio', sub: 'lost and found for universities', zone: 'dome', at: 'The bench', act: 'Pick up what somebody left', name: 'FoundFolio', title: 'Somebody will want this back', spot: 'lost', r: .92, off: [-2.5, .7, 1.7], reach: 6.5, stand: [3.4, -44.4], lost: true,
    p: ['FoundFolio is a lost-and-found system for universities. Students search for what they lost, and staff log what turns up across campus.', 'A team of two: Jane Henry-Naiho and me.'], l: [['Open the site', 'https://foundfolio.vercel.app/'], ['Code', G + 'foundfolio']] },
  { id: 'dome', sub: 'where I study', zone: 'dome', at: 'The Main Building', act: 'Look up at the dome', name: 'The Golden Dome', spot: 'dome', r: 15, off: [-7, -27.5, 46], reach: 18, stand: [0, -70], more: true, seen: true,
    p: ['I study here. The building went up in 1879, months after a fire took the one before it, and the dome is covered in real gold leaf.', 'The walk stops here for now. Cape Town is next, then more of the places I’ve been.'], l: [['GitHub', G.slice(0, -1)]] },
];
// what the still of each project shows, for the page without the world
export const ALT = { chip: 'A giant chessboard seen from above, its squares and pieces falling away into a shaft of glowing circuit lines with a chip at the bottom', lectures: 'A study window full of books behind a small chess table on a stone veranda', phone: 'A red telephone box under jacaranda trees, beside a railway arch', trainer: 'A teaching chessboard standing in the bay window of a white gabled house', tuktuk: 'A small marigold and blue tuk-tuk robot on a round stone plinth, with the Gateway of India lit up behind it', foundfolio: 'A satchel, a striped scarf, a book and a yellow umbrella left on a campus bench, with a yellow-brick hall behind', guardian: 'A letter-writer’s table with a typewriter and an umbrella on a seaside promenade', asteroids: 'An Asteroids arcade machine on a pavement in front of Art Deco buildings', shirt: 'A blue shirt with a grid of sensors hanging on a washing line between thatched houses', scoreboard: 'A basketball hoop and a chalk scoreboard on a white beach' };
