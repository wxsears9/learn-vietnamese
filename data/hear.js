// "Listen and speak": twelve short days of understanding people first, then answering them.
// {y} is the word for the learner and {h} the word for their partner ({Y} {H} at the start of a sentence).
// They're filled in from the pair chosen in the app, and depend on who is speaking. {U} is "yes": Ừ, or Dạ to someone older.
//
// line: { v, e: what you hear and its meaning · r, re: a natural reply and its meaning
//         gap: [word in v, sound-alike, sound-alike] · note · g / rg: word meanings that differ from usual ("mình=we;đi#2=let's") }
// scene line: [who, vietnamese, english, meanings?]   who: h = partner, y = you, m = older relative, f = friend
window.HEAR = {
  pairs: [
    // id, label, [what they call you, what they call themselves] when they speak; [yourself, them] when you speak
    { id: 'anh-em', label: 'I\'m anh, she\'s em', them: ['anh', 'em'], me: ['anh', 'em'] },
    { id: 'em-chi', label: 'I\'m em, she\'s chị', them: ['em', 'chị'], me: ['em', 'chị'], polite: true },
    { id: 'chi-em', label: 'I\'m chị, she\'s em', them: ['chị', 'em'], me: ['chị', 'em'] },
    { id: 'minh-ban', label: 'Not sure yet: mình and bạn', them: ['bạn', 'mình'], me: ['mình', 'bạn'] },
  ],
  who: { h: 'Her', m: 'Her family', f: 'Friends' },
  days: [
    {
      id: 'hello', who: 'h', title: 'Catching up', vi: 'Hỏi thăm',
      tip: 'Vietnamese people often say hello by asking a question: have you eaten, are you home yet. A short true answer is all it needs.',
      lines: [
        { v: '{Y} đang làm gì vậy?', e: 'What are you doing?', r: '{Y} đang nghỉ thôi.', re: 'Just resting.', gap: ['làm', 'lắm', 'lầm'], g: 'đang=(right now);vậy=(so?)', rg: 'đang=(right now);thôi=just', note: 'vậy at the end softens a question. In the North you\'ll hear thế instead.' },
        { v: '{Y} ăn cơm chưa?', e: 'Have you eaten yet?', r: '{Y} ăn rồi.', re: 'I\'ve eaten.', gap: ['cơm', 'cam', 'cốm'], g: 'cơm=meal;chưa=yet?', note: 'A caring way to say "how are you", at any time of day. cơm is rice, and also any meal.' },
        { v: '{Y} có mệt không?', e: 'Are you tired?', r: 'Hơi mệt một chút.', re: 'A little tired.', gap: ['mệt', 'mặt', 'một'], g: 'có=(are)', rg: 'hơi=a bit;một chút=a little' },
        { v: 'Hôm nay {y} thế nào?', e: 'How was your day?', r: 'Hôm nay vui lắm.', re: 'Today was really fun.', gap: ['nay', 'nảy', 'này'], g: 'thế nào=how', rg: 'vui=fun' },
        { v: '{Y} ngủ ngon không?', e: 'Did you sleep well?', r: '{Y} ngủ ngon lắm.', re: 'I slept really well.', gap: ['ngủ', 'ngư', 'ngụ'], g: 'ngon=well', rg: 'ngon=well' },
        { v: '{Y} về nhà chưa?', e: 'Are you home yet?', r: '{Y} về rồi.', re: 'I\'m home.', gap: ['nhà', 'nhá', 'nhả'], g: 'về=go back;nhà=home;chưa=yet?', rg: 'về=back' },
      ],
      scene: { set: 'She calls you in the evening.', lines: [
        ['h', '{Y} ơi, {y} đang làm gì vậy?', 'Hey, what are you doing?', 'ơi=hey;đang=(right now);vậy=(so?)'],
        ['y', '{Y} đang nghỉ thôi.', 'Just resting.', 'đang=(right now);thôi=just'],
        ['h', '{Y} ăn cơm chưa?', 'Have you eaten yet?', 'cơm=meal;chưa=yet?'],
        ['y', 'Chưa, {y} chưa ăn.', 'Not yet, I haven\'t eaten.', 'chưa=not yet;chưa#2=haven\'t'],
        ['h', 'Vậy đi ăn với {h} đi.', 'Then come and eat with me.', 'vậy=then;đi=go;đi#2=(let\'s)'],
        ['y', '{U}, {y} tới liền.', 'OK, I\'m coming right away.', 'tới liền=come right away'],
      ], q: [
        { q: 'What are you doing when she calls?', options: ['Just resting', 'Cooking dinner', 'Working late'], a: 0 },
        { q: 'What does she want to do?', options: ['Go and eat together', 'Go home', 'Go to sleep'], a: 0 },
      ] },
    },
    {
      id: 'rescue', who: 'h', title: 'When you miss something', vi: 'Nói lại được không?',
      tip: 'Nobody catches everything. These replies keep the conversation in Vietnamese instead of switching to English.',
      lines: [
        { v: '{Y} hiểu không?', e: 'Do you understand?', r: '{Y} hiểu một chút.', re: 'I understand a little.', gap: ['hiểu', 'hiếu', 'hiệu'], rg: 'một chút=a little' },
        { v: '{H} nói nhanh quá hả?', e: 'Am I talking too fast?', r: '{H} nói chậm giúp {y} nha.', re: 'Please speak slowly for me.', gap: ['nhanh', 'nhánh', 'nhành'], g: 'quá=too;hả=huh?', rg: 'chậm=slowly;giúp=help;nha=(please)', note: 'nha at the end makes a request friendly. nhé (North) and nghe (Centre and South) do the same job.' },
        { v: '{Y} nghe kịp không?', e: 'Can you keep up?', r: '{H} nói lại được không?', re: 'Can you say it again?', gap: ['kịp', 'kiếp', 'kẹp'], g: 'nghe=listen', rg: 'lại=again;được=can' },
        { v: '{Y} biết từ này không?', e: 'Do you know this word?', r: 'Từ đó nghĩa là gì?', re: 'What does that word mean?', gap: ['từ', 'tư', 'tứ'], g: 'từ=word', rg: 'từ=word;nghĩa là=means' },
        { v: '{Y} học tiếng Việt khi nào vậy?', e: 'When did you learn Vietnamese?', r: 'Bí mật!', re: 'It\'s a secret!', gap: ['học', 'hóc', 'họp'], g: 'vậy=(so?)' },
        { v: '{Y} nói tiếng Việt hay quá!', e: 'Your Vietnamese is so good!', r: '{Y} mới học thôi.', re: 'I\'ve only just started learning.', gap: ['hay', 'hai', 'hãy'], g: 'hay=well;quá=so', rg: 'mới=just;thôi=only' },
      ],
      scene: { set: 'She has just heard you speak Vietnamese.', lines: [
        ['h', '{Y} học tiếng Việt khi nào vậy?', 'When did you learn Vietnamese?', 'vậy=(so?)'],
        ['y', 'Bí mật!', 'It\'s a secret!'],
        ['h', '{Y} nói hay quá!', 'You speak so well!', 'hay=well;quá=so'],
        ['y', '{Y} mới học thôi. {H} nói chậm giúp {y} nha.', 'I\'ve only just started. Please speak slowly for me.', 'mới=just;thôi=only;chậm=slowly;giúp=help;nha=(please)'],
        ['h', 'Được rồi, {h} nói chậm nha.', 'All right, I\'ll speak slowly.', 'được rồi=all right;chậm=slowly;nha=(OK?)'],
        ['y', 'Cảm ơn {h}.', 'Thank you.'],
      ], q: [
        { q: 'What does she ask you?', options: ['When you learned Vietnamese', 'Where you\'re going', 'What time it is'], a: 0 },
        { q: 'What will she do for you?', options: ['Speak slowly', 'Speak English', 'Write it down'], a: 0 },
      ] },
    },
    {
      id: 'sweet', who: 'h', title: 'Sweet things', vi: 'Lời ngọt ngào',
      tip: 'thương and yêu both mean love. yêu is romantic love. thương is warmer and gentler, with care in it, and is said a lot in the Centre and South.',
      lines: [
        { v: '{H} nhớ {y} quá.', e: 'I miss you so much.', r: '{Y} cũng nhớ {h}.', re: 'I miss you too.', gap: ['nhớ', 'nhờ', 'nhỡ'], g: 'nhớ=miss;quá=so much', rg: 'nhớ=miss' },
        { v: '{H} thương {y} lắm.', e: 'I love you a lot.', r: '{Y} cũng thương {h}.', re: 'I love you too.', gap: ['thương', 'thường', 'thưởng'], g: 'lắm=a lot' },
        { v: '{Y} có nhớ {h} không?', e: 'Do you miss me?', r: 'Có, nhớ nhiều lắm.', re: 'Yes, very much.', gap: ['không', 'khống', 'khổng'], g: 'nhớ=miss;có=(do)', rg: 'có=yes;nhớ=miss;nhiều=much' },
        { v: 'Ôm {h} đi.', e: 'Give me a hug.', r: 'Lại đây với {y}.', re: 'Come here to me.', gap: ['ôm', 'ốm', 'om'], g: 'đi=(go on)', rg: 'lại=come;với=with', note: 'Tone matters here: ôm is to hug, ốm is ill (or thin, in the South).' },
        { v: '{Y} dễ thương quá!', e: 'You\'re so cute!', r: '{H} dễ thương hơn.', re: 'You\'re cuter.', gap: ['dễ', 'dê', 'dế'], g: 'quá=so', rg: 'hơn=more' },
        { v: '{H} yêu {y}.', e: 'I love you.', r: '{Y} cũng yêu {h}.', re: 'I love you too.', gap: ['yêu', 'yếu', 'yểu'], note: 'yêu with a flat tone is love. yếu with a rising tone is weak.' },
      ],
      scene: { set: 'You haven\'t seen each other for a while.', lines: [
        ['h', '{Y} ơi, {h} nhớ {y} quá.', 'Hey, I miss you so much.', 'ơi=hey;nhớ=miss;quá=so much'],
        ['y', '{Y} cũng nhớ {h}.', 'I miss you too.', 'nhớ=miss'],
        ['h', 'Khi nào mình gặp nhau?', 'When will we see each other?', 'mình=we;gặp=meet'],
        ['y', 'Ngày mai nha.', 'Tomorrow, OK?', 'nha=OK?'],
        ['h', 'Thật hả? {H} vui quá!', 'Really? I\'m so happy!', 'thật=real;hả=huh?;quá=so'],
        ['y', '{Y} thương {h} lắm.', 'I love you a lot.', 'lắm=a lot'],
      ], q: [
        { q: 'When will you see each other?', options: ['Tomorrow', 'Tonight', 'Next week'], a: 0 },
        { q: 'How does she feel about that?', options: ['Really happy', 'Tired', 'Cross'], a: 0 },
      ] },
    },
    {
      id: 'food', who: 'h', title: 'Eating together', vi: 'Đi ăn',
      tip: 'Short answers are normal and friendly. "Is it good?" can be answered with just two words.',
      lines: [
        { v: '{Y} đói chưa?', e: 'Are you hungry yet?', r: '{Y} đói rồi.', re: 'I\'m hungry.', gap: ['đói', 'đôi', 'đổi'], g: 'chưa=yet?', rg: 'rồi=now' },
        { v: '{Y} muốn ăn gì?', e: 'What do you want to eat?', r: '{H} chọn đi.', re: 'You choose.', gap: ['muốn', 'muộn', 'môn'], rg: 'đi=(go on)' },
        { v: 'Ngon không?', e: 'Is it good?', r: 'Ngon lắm!', re: 'Really good!', gap: ['ngon', 'ngoan', 'ngọn'], g: 'không=or not?', rg: 'ngon=tasty' },
        { v: '{Y} ăn cay được không?', e: 'Can you eat spicy food?', r: 'Cay ít thôi.', re: 'Only a little spicy.', gap: ['cay', 'cây', 'cày'], g: 'được=can', rg: 'ít=a little;thôi=only', note: 'Worth knowing early: food from the Centre, Huế above all, is known for being spicy.' },
        { v: '{Y} ăn thêm đi.', e: 'Have some more.', r: '{Y} no rồi.', re: 'I\'m full.', gap: ['thêm', 'thềm', 'tem'], g: 'thêm=more;đi=(go on)', rg: 'no=full;rồi=now' },
        { v: '{H} nấu cho {y} đó.', e: 'I cooked this for you.', r: 'Cảm ơn {h}, ngon quá!', re: 'Thank you, it\'s so good!', gap: ['nấu', 'nâu', 'nẫu'], g: 'nấu=cook;cho=for;đó=(you know)', rg: 'quá=so' },
      ],
      scene: { set: 'You\'re deciding where to eat.', lines: [
        ['h', '{Y} đói chưa?', 'Are you hungry yet?', 'chưa=yet?'],
        ['y', '{Y} đói rồi. Mình ăn bún bò đi.', 'I\'m hungry. Let\'s have bún bò.', 'rồi=now;mình=we;đi=(let\'s)'],
        ['h', 'Bún bò hơi cay đó.', 'Bún bò is a bit spicy, you know.', 'hơi=a bit;đó=(you know)'],
        ['y', 'Không sao, {y} ăn cay được.', 'That\'s fine, I can eat spicy food.', 'không sao=no problem;được=can'],
        ['h', 'Vậy mình đi nha.', 'Then let\'s go.', 'vậy=then;mình=we;nha=OK?'],
      ], q: [
        { q: 'What are you going to eat?', options: ['Bún bò', 'Phở', 'Fried rice'], a: 0 },
        { q: 'What does she warn you about?', options: ['It\'s a bit spicy', 'It\'s expensive', 'It\'s far away'], a: 0 },
      ] },
    },
    {
      id: 'family-hello', who: 'm', title: 'Meeting her family', vi: 'Gặp gia đình',
      tip: 'Start every answer with dạ and add ạ at the end: it\'s how you show respect. Here you call her parents bác and yourself con. Her family may prefer cô or chú, so listen for what they call themselves and copy it.',
      lines: [
        { v: 'Con vào nhà đi.', e: 'Come in.', r: 'Dạ, con cảm ơn bác.', re: 'Thank you.', gap: ['vào', 'vao', 'váo'], g: 'vào=enter;nhà=house;đi=(go on)' },
        { v: 'Con tên gì?', e: 'What\'s your name?', r: 'Dạ, con tên là Sam.', re: 'I\'m Sam.', gap: ['tên', 'tến', 'tiền'], note: 'Say your own name instead of Sam.' },
        { v: 'Con là người nước nào?', e: 'What country are you from?', r: 'Dạ, con là người Úc.', re: 'I\'m Australian.', gap: ['nước', 'nuốt', 'nược'], g: '', note: 'Swap Úc for your own country: Mỹ (America), Anh (England), Canada.' },
        { v: 'Con ngồi đi.', e: 'Have a seat.', r: 'Dạ, con mời bác ngồi.', re: 'Please, you sit too.', gap: ['ngồi', 'ngôi', 'ngỗi'], g: 'đi=(go on)', rg: 'mời=invite' },
        { v: 'Con uống nước gì?', e: 'What would you like to drink?', r: 'Dạ, con uống trà ạ.', re: 'Tea, please.', gap: ['uống', 'uổng', 'uông'], g: 'nước=a drink' },
        { v: 'Con đi đường mệt không?', e: 'Was the trip tiring?', r: 'Dạ, không mệt ạ.', re: 'Not at all.', gap: ['đường', 'đương', 'đượng'], g: 'đi đường=travel', rg: 'không=not' },
      ],
      scene: { set: 'Her mother opens the door.', lines: [
        ['m', 'Chào con, con vào nhà đi.', 'Hello, come in.', 'con=you;con#2=you;vào=enter;nhà=house;đi=(go on)'],
        ['y', 'Dạ, con chào bác ạ.', 'Hello.'],
        ['m', 'Con ngồi đi. Con uống nước gì?', 'Have a seat. What would you like to drink?', 'đi=(go on);nước=a drink'],
        ['y', 'Dạ, con uống trà ạ.', 'Tea, please.'],
        ['m', 'Con đi đường mệt không?', 'Was the trip tiring?', 'đi đường=travel'],
        ['y', 'Dạ, không mệt ạ.', 'Not at all.', 'không=not'],
      ], q: [
        { q: 'What do you ask to drink?', options: ['Tea', 'Coffee', 'Water'], a: 0 },
        { q: 'What does her mother ask at the end?', options: ['If the trip was tiring', 'If you\'re hungry', 'How old you are'], a: 0 },
      ] },
    },
    {
      id: 'plans', who: 'h', title: 'Making plans', vi: 'Hẹn hò',
      tip: 'mình can mean "we". "Mình đi…" is the easy way to say "let\'s go…".',
      lines: [
        { v: 'Cuối tuần {y} rảnh không?', e: 'Are you free at the weekend?', r: '{Y} rảnh.', re: 'I\'m free.', gap: ['rảnh', 'rành', 'ranh'] },
        { v: 'Mình đi chơi đi.', e: 'Let\'s go out.', r: '{U}, mình đi thôi.', re: 'Yes, let\'s go.', gap: ['chơi', 'chời', 'chới'], g: 'mình=we;đi chơi=go out;đi=(let\'s)', rg: 'mình=we;đi=go;thôi=(let\'s)', note: 'The first đi is "go". The second one means "let\'s" or "go on".' },
        { v: '{Y} muốn đi đâu?', e: 'Where do you want to go?', r: 'Đi đâu cũng được.', re: 'Anywhere is fine.', gap: ['đâu', 'đầu', 'đậu'], rg: 'cũng được=is fine;đâu=anywhere' },
        { v: 'Mấy giờ mình đi?', e: 'What time are we going?', r: 'Bảy giờ nha.', re: 'Seven o\'clock, OK?', gap: ['giờ', 'giơ', 'giỡ'], g: 'mình=we', rg: 'nha=OK?' },
        { v: 'Đợi {h} một chút.', e: 'Wait for me a moment.', r: 'Không sao, từ từ thôi.', re: 'No problem, take your time.', gap: ['đợi', 'đời', 'đổi'], g: 'một chút=a moment', rg: 'không sao=no problem;từ từ=slowly;thôi=(just)' },
        { v: 'Tới nơi nhắn {h} nha.', e: 'Text me when you get there.', r: '{Y} tới rồi.', re: 'I\'ve arrived.', gap: ['nhắn', 'nhẫn', 'nhân'], g: 'tới nơi=arrive;nha=OK?', rg: 'tới=arrived' },
      ],
      scene: { set: 'You\'re planning the weekend.', lines: [
        ['h', 'Cuối tuần {y} rảnh không?', 'Are you free at the weekend?'],
        ['y', '{Y} rảnh.', 'I\'m free.'],
        ['h', 'Mình đi biển đi.', 'Let\'s go to the beach.', 'mình=we;đi=go;đi#2=(let\'s)'],
        ['y', 'Mấy giờ mình đi?', 'What time are we going?', 'mình=we'],
        ['h', 'Bảy giờ sáng nha.', 'Seven in the morning, OK?', 'nha=OK?'],
        ['y', 'Sớm quá! Tám giờ được không?', 'So early! Is eight OK?', 'quá=too;được=OK'],
        ['h', 'Được, tám giờ nha.', 'All right, eight then.', 'được=OK;nha=OK?'],
      ], q: [
        { q: 'Where are you going?', options: ['The beach', 'The cinema', 'The market'], a: 0 },
        { q: 'What time do you agree on?', options: ['Eight', 'Seven', 'Nine'], a: 0 },
      ] },
    },
    {
      id: 'family-meal', who: 'm', title: 'At the family table', vi: 'Bữa cơm gia đình',
      tip: 'Before eating, invite the older people first: "Dạ, con mời bác ăn cơm." It\'s one small sentence and it\'s noticed.',
      lines: [
        { v: 'Con ăn cơm đi.', e: 'Please, eat.', r: 'Dạ, con mời bác ăn cơm.', re: 'Please eat, too.', gap: ['cơm', 'cam', 'cốm'], g: 'cơm=meal;đi=(go on)', rg: 'mời=invite;cơm=meal' },
        { v: 'Con ăn nhiều vào.', e: 'Eat lots.', r: 'Dạ, con đang ăn ạ.', re: 'I am eating.', gap: ['nhiều', 'nhiêu', 'nhiễu'], g: 'nhiều=a lot;vào=(go on)', rg: 'đang=(right now)' },
        { v: 'Con ăn được nước mắm không?', e: 'Can you eat fish sauce?', r: 'Dạ, con ăn được ạ.', re: 'Yes, I can.', gap: ['mắm', 'mầm', 'mâm'], g: 'được=can', rg: 'được=can' },
        { v: 'Con ăn nữa không?', e: 'Would you like some more?', r: 'Dạ, con no rồi ạ.', re: 'I\'m full, thank you.', gap: ['nữa', 'nưa', 'nứa'], g: 'nữa=more', rg: 'no=full;rồi=now' },
        { v: 'Món này con thích không?', e: 'Do you like this dish?', r: 'Dạ, ngon lắm bác.', re: 'It\'s delicious.', gap: ['món', 'môn', 'mòn'], rg: 'bác=(to her)' },
        { v: 'Để đó bác rửa.', e: 'Leave it, I\'ll wash up.', r: 'Dạ, để con giúp bác.', re: 'Let me help you.', gap: ['rửa', 'rùa', 'rựa'], g: 'để=leave;rửa=wash;bác=I', rg: 'để=let;con=me' },
      ],
      scene: { set: 'Dinner at her parents\' house.', lines: [
        ['m', 'Con ăn cơm đi.', 'Please, eat.', 'cơm=meal;đi=(go on)'],
        ['y', 'Dạ, con mời bác ăn cơm.', 'Please eat, too.', 'mời=invite;cơm=meal'],
        ['m', 'Món này con thích không?', 'Do you like this dish?'],
        ['y', 'Dạ, ngon lắm bác.', 'It\'s delicious.', 'bác=(to her)'],
        ['m', 'Vậy con ăn nữa đi.', 'Then have some more.', 'vậy=then;nữa=more;đi=(go on)'],
        ['y', 'Dạ, con no rồi ạ. Con cảm ơn bác.', 'I\'m full. Thank you.', 'no=full;rồi=now'],
      ], q: [
        { q: 'What do you say about the dish?', options: ['It\'s delicious', 'It\'s too spicy', 'You haven\'t tried it'], a: 0 },
        { q: 'Why don\'t you eat more?', options: ['You\'re full', 'You\'re in a hurry', 'You don\'t like it'], a: 0 },
      ] },
    },
    {
      id: 'mood', who: 'h', title: 'How she\'s feeling', vi: 'Tâm trạng',
      tip: 'When someone tells you how they feel, a short question back does more than a long answer.',
      lines: [
        { v: '{H} mệt quá.', e: 'I\'m so tired.', r: '{H} nghỉ đi.', re: 'Have a rest.', gap: ['mệt', 'mặt', 'mết'], g: 'quá=so', rg: 'đi=(go on)' },
        { v: '{H} hơi buồn.', e: 'I\'m a bit sad.', r: 'Kể {y} nghe đi.', re: 'Tell me about it.', gap: ['buồn', 'buôn', 'buồm'], g: 'hơi=a bit', rg: 'nghe=hear;đi=(go on)' },
        { v: '{H} không sao đâu.', e: 'I\'m fine.', r: 'Thật không?', re: 'Really?', gap: ['sao', 'sáo', 'sào'], g: 'không sao=no problem;đâu=(at all)', rg: 'thật=real;không=or not?' },
        { v: '{H} giận {y} rồi.', e: 'I\'m cross with you now.', r: '{Y} xin lỗi mà.', re: 'I\'m sorry, really.', gap: ['giận', 'giần', 'giẫn'], g: 'rồi=now', rg: 'mà=(come on)' },
        { v: 'Đừng chọc {h} nữa.', e: 'Stop teasing me.', r: '{Y} đùa thôi.', re: 'I\'m only joking.', gap: ['chọc', 'chóc', 'chộc'], g: 'nữa=any more', rg: 'thôi=only' },
        { v: '{Y} có nghe {h} nói không?', e: 'Are you listening to me?', r: '{Y} đang nghe đây.', re: 'I\'m listening.', gap: ['nghe', 'nghè', 'nghé'], g: 'có=(are);nghe=hear', rg: 'đang=(right now);nghe=listen;đây=(here)' },
      ],
      scene: { set: 'She gets home late from work.', lines: [
        ['h', 'Hôm nay {h} mệt quá.', 'I\'m so tired today.', 'quá=so;{h}=I'],
        ['y', 'Sao vậy {h}?', 'What\'s wrong?', 'sao=why;vậy=so'],
        ['h', 'Công việc nhiều quá.', 'There\'s so much work.', 'nhiều=a lot;quá=too'],
        ['y', '{H} nghỉ đi, để {y} nấu cơm.', 'Have a rest, let me cook.', 'đi=(go on);để=let;cơm=meal'],
        ['h', '{Y} biết nấu hả?', 'You know how to cook?', 'biết=know how to;hả=huh?'],
        ['y', '{Y} biết nấu mì gói!', 'I can cook instant noodles!', 'biết=know how to'],
      ], q: [
        { q: 'Why is she tired?', options: ['There\'s too much work', 'She slept badly', 'She\'s been travelling'], a: 0 },
        { q: 'What do you offer to do?', options: ['Cook', 'Drive her home', 'Go shopping'], a: 0 },
      ] },
    },
    {
      id: 'friends-meet', who: 'f', title: 'Meeting her friends', vi: 'Gặp bạn bè',
      tip: 'With people your own age, use bạn for "you" and mình for "I". It\'s friendly and hard to get wrong.',
      lines: [
        { v: 'Rất vui được gặp bạn.', e: 'Nice to meet you.', r: 'Mình cũng vậy.', re: 'You too.', gap: ['gặp', 'gập', 'gấp'], g: 'vui=happy', rg: 'cũng vậy=likewise' },
        { v: 'Bạn là người yêu của Linh hả?', e: 'You\'re Linh\'s partner?', r: 'Ừ, đúng rồi.', re: 'Yes, that\'s right.', gap: ['yêu', 'yếu', 'yểu'], g: 'người yêu=partner;linh=(name);hả=right?', rg: 'đúng rồi=that\'s right', note: 'người yêu means boyfriend or girlfriend. Linh is a made-up friend of ours.' },
        { v: 'Bạn tới đây khi nào?', e: 'When did you get here?', r: 'Mình mới tới.', re: 'I just got here.', gap: ['tới', 'tối', 'tôi'], g: 'tới=arrive', rg: 'mới=just;tới=arrived', note: 'tới (arrive), tối (evening) and tôi (I) are easy to mix up by ear.' },
        { v: 'Bạn ở đây bao lâu?', e: 'How long are you here for?', r: 'Hai tuần.', re: 'Two weeks.', gap: ['lâu', 'lầu', 'lậu'], g: 'ở đây=be here' },
        { v: 'Hai bạn quen nhau ở đâu?', e: 'Where did you two meet?', r: 'Chuyện dài lắm!', re: 'It\'s a long story!', gap: ['quen', 'quên', 'quẹn'], g: 'hai bạn=you two;ở đâu=where', note: 'quen is to know or meet someone, quên is to forget.' },
        { v: 'Bạn nói được tiếng Việt hả?', e: 'You can speak Vietnamese?', r: 'Mình nói được một chút.', re: 'I can speak a little.', gap: ['nói', 'nối', 'nôi'], g: 'được=can;hả=huh?', rg: 'được=can;một chút=a little' },
      ],
      scene: { set: 'One of her friends comes over to say hello.', lines: [
        ['f', 'Chào bạn, mình là Nam.', 'Hi, I\'m Nam.'],
        ['y', 'Chào Nam, mình là Sam.', 'Hi Nam, I\'m Sam.'],
        ['f', 'Bạn tới đây khi nào?', 'When did you get here?', 'tới=arrive'],
        ['y', 'Mình mới tới hôm qua.', 'I just got here yesterday.', 'mới=just;tới=arrived'],
        ['f', 'Bạn nói được tiếng Việt hả?', 'You can speak Vietnamese?', 'được=can;hả=huh?'],
        ['y', 'Mình nói được một chút.', 'I can speak a little.', 'được=can;một chút=a little'],
        ['f', 'Giỏi quá!', 'That\'s really good!', 'giỏi=good at it;quá=so'],
      ], q: [
        { q: 'When did you arrive?', options: ['Yesterday', 'This morning', 'Last week'], a: 0 },
        { q: 'What surprises Nam?', options: ['That you speak Vietnamese', 'Your name', 'How tall you are'], a: 0 },
      ] },
    },
    {
      id: 'family-questions', who: 'm', title: 'Questions relatives ask', vi: 'Câu hỏi quen thuộc',
      tip: 'Age, job, parents, marriage: these are friendly questions, not rude ones. They also help people work out what to call you.',
      lines: [
        { v: 'Con bao nhiêu tuổi?', e: 'How old are you?', r: 'Dạ, con hai mươi mốt tuổi.', re: 'I\'m twenty-one.', gap: ['tuổi', 'tươi', 'tưới'], g: 'bao nhiêu=how many', rg: 'hai mươi mốt=twenty-one', note: 'Swap in your own age. The numbers are in the Lessons tab.' },
        { v: 'Con làm nghề gì?', e: 'What do you do for work?', r: 'Dạ, con đang đi học.', re: 'I\'m studying.', gap: ['nghề', 'nghe', 'nghệ'], g: 'nghề=job', rg: 'đang=(right now);đi học=study', note: 'If you work, say: Dạ, con đi làm rồi ạ.' },
        { v: 'Ba mẹ con khỏe không?', e: 'Are your parents well?', r: 'Dạ, ba mẹ con khỏe ạ.', re: 'Yes, they\'re well.', gap: ['khỏe', 'khoe', 'khoé'], g: 'con=your', rg: 'con=my' },
        { v: 'Con thích Việt Nam không?', e: 'Do you like Vietnam?', r: 'Dạ, con thích lắm.', re: 'Yes, I love it.', gap: ['thích', 'thịt', 'thách'], rg: 'lắm=a lot' },
        { v: 'Hai đứa quen nhau lâu chưa?', e: 'Have you two been together long?', r: 'Dạ, cũng lâu rồi ạ.', re: 'Yes, a while now.', gap: ['lâu', 'lầu', 'lậu'], g: 'hai đứa=you two;quen=know;lâu=long;chưa=yet?', rg: 'cũng=quite;lâu=long' },
        { v: 'Khi nào hai đứa cưới?', e: 'When are you two getting married?', r: 'Dạ, từ từ bác ơi.', re: 'All in good time.', gap: ['cưới', 'cười', 'cưỡi'], g: 'hai đứa=you two', rg: 'từ từ=slowly;bác=(to them);ơi=(hey)', note: 'cưới is to marry, cười is to laugh. Laughing also works as an answer.' },
      ],
      scene: { set: 'You\'re sitting with her father after dinner.', lines: [
        ['m', 'Con bao nhiêu tuổi?', 'How old are you?', 'bao nhiêu=how many'],
        ['y', 'Dạ, con hai mươi mốt tuổi.', 'I\'m twenty-one.', 'hai mươi mốt=twenty-one'],
        ['m', 'Con đi học hay đi làm?', 'Are you studying or working?', 'hay=or;đi học=study;đi làm=work'],
        ['y', 'Dạ, con đang đi học.', 'I\'m studying.', 'đang=(right now);đi học=study'],
        ['m', 'Ba mẹ con khỏe không?', 'Are your parents well?', 'con=your'],
        ['y', 'Dạ, ba mẹ con khỏe ạ.', 'Yes, they\'re well.', 'con=my'],
        ['m', 'Khi nào hai đứa cưới?', 'When are you two getting married?', 'hai đứa=you two'],
      ], q: [
        { q: 'What do you do?', options: ['You\'re studying', 'You\'re working', 'You\'re on holiday'], a: 0 },
        { q: 'What is his last question about?', options: ['Getting married', 'Your age', 'The food'], a: 0 },
      ] },
    },
    {
      id: 'friends-out', who: 'f', title: 'Going out with friends', vi: 'Đi chơi với bạn',
      tip: 'Paying for everyone is often a friendly argument. Offer, and expect to be turned down once or twice.',
      lines: [
        { v: 'Đi cà phê không?', e: 'Want to go for a coffee?', r: 'Đi chứ!', re: 'Of course!', gap: ['phê', 'phế', 'phề'], g: 'không=or not?', rg: 'đi=go;chứ=of course' },
        { v: 'Dạo này bạn bận không?', e: 'Have you been busy lately?', r: 'Mình cũng hơi bận.', re: 'I\'ve been a bit busy.', gap: ['bận', 'bẩn', 'bán'], rg: 'cũng=quite;hơi=a bit' },
        { v: 'Bạn thích nghe nhạc gì?', e: 'What music do you like?', r: 'Nhạc gì mình cũng thích.', re: 'I like all kinds.', gap: ['nhạc', 'nhắc', 'nhác'], g: 'nghe=listen to;nhạc=music', rg: 'nhạc=music;gì=any;mình=I' },
        { v: 'Vui quá trời luôn!', e: 'This is so much fun!', r: 'Ừ, vui thật!', re: 'Yes, it really is!', gap: ['trời', 'trồi', 'trơi'], g: 'vui=fun;quá trời=so much;luôn=(really)', rg: 'vui=fun;thật=really' },
        { v: 'Để mình trả nha.', e: 'Let me pay.', r: 'Không, để mình trả.', re: 'No, let me pay.', gap: ['trả', 'trà', 'tra'], g: 'để=let;mình=me;trả=pay;nha=OK?', rg: 'không=no;để=let;mình=me;trả=pay' },
        { v: 'Thôi, mình về nha.', e: 'Right, I\'m heading home.', r: 'Ừ, về cẩn thận nha.', re: 'OK, get home safe.', gap: ['về', 'vế', 'vẻ'], g: 'thôi=right then;về=go home;nha=OK?', rg: 'về=go home;cẩn thận=carefully;nha=OK?' },
      ],
      scene: { set: 'A friend messages you, then calls.', lines: [
        ['f', 'Tối nay đi cà phê không?', 'Want to go for a coffee tonight?', 'không=or not?'],
        ['y', 'Đi chứ! Ở đâu?', 'Of course! Where?', 'đi=go;chứ=of course'],
        ['f', 'Quán gần nhà mình.', 'A café near my place.', 'quán=café;nhà=house;mình=my'],
        ['y', 'Mấy giờ?', 'What time?'],
        ['f', 'Tám giờ. Để mình trả nha.', 'Eight. Let me pay.', 'để=let;mình=me;trả=pay;nha=OK?'],
        ['y', 'Không, để mình trả.', 'No, let me pay.', 'không=no;để=let;mình=me;trả=pay'],
        ['f', 'Thôi, lần sau bạn trả.', 'No, you pay next time.', 'thôi=no no;lần sau=next time;trả=pay'],
      ], q: [
        { q: 'Where is the café?', options: ['Near your friend\'s place', 'Near your place', 'In the city centre'], a: 0 },
        { q: 'Who ends up paying this time?', options: ['Your friend', 'You', 'You split it'], a: 0 },
      ] },
    },
    {
      id: 'centre', who: 'h', title: 'Words from the Centre', vi: 'Tiếng miền Trung',
      tip: 'Around Huế and Đà Nẵng, everyday little words change: mô is đâu, chi is gì, răng is sao, rứa is vậy, ni is này, chừ is bây giờ. Know them by ear and reply in the standard words you\'ve learned: everyone understands those. How much people use them varies a lot by family and age.',
      lines: [
        { v: '{Y} đi mô rứa?', e: 'Where are you going?', std: '{Y} đi đâu vậy?', r: '{Y} đi mua đồ.', re: 'I\'m going shopping.', gap: ['mô', 'mồ', 'mố'], g: 'mô=where;rứa=(so?)', rg: 'đồ=things' },
        { v: 'Răng rứa?', e: 'What\'s wrong?', std: 'Sao vậy?', r: 'Không sao đâu.', re: 'It\'s nothing.', gap: ['răng', 'rang', 'rằng'], g: 'răng=why;rứa=so', rg: 'không sao=no problem;đâu=(at all)', note: 'Everywhere else, răng is a tooth.' },
        { v: '{Y} làm chi rứa?', e: 'What are you doing?', std: '{Y} làm gì vậy?', r: '{Y} đang nấu ăn.', re: 'I\'m cooking.', gap: ['chi', 'chí', 'chì'], g: 'chi=what;rứa=(so?)', rg: 'đang=(right now);nấu ăn=cook' },
        { v: 'Cái ni ngon không?', e: 'Is this one good?', std: 'Cái này ngon không?', r: 'Cái đó ngon lắm.', re: 'That one\'s really good.', gap: ['ni', 'nỉ', 'nì'], g: 'cái ni=this one', rg: 'cái đó=that one' },
        { v: 'Chừ mình đi mô?', e: 'Where are we going now?', std: 'Bây giờ mình đi đâu?', r: 'Mình đi ăn đi.', re: 'Let\'s go and eat.', gap: ['chừ', 'chữ', 'chư'], g: 'chừ=now;mình=we;mô=where', rg: 'mình=we;đi=go;đi#2=(let\'s)' },
        { v: '{H} không biết mô.', e: 'I don\'t know.', std: '{H} không biết đâu.', r: 'Không sao, để {y} hỏi.', re: 'No problem, let me ask.', gap: ['biết', 'bết', 'biệt'], g: 'mô=(at all)', rg: 'không sao=no problem;để=let' },
      ],
      scene: { set: 'She catches you on your way out.', lines: [
        ['h', '{Y} đi mô rứa?', 'Where are you going?', 'mô=where;rứa=(so?)'],
        ['y', '{Y} đi mua đồ.', 'I\'m going shopping.', 'đồ=things'],
        ['h', 'Mua chi rứa?', 'What are you buying?', 'chi=what;rứa=(so?)'],
        ['y', 'Mua trái cây.', 'Some fruit.'],
        ['h', 'Chừ mưa to lắm, đừng đi.', 'It\'s raining hard now, don\'t go.', 'chừ=now;to=hard;đừng=don\'t;đi=go'],
        ['y', 'Vậy {y} ở nhà với {h}.', 'Then I\'ll stay home with you.', 'vậy=then;nhà=home;ở=stay;{y}=I'],
      ], q: [
        { q: 'What did you want to buy?', options: ['Fruit', 'Coffee', 'Clothes'], a: 0 },
        { q: 'Why does she say not to go?', options: ['It\'s raining hard', 'It\'s too late', 'The shop is closed'], a: 0 },
      ] },
    },
  ],

  // Lines for something to say to her. The learner picks a few and practises them as one short speech.
  speech: [
    ['Start with', [
      { id: 'o1', v: '{H} ơi, {y} có chuyện muốn nói.', e: 'Hey, I have something to tell you.', g: 'ơi=hey;chuyện=something;{y}=I' },
      { id: 'o2', v: '{H} ơi, nghe {y} nói nha.', e: 'Hey, listen to me for a moment.', g: 'ơi=hey;nghe=listen;nha=OK?' },
    ]],
    ['What you did', [
      { id: 'm1', v: '{Y} học tiếng Việt vì {h}.', e: 'I\'ve been learning Vietnamese because of you.' },
      { id: 'm2', v: '{Y} muốn hiểu {h} hơn.', e: 'I want to understand you better.', g: 'hơn=better' },
      { id: 'm3', v: 'Bây giờ {y} hiểu {h} nói gì rồi.', e: 'Now I understand what you\'re saying.', g: '{y}=I;rồi=now' },
      { id: 'm4', v: '{Y} muốn nói chuyện với gia đình {h}.', e: 'I want to talk with your family.', g: '{h}=your' },
      { id: 'm5', v: '{Y} nói chưa hay, nhưng {y} đang cố gắng.', e: 'I don\'t speak well yet, but I\'m trying.', g: 'chưa=not yet;hay=well;{y}#2=I;đang=(right now)' },
    ]],
    ['End with', [
      { id: 'e1', v: '{Y} thương {h} nhiều lắm.', e: 'I love you so much.', g: 'nhiều=much' },
      { id: 'e2', v: 'Ở bên {h}, {y} rất vui.', e: 'I\'m so happy by your side.', g: 'ở bên=beside;vui=happy' },
      { id: 'e3', v: 'Cảm ơn {h} đã ở bên {y}.', e: 'Thank you for being by my side.', g: 'đã=(did);ở bên=beside' },
    ]],
  ],

  // [what was found, how the section uses it, how sure it is, link]
  why: [
    ['Hearing the words inside fast speech is a skill you can train', 'Every phrase comes as sound first, with the words hidden. Then you pick out one word from two that sound close to it.', 'Pulled together from 13 studies of people learning English: a medium benefit over ordinary listening lessons.', 'https://www.sciencedirect.com/science/article/abs/pii/S1747938X21000154'],
    ['Conversation is more about listening than speaking', 'You learn what people will say to you, and only then the reply.', 'From the US Foreign Service Institute, after 50 years of teaching diplomats. Experience, not an experiment.', 'https://csclub.uwaterloo.ca/~rfburger/fsi-gurt-1999-07.pdf'],
    ['English speakers don\'t notice tones unless they\'re pointed out early', 'The sound-alike choices often differ only by tone.', 'Same source.', 'https://csclub.uwaterloo.ca/~rfburger/fsi-gurt-1999-07.pdf'],
    ['Slowing speech down gives mixed results', 'You hear normal speed first. Slow is there when you want it, not the default.', 'Studies disagree, so this is a judgement call.', ''],
    ['Ready-made phrases make you more fluent', 'You learn whole short phrases, not single words to assemble.', 'One small five-week study (19 students). The wider evidence is mixed.', 'https://teslcanadajournal.ca/index.php/tesl/article/view/1271'],
    ['Saying the same thing again with less time builds speed', 'The beat-the-bar round runs twice, with less time on the second go.', 'Two small studies. It helped fluency. Accuracy only improved when people were also corrected.', 'https://discovery.ucl.ac.uk/10156231/1/OASIS_Summary_Tran_and_Saito_2021.pdf'],
    ['Coming back later beats cramming, for remembering words', 'Phrases return a day later, then after longer and longer gaps, at the start of your session and in Flashcards.', 'Well supported for memory, less so for fluency.', ''],
    ['Talking with a chatbot helps speaking', 'Each day ends with a ready-made message to paste into a free AI voice app.', '16 studies together: a medium benefit.', 'https://www.cambridge.org/core/product/31847710516602398819C5E594038E7B'],
    ['It takes a long time', 'At ten to fifteen minutes a day, aim to understand everyday phrases first. Free conversation takes far longer.', 'The US government allows about 1,100 class hours for Vietnamese at a professional level.', 'https://webarchive.library.unt.edu/web/20210105072258/https://www.state.gov/foreign-language-training'],
  ],
};
