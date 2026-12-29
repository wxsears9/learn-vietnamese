// Day 0 of "Listen and speak": who to call what. Taught first, then practised like any other day.
// The age guide is written for a man of about twenty whose girlfriend is em. js/hear.js shows it.
//
// part: { id, title, sum: one line for the list, text: [paragraphs, <b> and <i> allowed], table, tableNote, says, after, q }
//   table: [who it is, call them, you are, extra?]
//   says:  [who is talking (y = you), label, vietnamese, english, word meanings, word to highlight?]
//   q:     the same shape as the questions in data/pronouns.js. optVi = the options are Vietnamese, qvi = a line shown and read out
window.HEAR.zero = {
  id: 'zero', who: 'h', title: 'Who to call what', vi: 'Xưng hô',
  tip: 'Vietnamese has no plain word for "I" or "you". You use family words instead, chosen by who you\'re talking to. This day goes through all of them: her, her family, friends, strangers, and what to do when you don\'t know.',
  parts: [
    {
      id: 'rule', title: 'Each person keeps their word', sum: 'Why "anh yêu em" and "em yêu anh" both mean "I love you"',
      text: [
        'In English, "I" and "you" swap over every time someone else starts talking. In Vietnamese each person gets a word and keeps it, whoever is speaking.',
        'You already do this with her. In both of these, <b>anh</b> is you and <b>em</b> is her. Only the order changes.',
      ],
      says: [
        ['y', 'You', 'Anh yêu em.', 'I love you.', 'anh=I;em=you', 'anh'],
        ['h', 'Her', 'Em yêu anh.', 'I love you.', 'em=I;anh=you', 'anh'],
        ['y', 'You', 'Nhà em ở đâu?', 'Where\'s your house?', 'nhà=house;em=your;ở đâu=where'],
        ['h', 'Her', 'Mẹ em hỏi thăm anh.', 'My mum was asking after you.', 'mẹ=mum;em=my;hỏi thăm=asks after;anh=you'],
      ],
      after: [
        'The same word also covers "me", "my" and "your". For "my" and "your", put the person after the thing: <i>nhà em</i> is her house, <i>nhà anh</i> is yours.',
        'The words come in pairs. Choose the word for them and yours is decided: if she\'s em, you\'re anh. So don\'t call yourself and the other person the same word.',
      ],
      q: [
        { q: 'She says this. Who misses whom?', qvi: 'Em nhớ anh.', options: ['She misses you', 'You miss her'], a: 0, why: 'em is always her, and em comes first, so she\'s the one doing the missing.' },
        { q: 'You\'re talking to her. How do you say "my house"?', options: ['nhà anh', 'nhà em', 'anh nhà'], a: 0, optVi: true, why: 'You\'re anh, and the person goes after the thing.' },
      ],
    },
    {
      id: 'her', title: 'You and her', sum: 'anh and em, and why tôi sounds cold',
      text: [
        'Word for word, anh is "older brother" and em is "younger brother or sister". In a couple they\'re simply the usual words for him and her, whichever of you is older.',
        'To get her attention, say <b>Em ơi</b>. ơi is how you call out to anyone, a bit like "hey" but warmer. <b>mình</b> can mean the two of you together.',
      ],
      says: [
        ['y', 'You', 'Em ơi, em ăn cơm chưa?', 'Hey, have you eaten yet?', 'em=(her);ơi=hey;em#2=you;ăn cơm=eat;chưa=yet?'],
        ['h', 'Her', 'Anh về tới nhà chưa?', 'Are you home yet?', 'anh=you;về tới=get back to;nhà=home;chưa=yet?'],
        ['y', 'You', 'Anh đang nghĩ tới em.', 'I\'m thinking about you.', 'anh=I;đang=(right now);nghĩ tới=think about;em=you'],
        ['h', 'Her', 'Mình đi ăn nha.', 'Let\'s go and eat.', 'mình=we;đi=go;ăn=eat;nha=(OK?)'],
      ],
      after: [
        'Don\'t use tôi (I) or bạn (you) with her. They\'re for people you aren\'t close to, so from a boyfriend they sound cold.',
        'With everyone else, anh and em go back to being about age. Calling a younger waitress em is ordinary politeness, not flirting.',
      ],
      q: [
        { q: 'Which of these would sound cold to her?', options: ['Tôi nhớ bạn.', 'Anh nhớ em.', 'Anh cũng nhớ em.'], a: 0, optVi: true, why: 'tôi and bạn keep a distance. With her you\'re anh and she\'s em.' },
        { q: 'She says this. Who\'s going to eat?', qvi: 'Anh ơi, mình đi ăn nha.', options: ['Both of you', 'Only you', 'Only her'], a: 0, why: 'mình here is "we", the two of you.' },
      ],
    },
    {
      id: 'parents', title: 'Her mum and dad', sum: 'bác, cô or chú, and you are con',
      text: [
        'Call each of them <b>bác</b> and yourself <b>con</b>, which means "child". Both of them together are <b>hai bác</b>. bác is for people older than your own parents, and it\'s a respectful place to start.',
        'If they\'re clearly younger than your parents, <b>cô</b> for her mum and <b>chú</b> for her dad may suit them better. Ask her which one before you meet them.',
        'Then listen to what they call themselves, and use that. If her mum says "Cô mời con", she\'s cô from then on.',
      ],
      says: [
        ['y', 'You, to both of them', 'Dạ, con chào hai bác ạ.', 'Hello.', 'dạ=(respect);con=I;chào=greet;hai bác=both of you;ạ=(respect)'],
        ['m', 'Her mum', 'Con ăn cơm chưa?', 'Have you eaten yet?', 'con=you;ăn cơm=eat;chưa=yet?'],
        ['y', 'You, to her mum', 'Dạ, con ăn rồi ạ. Bác ăn cơm chưa ạ?', 'Yes, I have. Have you eaten?', 'dạ=(respect);con=I;ăn=eat;rồi=already;ạ=(respect);bác=you;ăn cơm=eat;chưa=yet?;ạ#2=(respect)'],
      ],
      after: [
        '<b>con or cháu?</b> con is the Southern habit, and it\'s what the other days here use. cháu is what the North uses. If they call you cháu, be cháu.',
        '<b>Not their first names.</b> That\'s friendly in English, but here it\'s rude to anyone your parents\' age.',
        '<b>Not ba or mẹ either</b>, even though that\'s what she says. It normally waits until you\'re married, or until they ask you to.',
        '<b>Keep the words in.</b> Friends often leave out "I" and "you". With her parents, say con and bác every time, start with dạ and finish with ạ.',
      ],
      q: [
        { q: 'Her mum says this. What do you call her from now on?', qvi: 'Cô mời con uống nước.', options: ['cô', 'bác', 'mẹ', 'chị'], a: 0, optVi: true, why: 'She called herself cô, so that\'s her word. You stay con.' },
        { q: 'You call her dad bác. How do you thank him?', options: ['Dạ, con cảm ơn bác ạ.', 'Dạ, bác cảm ơn con ạ.', 'Cảm ơn bạn nha.', 'Anh cảm ơn em.'], a: 0, optVi: true, why: 'You\'re con and he\'s bác. The second one is the wrong way round: it has him thanking you.' },
      ],
    },
    {
      id: 'family', title: 'The rest of her family', sum: 'Grandparents, brothers and sisters, aunts and uncles',
      text: [
        'Copy her. Apart from her parents, you can normally use the same word she does: if she says dì Lan, you say dì Lan too.',
      ],
      table: [
        ['Her grandfather, her grandmother', 'ông, bà', 'con', 'In Huế: ôn, mệ'],
        ['Her older brother, her older sister', 'anh, chị', 'em'],
        ['Her younger brother or sister', 'em', 'anh'],
        ['Her dad\'s older brother and his wife', 'bác', 'con'],
        ['Her dad\'s younger brother, and his wife', 'chú, thím', 'con'],
        ['Her dad\'s sister', 'cô', 'con', 'In Huế: o'],
        ['Her mum\'s sister', 'dì', 'con'],
        ['Her mum\'s brother, and his wife', 'cậu, mợ', 'con', 'mợ can be mự in the Centre'],
        ['The husband of a cô or dì', 'dượng', 'con'],
        ['Her little nieces and nephews', 'con', 'chú'],
      ],
      tableNote: 'This is how the Centre and South sort aunts and uncles, by side of the family. The North goes by age, so there a parent\'s older sister is bác too.',
      says: [
        ['y', 'You, to her older sister', 'Em chào chị.', 'Hello.', 'em=I;chào=greet;chị=you'],
        ['m', 'Her older sister', 'Em ngồi đây đi.', 'Have a seat here.', 'em=you;ngồi=sit;đây=here;đi=(go on)'],
        ['y', 'You, to her little brother', 'Em mấy tuổi rồi?', 'How old are you now?', 'em=you;mấy=how many;tuổi=years old;rồi=now'],
      ],
      after: [
        'Notice that you change. You\'re anh to her, em to her older sister and con to her mum, sometimes in the same minute.',
        'Place in the family can count for more than age. Her older brother may be anh to you even if he\'s younger than you, so ask her what he\'d like.',
      ],
      q: [
        { q: 'Her older sister hands you a drink. What do you say?', options: ['Dạ, em cảm ơn chị.', 'Anh cảm ơn em.', 'Con cảm ơn cô.'], a: 0, optVi: true, why: 'She\'s chị, so this time you\'re em.' },
        { q: 'What do you call yourself with her 12-year-old brother?', options: ['anh', 'em', 'con', 'tôi'], a: 0, optVi: true, why: 'He\'s em, so you\'re anh.' },
        { q: 'She\'s from Huế and tells you about "o Lan". Who\'s that?', options: ['Her dad\'s sister', 'Her grandmother', 'Her younger sister', 'Her cousin\'s baby'], a: 0, why: 'o is the Huế word for cô.' },
      ],
    },
    {
      id: 'friends', title: 'People your own age', sum: 'bạn and mình, and what to do with mày and tao',
      text: [
        '<b>bạn</b> means "friend". With people about your age, call them bạn and yourself <b>mình</b>. It\'s friendly, polite and hard to get wrong. You can also use their first name in place of bạn.',
        'A few years\' difference starts to count. Someone a bit older is anh or chị and you\'re em. Someone a bit younger is em and you\'re anh.',
      ],
      says: [
        ['f', 'Her friend', 'Bạn uống gì?', 'What will you have to drink?', 'bạn=you;uống=drink;gì=what'],
        ['y', 'You', 'Mình uống cà phê. Còn bạn?', 'I\'ll have coffee. And you?', 'mình=I;uống=drink;cà phê=coffee;còn=and;bạn=you'],
        ['f', 'Two close friends', 'Mày đi đâu đó?', 'Where are you off to?', 'mày=you;đi=go;đâu=where;đó=(so?)'],
      ],
      after: [
        'Her friends may call you anh because you\'re her boyfriend. If they do, call them em.',
        '<b>tao</b> (I) and <b>mày</b> (you) are for very close friends, and for arguments. In the Centre you may hear <b>mi</b> instead of mày. Know them by ear, but don\'t say them: from someone new they\'re rude.',
        'Friends in the North also say <b>tớ</b> (I) and <b>cậu</b> (you).',
      ],
      q: [
        { q: 'One of her friends says this to you. What do you call her?', qvi: 'Anh uống gì?', options: ['em', 'bạn', 'cô', 'anh'], a: 0, optVi: true, why: 'She made you anh, so she\'s em. Take the other half of the pair.' },
        { q: 'Two of her friends are laughing and calling each other mày. What do you do?', options: ['Keep using bạn and mình', 'Call them mày as well', 'Step in, they\'re fighting'], a: 0, why: 'Between close friends mày is normal. From someone they\'ve just met, it isn\'t.' },
      ],
    },
    {
      id: 'strangers', title: 'Strangers, shops and teachers', sum: 'A guide by age, and when tôi is right',
      text: ['With strangers you go by how old they look next to you. This is the guide for a man of about twenty.'],
      table: [
        ['A child or a younger teenager', 'em', 'anh'],
        ['About your age', 'bạn', 'mình'],
        ['Older than you, by up to 15 years or so', 'anh, chị', 'em'],
        ['About your parents\' age', 'chú, cô', 'con'],
        ['Older than your parents', 'bác', 'con'],
        ['Your grandparents\' age', 'ông, bà', 'con'],
        ['A teacher of any age', 'thầy, cô', 'em', 'thầy for a man, cô for a woman'],
      ],
      says: [
        ['y', 'You, to a woman of about 50', 'Cô ơi, cho con hỏi chút ạ.', 'Excuse me, could I ask you something?', 'cô=(her);ơi=excuse me;cho=let;con=me;hỏi=ask;chút=a little;ạ=(respect)'],
        ['y', 'You, to a waiter of about 30', 'Anh ơi, tính tiền giúp em.', 'Could I have the bill, please?', 'anh=(him);ơi=excuse me;tính tiền=add up the bill;giúp=help;em=me'],
        ['s', 'A shop assistant', 'Anh mua gì ạ?', 'What would you like to buy?', 'anh=you;mua=buy;gì=what;ạ=(respect)'],
      ],
      after: [
        'Calling out "Em ơi" or "Anh ơi" across a café is normal and polite. Staff may call you anh as a courtesy, even when they\'re older than you.',
        'Stuck between two? Guess older. Being called bác a little early is easily forgiven. Being called em by someone younger isn\'t.',
        '<b>tôi</b> is for when no family word fits: an office, a form, a speech, or someone whose age you can\'t judge. It\'s safe, but it keeps people at arm\'s length. <b>tui</b> is the relaxed version you\'ll hear in the Centre and South.',
      ],
      q: [
        { q: 'A woman of about 50 is selling fruit. How do you get her attention?', options: ['Cô ơi!', 'Em ơi!', 'Bạn ơi!', 'Con ơi!'], a: 0, optVi: true, why: 'About your parents\' age, and a woman, so cô.' },
        { q: 'You\'re about twenty and the waiter looks 30. How do you ask for the bill?', options: ['Anh ơi, tính tiền giúp em.', 'Em ơi, tính tiền giúp anh.', 'Con ơi, tính tiền giúp bác.'], a: 0, optVi: true, why: 'He\'s a bit older, so he\'s anh and you\'re em.' },
        { q: 'You have a Vietnamese teacher, a woman of 25. What do you call her, and yourself?', options: ['cô and em', 'em and anh', 'bạn and mình', 'bác and con'], a: 0, optVi: true, why: 'A teacher is cô or thầy at any age, and a student is em.' },
      ],
    },
    {
      id: 'others', title: 'He, she, we and everyone', sum: 'ấy, tụi mình, các and mọi người',
      text: [
        '<b>He and she.</b> Take the word you\'d call that person and add <b>ấy</b>. anh on its own is "you" or "I", but anh ấy is "he".',
      ],
      table: [
        ['He, a bit older than you', 'anh ấy', null, 'In the South: ảnh'],
        ['She, a bit older than you', 'chị ấy', null, 'In the South: chỉ'],
        ['She, any young woman', 'cô ấy', null, 'In the South: cổ'],
        ['He or she, your own age', 'bạn ấy', null],
        ['He, an old man. She, an old woman', 'ông ấy, bà ấy', null, 'In the South: ổng, bả'],
        ['He or she, a small child', 'nó', null, 'Also for animals. Rude about an adult'],
        ['They', 'họ', null],
        ['We, you and me together', 'mình, tụi mình', null, 'chúng ta in writing and speeches'],
        ['We, but not you', 'tụi tôi, chúng tôi', null],
        ['We, when talking to her parents', 'tụi con', null],
        ['All of you', 'các bạn, các anh, các em', null, 'các makes any of these words plural'],
        ['Everyone', 'mọi người', null],
      ],
      says: [
        ['h', 'Her, about her sister', 'Chị ấy là chị của em.', 'She\'s my older sister.', 'chị ấy=she;là=is;chị=older sister;của em=my'],
        ['h', 'Her, to her parents', 'Tụi con về rồi.', 'We\'re home.', 'tụi con=we;về=back;rồi=now'],
        ['y', 'You, at the table', 'Dạ, con mời mọi người ăn cơm.', 'Please, everyone, enjoy the meal.', 'dạ=(respect);con=I;mời=invite;mọi người=everyone;ăn cơm=to eat'],
      ],
      q: [
        { q: 'You\'re with her, talking to her parents. How do you say "we"?', options: ['tụi con', 'chúng ta', 'họ', 'các bạn'], a: 0, optVi: true, why: 'Alone you\'re con to them, so together you\'re tụi con.' },
        { q: 'A shop has put up this sign. Who\'s on holiday?', qvi: 'Chúng tôi nghỉ Tết.', options: ['The shop, not you', 'The shop and you', 'Only you'], a: 0, why: 'chúng tôi is "we" without the person being spoken to.' },
        { q: 'She says this. Who is she talking about?', qvi: 'Anh ấy vui lắm.', options: ['Another man', 'You', 'Herself'], a: 0, why: 'anh alone would be you. anh ấy is "he", someone else.' },
      ],
    },
    {
      id: 'unsure', title: 'When you\'re not sure', sum: 'Wait, ask, guess older, then switch',
      text: [
        '<b>Wait a moment.</b> People often call you something first. Take the other half of the pair: if they call you con, they\'re cô, chú or bác. If they call you em, they\'re anh or chị. If they call you anh, they\'re em.',
        '<b>Then ask.</b> Asking someone\'s age or birth year is a normal question in Vietnam, because it settles what to call each other.',
      ],
      says: [
        ['f', 'Someone about your age', 'Bạn sinh năm mấy?', 'What year were you born?', 'bạn=you;sinh=born;năm=year;mấy=which'],
        ['y', 'You, to an older woman', 'Dạ, con nên gọi là cô hay bác ạ?', 'Should I call you cô or bác?', 'dạ=(respect);con=I;nên=should;gọi là=call;cô=cô;hay=or;bác=bác;ạ=(respect)'],
        ['m', 'Her', 'Con gọi cô là được rồi.', 'Just call me cô.', 'con=you;gọi=call;cô=me cô;là được rồi=is fine'],
      ],
      after: [
        '<b>Getting it wrong is fine.</b> Someone will tell you the right word. Switch to it straight away and carry on.',
        '<b>The words can change later.</b> If an older person goes from calling you cháu to con, they\'re usually being warmer. Go with them and call yourself con.',
      ],
      q: [
        { q: 'A stranger calls you con. What could you call them?', options: ['cô, chú or bác', 'em', 'bạn', 'anh or chị'], a: 0, why: 'con goes with someone your parents\' age or older.' },
        { q: 'Her mum has always called you cháu. Today she calls you con. What\'s going on?', options: ['She\'s being warmer', 'She\'s annoyed with you', 'She\'s forgotten who you are'], a: 0, why: 'con is what parents call their own children. Call yourself con too.' },
      ],
    },
  ],
  // By ear: which person does the word point to?
  ear: [
    { q: 'Who\'s most likely saying this to you?', audio: 'Con ăn thêm đi.', options: ['Her mum', 'Her', 'A friend your age'], a: 0, why: 'She called you con: eat some more.', g: 'con=you;ăn=eat;thêm=more;đi=(go on)' },
    { q: 'Who\'s most likely saying this to you?', audio: 'Bạn khỏe không?', options: ['Someone your age', 'Her dad', 'Her'], a: 0, why: 'bạn is for people your own age: how are you?', g: 'bạn=you;khỏe=well;không=or not?' },
    { q: 'Whose house is she asking about?', audio: 'Nhà anh ở đâu?', options: ['Yours', 'Hers', 'Her parents\''], a: 0, why: 'nhà anh: the house of anh, and that\'s you.', g: 'nhà=house;anh=your;ở đâu=where' },
    { q: 'Who is she talking about?', audio: 'Anh ấy là bạn của em.', options: ['Another man', 'You', 'Her brother and you'], a: 0, why: 'anh ấy is "he": he\'s my friend.', g: 'anh ấy=he;là=is;bạn=friend;của em=my' },
    { q: 'How many people are you greeting?', audio: 'Dạ, con chào hai bác ạ.', options: ['Two', 'One', 'A whole room'], a: 0, why: 'hai is two: both her parents.' },
    { q: 'Who\'s most likely saying this to you?', audio: 'Em uống trà không?', options: ['Her older sister', 'Her mum', 'Her little brother'], a: 0, why: 'You\'re em to someone a bit older: would you like some tea?', g: 'em=you;uống=drink;trà=tea;không=or not?' },
    { q: 'Who\'s going?', audio: 'Tụi con đi nha bác.', options: ['Both of you', 'Only you', 'Her dad'], a: 0, why: 'tụi con is "we" when you\'re talking to someone older: we\'re off now.', g: 'tụi con=we;đi=go;nha=(OK?);bác=(to bác)' },
    { q: 'Who loves whom?', audio: 'Anh cũng thương em.', options: ['You love her', 'She loves you'], a: 0, why: 'anh is always you, and anh comes first.', g: 'anh=I;cũng=also;thương=love;em=you' },
  ],
  // These come back on later days, like the phrases of any other day. Same form as in data/hear.js, but each has its own speaker.
  lines: [
    { who: 'h', v: '{Y} ơi, {h} đây.', e: 'Hey, it\'s me.', r: '{U}, {y} nghe nè.', re: 'Yes, I\'m listening.', gap: ['đây', 'đầy', 'đẩy'], g: 'ơi=hey;đây=here', rg: 'nghe=listen;nè=(here)', note: 'What she might say when you pick up the phone.' },
    { who: 'h', v: 'Ba mẹ {h} muốn gặp {y}.', e: 'My parents want to meet you.', r: 'Vậy {y} gọi ba mẹ {h} là gì?', re: 'So what do I call your parents?', gap: ['gặp', 'gấp', 'gập'], g: 'ba mẹ=parents;{h}=my;muốn=want;gặp=to meet;{y}=you', rg: 'vậy=so;{y}=I;gọi=call;ba mẹ=parents;{h}=your;là gì=what' },
    { who: 'm', v: 'Con gọi cô là được rồi.', e: 'Just call me cô.', r: 'Dạ, con cảm ơn cô ạ.', re: 'Thank you.', gap: ['gọi', 'gói', 'gỏi'], g: 'con=you;gọi=call;cô=me cô;là được rồi=is fine', rg: 'dạ=(respect);con=I;cảm ơn=thank;cô=you;ạ=(respect)', note: 'She has told you her word. Use cô from now on, and stay con.' },
    { who: 'm', v: 'Hai con vô nhà đi.', e: 'Come in, you two.', r: 'Dạ, tụi con chào bác ạ.', re: 'Hello, from both of us.', gap: ['nhà', 'nhá', 'nhả'], g: 'hai con=you two;vô=come into;nhà=house;đi=(go on)', rg: 'dạ=(respect);tụi con=we;chào=greet;bác=you;ạ=(respect)', note: 'vô is the Centre and South word for vào, to go in.' },
    { who: 'f', v: 'Bạn sinh năm mấy?', e: 'What year were you born?', r: 'Mình bằng tuổi bạn.', re: 'I\'m the same age as you.', gap: ['năm', 'nằm', 'nắm'], g: 'bạn=you;sinh=born;năm=year;mấy=which', rg: 'mình=I;bằng tuổi=the same age as;bạn=you' },
    { who: 'f', v: 'Vậy mình gọi nhau là bạn nha.', e: 'Then let\'s call each other bạn.', r: 'Ừ, gọi vậy cho dễ.', re: 'Sure, that\'s easier.', gap: ['nhau', 'nhàu', 'nhao'], g: 'vậy=then;mình=we;gọi=call;nhau=each other;là=as;bạn=bạn;nha=(OK?)', rg: 'ừ=yes;gọi=call;vậy=like that;cho dễ=to make it easy' },
  ],
  scene: { set: 'You and her arrive at her family\'s house. Her mum opens the door, and her older sister is inside.', lines: [
    ['h', 'Mẹ ơi, tụi con về rồi.', 'Mum, we\'re home.', 'mẹ=mum;ơi=(hey);tụi con=we;về=back;rồi=now'],
    ['y', 'Dạ, con chào bác ạ.', 'Hello.', 'dạ=(respect);con=I;chào=greet;bác=you;ạ=(respect)'],
    ['m', 'Chào con. Con gọi cô là được rồi.', 'Hello. Just call me cô.', 'chào=hello;con=you;con#2=you;gọi=call;cô=me cô;là được rồi=is fine'],
    ['y', 'Dạ, con cảm ơn cô ạ.', 'Thank you.', 'dạ=(respect);con=I;cảm ơn=thank;cô=you;ạ=(respect)'],
    ['h', '{Y} ơi, đây là chị của {h}.', 'This is my older sister.', 'ơi=hey;đây=this;là=is;chị=older sister;của=of;{h}=me'],
    ['y', 'Dạ, em chào chị.', 'Hello.', 'dạ=(respect);em=I;chào=greet;chị=you'],
    ['m', 'Chào em. Em ngồi đây đi.', 'Hello. Have a seat here.', 'chào=hello;em=you;em#2=you;ngồi=sit;đây=here;đi=(go on)'],
  ], q: [
    { q: 'What does her mum want you to call her?', options: ['cô', 'bác', 'mẹ'], a: 0 },
    { q: 'What are you when you talk to her sister?', options: ['em', 'anh', 'con'], a: 0 },
  ] },
  // [what the lesson says, how sure it is, link]
  sources: [
    ['Words come in pairs, and each word stays with the person whoever is talking', 'Every source agrees on this.', 'https://en.wikipedia.org/wiki/Pronouns_in_Vietnamese'],
    ['A boyfriend is anh and a girlfriend is em, whoever is older. tôi sounds cold to someone close. If you\'re stuck, guess older', 'From one language-learning app\'s guide.', 'https://langi.app/blog/vietnamese-pronouns-guide'],
    ['con is more Southern and cháu more Northern', 'Sources agree about the North and South. They say much less about Huế and Đà Nẵng, so check this one with her.', 'https://elon.io/grammar/vietnamese/pronouns-address/con-and-chau-addressed-downward'],
    ['How the Centre and South name aunts and uncles, and the Huế words o, mạ and mự', 'From a long article in Vietnamese by one writer. Families differ, so her family\'s own habit wins.', 'https://nguoivietboston.com/?p=35769'],
    ['bác, or cô and chú, for a girlfriend\'s parents', 'The least certain part. Vietnamese people asking each other online give different answers, mostly by age.', ''],
  ],
};
