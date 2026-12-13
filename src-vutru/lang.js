// Toàn bộ chữ và lời nói của game. Sửa câu nào thì sửa ở đây.
const LANG = {
  vi: {
    title: 'Phi hành gia nhí', sub: 'Nhảy trước camera để lái máy bay và tên lửa.', solo: 'Bay một mình', race: 'Cả nhà đua',
    people: 'Số người', dest: 'Đích đến', rule: 'Luật chơi', straight: 'Đua thẳng', lights: 'Đèn xanh, đèn đỏ',
    start: 'Bật camera và bay', loading: 'Đang chuẩn bị…', settings: 'Cài đặt', style: 'Cách nhảy', nhun: 'Nhún cũng tính', vua: 'Nhảy nhẹ', cao: 'Nhảy cao',
    voice: 'Giọng nói', off: 'Tắt', more: 'Khác', music: 'Nhạc', boost: 'Tiếp sức cho bé', full: 'Toàn màn hình', stop: 'Dừng',
    hub: 'Tất cả trò chơi', frame: 'Khung camera', s: 'Nhỏ', m: 'Vừa', l: 'To', out: 'Cửa sổ riêng', undock: 'Tách camera', dock: 'Gộp camera', blocked: 'Chrome chặn cửa sổ mới', outHint: 'Kéo cửa sổ này sang màn hình khác, rồi bấm đúp để phóng toàn màn hình',
    noteSolo: 'Để máy ngang tầm ngực bé, bé đứng cách khoảng 2 mét. Hình camera chỉ xử lý trên máy này.',
    noteRace: 'Mọi người đứng cạnh nhau, cách máy khoảng 2,5 mét, không che nhau. Hình camera chỉ xử lý trên máy này.',
    keysSolo: 'Chơi bằng phím cách', keysRace: 'Chơi bằng phím 1, 2, 3, 4',
    p0: 'Sân bay', p1: 'Cổng mây', p2: 'Cầu vồng', p3: 'Trạm vũ trụ', p4: 'Mặt Trăng', p5: 'Sao Hỏa', p6: 'Sao Mộc', p7: 'Sao Thổ', p8: 'Trái Đất',
    l0: ['Cất cánh', 'Nhảy liên tục để máy bay cất cánh!'], l1: ['Leo lên mây', 'Nhảy theo tiếng trống nhé!'],
    l2: ['Mây giông', 'Đèn xanh thì nhảy, đèn đỏ thì đứng yên!'], l3: ['Phóng tên lửa', 'Nhảy thật nhanh nào!'],
    l4: ['Né thiên thạch', 'Thiên thạch bay tới thì nhảy lên để né!'], l5: ['Nhịp nhanh, nhịp chậm', 'Nghe tiếng trống rồi nhảy theo nhé!'],
    l6: ['Mưa sao băng', 'Đèn đỏ thì đứng yên, có thiên thạch thì nhảy né!'], l7: ['Về Trái Đất', 'Chặng cuối rồi, cố lên!'],
    titleD: 'Phi công nhí', subD: 'Nghiêng người sang trái, sang phải để lái máy bay né chướng ngại vật.', course: 'Đường bay', cSky: 'Trời xanh', cStorm: 'Mây giông', cSpace: 'Thiên thạch',
    noteSoloD: 'Đứng giữa khung hình, cách máy khoảng 2 mét. Nhảy một cái để vọt qua chướng ngại. Hình camera chỉ xử lý trên máy này.',
    noteRaceD: 'Đứng cách nhau một sải tay, cách máy khoảng 2,5 mét. Nhảy một cái để vọt qua chướng ngại. Hình camera chỉ xử lý trên máy này.',
    keysSoloD: 'Chơi bằng phím mũi tên', keysRaceD: 'Chơi bằng phím: mũi tên, A W D, F T H, J I L',
    d_sky: ['Trời xanh', 'Nghiêng người sang hai bên để né chim và khinh khí cầu!'], d_storm: ['Mây giông', 'Né mây đen và tia chớp nhé!'], d_space: ['Vành đai thiên thạch', 'Né thiên thạch và đĩa bay nhé!'],
    lean: 'Nghiêng người sang một bên nào!', careful: 'Ối, cẩn thận!', result: (s, h) => 'Con nhặt được ' + s + ' ngôi sao, va chạm ' + h + ' lần.', nextD: 'Nhảy một cái để bay đường tiếp theo',
    titleK: 'Làm theo phi hành gia', subK: 'Nhìn phi hành gia ếch rồi làm y hệt: giơ tay, ngồi xổm, vỗ tay, nhảy…', set: 'Mức chơi', easy: 'Dễ', mid: 'Vừa', hard: 'Khó', startK: 'Bật camera và chơi',
    noteSoloK: 'Đứng cách máy khoảng 2 mét, sao cho thấy được cả hai tay khi dang ra. Hình camera chỉ xử lý trên máy này.',
    noteRaceK: 'Đứng cách nhau một sải tay, cách máy khoảng 2,5 mét. Ai làm đúng trước được 2 điểm, làm sau được 1 điểm. Hình camera chỉ xử lý trên máy này.',
    k_intro: ['Làm theo phi hành gia', 'Nhìn bạn ếch rồi làm giống hệt nhé!'], k_go: 'Nhìn bạn ếch phi hành gia rồi làm giống hệt nhé!',
    k_up: 'Giơ hai tay lên cao!', k_wings: 'Dang hai tay làm cánh máy bay!', k_squat: 'Ngồi xổm xuống nào!', k_jump: 'Nhảy lên một cái!', k_head: 'Đặt hai tay lên đầu!', k_clap: 'Vỗ tay nào!', k_wave: 'Giơ một tay lên vẫy chào!',
    k_nose: 'Chạm tay vào mũi!', k_hips: 'Chống hai tay vào hông!', k_tilt: 'Dang tay rồi nghiêng cánh!', k_freeze: 'Đứng im như tượng!', k_leg: 'Đứng một chân nào!', k_run: 'Chạy tại chỗ thật nhanh!',
    k_skip: 'Không sao, mình thử động tác khác nhé!', k_final: 'Giỏi quá! Con làm theo hay lắm, đúng là phi hành gia!', doneK: 'Con là phi hành gia rồi!',
    resultK: (a, b) => 'Con làm đúng ' + a + ' trên ' + b + ' động tác.', nextK: 'Nhảy một cái để chơi mức tiếp theo', rematchK: 'Nhảy một cái để chơi ván nữa',
    stage: n => 'Chặng ' + n, c0: 'đỏ', c1: 'xanh', c2: 'vàng', c3: 'hồng',
    comeHere: 'Bé đứng trước máy nhé', closer: 'Chưa thấy rõ, đứng gần máy hơn một chút nhé', missing: n => 'Còn thiếu ' + n + ' người', back: 'Lùi ra xa một chút nhé', still: 'Đứng yên một chút…',
    jumpStart: 'Nhảy một cái để bắt đầu!', allJump: 'Mỗi người nhảy một cái để sẵn sàng!', where: 'Bé đâu rồi?', whereRace: c => 'Đội ' + c + ' đứng vào khung hình nhé', up: 'Nhảy lên nào!',
    go: 'Bay!', stopNow: 'Dừng!', goNow: 'Nhảy!', oops: 'Ối!', slip: 'Tụt rồi!', onBeat: ['Đúng nhịp!', 'Giỏi quá!', 'Tuyệt vời!'], dodged: 'Né được rồi!', bump: 'Cộp!', fast: 'Nhanh lên!', slow: 'Chậm lại nào!', turbo: 'Tăng tốc!',
    watchRock: 'Thiên thạch tới kìa!', lead: c => 'Đội ' + c + ' đang dẫn đầu!', nearly: 'Sắp tới nơi rồi!',
    arrived: p => 'Tới ' + p + ' rồi!', home: 'Về tới Trái Đất rồi!', arrivedSay: p => 'Giỏi quá! Con đã bay tới ' + p + ' rồi!', final: 'Con đã bay hết tám chặng! Con là phi hành gia giỏi nhất!',
    rest: 'Nghỉ lấy hơi một chút nhé…', water: 'Uống ngụm nước rồi bay tiếp nhé…', next: 'Nhảy một cái để bay tiếp', again: 'Nhảy một cái để bay lại từ đầu', today: n => 'Hôm nay con đã nhảy ' + n + ' cái.',
    win: c => 'Đội ' + c + ' về nhất!', winSay: (c, p) => 'Cả nhà đã tới ' + p + '! Hoan hô đội ' + c + '!', rematch: 'Nhảy một cái để đua ván nữa',
    eDeny: 'Camera đang bị chặn. Bấm biểu tượng camera trên thanh địa chỉ để cho phép. Nếu vẫn không được, mở Cài đặt hệ thống, Quyền riêng tư và bảo mật, Camera, rồi bật cho Chrome.',
    eNone: 'Không tìm thấy camera trên máy này.', eBusy: 'Camera đang được ứng dụng khác dùng. Tắt Zoom, FaceTime hoặc ứng dụng đó rồi thử lại.',
    eBrowser: 'Trình duyệt này không mở được camera từ file. Hãy mở bằng Google Chrome.', eLost: 'Camera vừa bị ngắt. Bấm nút để bật lại.', eModel: 'Không khởi động được phần nhận diện. Hãy tải lại trang bằng Google Chrome.',
  },
  en: {
    the: {1: 'the Cloud Gate', 2: 'the Rainbow', 3: 'the Space Station', 4: 'the Moon'}, // dùng giữa câu
    title: 'Little Astronauts', sub: 'Jump in front of the camera to fly planes and rockets.', solo: 'Fly solo', race: 'Family race',
    people: 'Players', dest: 'Destination', rule: 'Rules', straight: 'Straight race', lights: 'Red light, green light',
    start: 'Turn on camera and fly', loading: 'Getting ready…', settings: 'Settings', style: 'Jump style', nhun: 'Bobbing counts', vua: 'Small jumps', cao: 'Big jumps',
    voice: 'Voice', off: 'Off', more: 'More', music: 'Music', boost: 'Boost for the kid', full: 'Full screen', stop: 'Stop',
    hub: 'All games', frame: 'Camera view', s: 'Small', m: 'Medium', l: 'Large', out: 'Own window', undock: 'Pop out camera', dock: 'Dock camera', blocked: 'Chrome blocked the window', outHint: 'Drag this window to another screen, then double-click for full screen',
    noteSolo: 'Put the laptop at chest height and stand about 2 metres away. Camera video stays on this computer.',
    noteRace: 'Stand side by side, about 2.5 metres away, without blocking each other. Camera video stays on this computer.',
    keysSolo: 'Play with the space bar', keysRace: 'Play with keys 1, 2, 3, 4',
    p0: 'Airport', p1: 'Cloud Gate', p2: 'Rainbow', p3: 'Space Station', p4: 'Moon', p5: 'Mars', p6: 'Jupiter', p7: 'Saturn', p8: 'Earth',
    l0: ['Take off', 'Keep jumping to lift the plane!'], l1: ['Up to the clouds', 'Jump with the drum!'],
    l2: ['Storm clouds', 'Green light, jump! Red light, freeze!'], l3: ['Rocket launch', 'Jump as fast as you can!'],
    l4: ['Dodge the asteroids', 'Jump when an asteroid gets close!'], l5: ['Fast beat, slow beat', 'Listen to the drum and jump along!'],
    l6: ['Meteor shower', 'Freeze on red, and jump over the asteroids!'], l7: ['Back to Earth', 'Last stage, you can do it!'],
    titleD: 'Little Pilots', subD: 'Lean left and right to steer your plane around the obstacles.', course: 'Route', cSky: 'Blue sky', cStorm: 'Storm', cSpace: 'Asteroids',
    noteSoloD: 'Stand in the middle of the picture, about 2 metres away. Jump to hop over an obstacle. Camera video stays on this computer.',
    noteRaceD: "Stand an arm's length apart, about 2.5 metres away. Jump to hop over an obstacle. Camera video stays on this computer.",
    keysSoloD: 'Play with the arrow keys', keysRaceD: 'Play with keys: arrows, A W D, F T H, J I L',
    d_sky: ['Blue sky', 'Lean left and right to dodge the birds and balloons!'], d_storm: ['Storm', 'Dodge the dark clouds and the lightning!'], d_space: ['Asteroid belt', 'Dodge the asteroids and the flying saucers!'],
    lean: 'Lean to one side!', careful: 'Oops, watch out!', result: (s, h) => 'You caught ' + s + ' stars and bumped ' + h + ' times.', nextD: 'Jump once to fly the next route',
    titleK: 'Copy the Astronaut', subK: 'Watch the frog astronaut and do the same: hands up, crouch, clap, jump…', set: 'Level', easy: 'Easy', mid: 'Medium', hard: 'Hard', startK: 'Turn on camera and play',
    noteSoloK: 'Stand about 2 metres away, so both hands stay in the picture when you spread your arms. Camera video stays on this computer.',
    noteRaceK: "Stand an arm's length apart, about 2.5 metres away. The first to copy a move gets 2 points, the others get 1. Camera video stays on this computer.",
    k_intro: ['Copy the Astronaut', 'Watch the frog and do exactly the same!'], k_go: 'Watch the frog astronaut and do exactly the same!',
    k_up: 'Hands up high!', k_wings: 'Arms out like an airplane!', k_squat: 'Crouch down low!', k_jump: 'Jump up!', k_head: 'Hands on your head!', k_clap: 'Clap your hands!', k_wave: 'Raise one hand and wave!',
    k_nose: 'Touch your nose!', k_hips: 'Hands on your hips!', k_tilt: 'Arms out and tilt your wings!', k_freeze: 'Freeze like a statue!', k_leg: 'Stand on one leg!', k_run: 'Run on the spot!',
    k_skip: "That's okay, let's try another one!", k_final: 'Great job! You copied so well, just like a real astronaut!', doneK: 'You are an astronaut!',
    resultK: (a, b) => 'You copied ' + a + ' of ' + b + ' moves.', nextK: 'Jump once to play the next level', rematchK: 'Jump once to play again',
    stage: n => 'Stage ' + n, c0: 'Red', c1: 'Blue', c2: 'Yellow', c3: 'Pink',
    comeHere: 'Stand in front of the camera', closer: 'Hard to see you, step a little closer', missing: n => n === 1 ? 'Waiting for 1 more player' : 'Waiting for ' + n + ' more players', back: 'Take a step back', still: 'Hold still…',
    jumpStart: 'Jump once to start!', allJump: 'Everyone jump once to get ready!', where: 'Where are you?', whereRace: c => c + ' team, step into the picture', up: 'Jump!',
    go: 'Go!', stopNow: 'Stop!', goNow: 'Jump!', oops: 'Oops!', slip: 'Slipped!', onBeat: ['On the beat!', 'Great job!', 'Awesome!'], dodged: 'You dodged it!', bump: 'Bonk!', fast: 'Faster!', slow: 'Slow down!', turbo: 'Turbo!',
    watchRock: 'Asteroid coming!', lead: c => c + ' team takes the lead!', nearly: 'Almost there!',
    arrived: p => 'You reached ' + p + '!', home: 'You are back on Earth!', arrivedSay: p => 'Great job! You made it to ' + p + '!', final: 'You finished all eight stages! You are the best astronaut ever!',
    rest: 'Catch your breath…', water: 'Have a sip of water, then fly on…', next: 'Jump once to fly on', again: 'Jump once to start again', today: n => 'You jumped ' + n + ' times today.',
    win: c => c + ' team wins!', winSay: (c, p) => 'The whole family made it to ' + p + '! Hooray for the ' + c + ' team!', rematch: 'Jump once to race again',
    eDeny: 'The camera is blocked. Click the camera icon in the address bar to allow it. If that fails, open System Settings, Privacy & Security, Camera, and turn it on for Chrome.',
    eNone: 'No camera was found on this computer.', eBusy: 'Another app is using the camera. Close Zoom, FaceTime or that app and try again.',
    eBrowser: 'This browser cannot use the camera from a file. Please open it with Google Chrome.', eLost: 'The camera was disconnected. Press the button to turn it on again.', eModel: 'Motion tracking could not start. Reload the page in Google Chrome.',
  },
};

const placeIn = (lang, k) => (LANG[lang].the || {})[k] || LANG[lang]['p' + k];

// Mọi câu game có thể nói. voice.mjs tạo MP3 theo danh sách này.
// Thêm lời nói mới trong game.js thì thêm vào đây, rồi chạy: node voice.mjs && node build.mjs
function spokenLines(lang) {
  const L = LANG[lang], teams = [0, 1, 2, 3].map(i => L['c' + i]), out = [];
  for (let n = 1; n <= 10; n++) out.push(String(n));
  for (let k = 0; k < 8; k++) out.push(L.stage(k + 1) + '. ' + L['l' + k].join('. '));
  out.push(L.jumpStart, L.allJump, L.go, L.stopNow, L.goNow, L.up, L.fast, L.slow, L.turbo, L.watchRock, L.nearly, L.where, ...L.onBeat);
  for (const c of teams) out.push(L.whereRace(c), L.lead(c), L.win(c));
  for (const k of [4, 5, 7]) for (const c of teams) out.push(L.winSay(c, placeIn(lang, k)));
  for (let k = 1; k <= 7; k++) out.push(L.arrivedSay(placeIn(lang, k)));
  out.push(L.final);
  for (const c of ['sky', 'storm', 'space']) out.push(L['d_' + c].join('. ')); // Phi công nhí
  out.push(L.lean, L.careful);
  for (const k of ['go', 'up', 'wings', 'squat', 'jump', 'head', 'clap', 'wave', 'nose', 'hips', 'tilt', 'freeze', 'leg', 'run', 'skip', 'final']) out.push(L['k_' + k]); // Làm theo phi hành gia
  return [...new Set(out)];
}
