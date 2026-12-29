// Word order: how Vietnamese sentences are put together. A guide to read, part by part, with a few questions after each.
// js/order.js shows it (Lessons, Beginner). In the examples anh is "you" and em is "her", as in day 0.
//
// part: { id, title, sum: one line for the list, text, sets, table, pieces, after, q, build }   (<b> and <i> allowed in text and after)
//   set:    { lead, cols, rows, hi }  rows line up in columns, so the same slot can be compared from line to line
//     row:  [who says it ('' = it doesn't matter), 'word=meaning|word=meaning', the English]   hi: the column to highlight
//   table:  question words: [word, meaning, example, the example's English]
//   pieces: a long sentence taken apart: { rows: [question, vietnamese, word for word], en }
//   q:      the same shape as in data/day0.js
//   build:  { v, e, g: word meanings, extra: tiles that don't belong, alt: other right answers }
window.ORDER = [
  {
    id: 'who', title: 'Who, does what, to what', sum: 'The part that matches English',
    text: [
      'A plain sentence runs in the same order as in English: who, then what they do, then what they do it to.',
      'In these examples <i>anh</i> is you and <i>em</i> is her, as in day 0.',
    ],
    sets: [
      { cols: ['Who', 'Does', 'To what'], rows: [
        ['', 'Anh=I|yêu=love|em.=you', 'I love you.'],
        ['', 'Anh=I|uống=drink|trà.=tea', 'I drink tea.'],
        ['', 'Mẹ=mum|nấu=cook|cơm.=rice', 'Mum is cooking rice.'],
      ] },
    ],
    after: [
      'The verb never changes. <i>uống</i> is drink, drinks, drank and drinking. Other words in the sentence tell you when.',
      'Swap the two ends and you swap the meaning. <i>Em yêu anh</i> is her loving you.',
    ],
    q: [
      { q: 'She says this. Who\'s calling whom?', qvi: 'Mẹ gọi anh.', options: ['Mum is calling you', 'You\'re calling Mum'], a: 0, why: 'Whoever comes first is the one doing it.' },
      { q: 'What does this mean?', qvi: 'Mẹ uống trà.', options: ['Mum drinks tea', 'Tea for Mum', 'Mum\'s tea'], a: 0, why: 'Who, does, what: mum, drink, tea.' },
    ],
    build: { v: 'Anh uống cà phê.', e: 'I drink coffee.', g: 'anh=I;uống=drink;cà phê=coffee', extra: ['là'] },
  },
  {
    id: 'thing', title: 'The thing first, then its description', sum: '"House big" for "big house"',
    text: [
      'English describes first and names the thing last: a big house. Vietnamese names the thing first, so you know what\'s being talked about before you hear what it\'s like.',
      'Every extra detail goes on the right. <i>này</i> (this) and <i>đó</i> (that) go right at the end.',
    ],
    sets: [
      { cols: ['The thing', 'What it\'s like', 'Which one'], hi: 0, rows: [
        ['', 'nhà=house|lớn=big', 'a big house'],
        ['', 'trà=tea|nóng=hot', 'hot tea'],
        ['', 'áo=shirt|đỏ=red|này=this', 'this red shirt'],
        ['', 'quán=café|nhỏ=small|đó=that', 'that small café'],
      ] },
      { lead: '<b>Numbers are the exception.</b> They go in front, as in English. Most things also need a small counting word after the number.', cols: ['How many', 'Counting word', 'The thing', 'What it\'s like'], hi: 2, rows: [
        ['', 'hai=two|ly=cup|trà=tea|nóng=hot', 'two cups of hot tea'],
        ['', 'ba=three|con=(animal)|mèo=cat|đen=black', 'three black cats'],
      ] },
    ],
    after: [
      '<b>này closes off the thing.</b> Whatever comes after it is a new piece of the sentence. <i>món cay này</i> is "this spicy dish", but <i>Món này cay</i> is "This dish is spicy".',
    ],
    q: [
      { q: 'How do you say "hot coffee"?', options: ['cà phê nóng', 'nóng cà phê'], a: 0, optVi: true, why: 'Name the thing first, then say what it\'s like.' },
      { q: 'What does this mean?', qvi: 'Áo này đẹp.', options: ['This shirt is nice', 'this nice shirt', 'Is this shirt nice?'], a: 0, why: 'này closes off "this shirt". What follows is the statement.' },
    ],
    build: { v: 'Anh thích trà nóng.', e: 'I like hot tea.', g: 'anh=I;thích=like;trà=tea;nóng=hot', extra: ['là'] },
  },
  {
    id: 'owner', title: 'The owner comes second', sum: '"House your" for "your house"',
    text: [
      'An owner is one more detail about the thing, so it goes after it too. There\'s no separate word for "my" or "your". You just put the person second.',
    ],
    sets: [
      { cols: ['The thing', 'Whose'], hi: 1, rows: [
        ['', 'nhà=house|em=your', 'your house'],
        ['', 'mẹ=mum|anh=my', 'my mum'],
        ['', 'xe=motorbike|của anh=of me', 'my motorbike'],
      ] },
      { lead: '<b>For a chain of owners, read from the right.</b> You, mum, friend: your mum\'s friend.', rows: [
        ['', 'bạn=friend|của=of|mẹ=mum|em=your', 'your mum\'s friend'],
      ] },
    ],
    after: [
      '<i>của</i> means "of" or "belonging to". It\'s often left out with family, home and other things close to you.',
    ],
    q: [
      { q: 'What does this mean?', qvi: 'xe của mẹ em', options: ['your mum\'s motorbike', 'your motorbike', 'Your mum has a motorbike'], a: 0, why: 'Motorbike, of, mum, your. Read it from the right and you get the English.' },
      { q: 'You\'re talking to her. How do you say "your friend"?', options: ['bạn em', 'em bạn'], a: 0, optVi: true, why: 'The friend comes first, then whose friend it is.' },
    ],
    build: { v: 'Đây là mẹ anh.', e: 'This is my mum.', g: 'đây=this;là=is;mẹ=mum;anh=my', extra: ['ở'] },
  },
  {
    id: 'is', title: 'Three ways to say "is"', sum: 'No word, là or ở, depending on what follows',
    text: [
      'English uses "am", "is" and "are" for everything. Vietnamese has three versions, and what comes next decides which one you need.',
    ],
    sets: [
      { cols: ['Who', '"Is"', 'What'], hi: 1, rows: [
        ['', 'Anh=I|=no word|mệt.=tired', 'I\'m tired.'],
        ['', 'Đây=this|là=is|mẹ anh.=my mum', 'This is my mum.'],
        ['', 'Anh=I|ở=at|nhà.=home', 'I\'m at home.'],
      ] },
    ],
    after: [
      '<b>No word</b> before something that describes: tired, hungry, beautiful, far.',
      '<b>là</b> when the two sides are the same person or thing.',
      '<b>ở</b> before a place. On its own it covers "is at", "is in" and "lives in". That\'s why there\'s no "is" in <i>Nhà em ở đâu?</i>',
    ],
    q: [
      { q: 'How do you say "I\'m hungry"?', options: ['Anh đói.', 'Anh là đói.', 'Anh ở đói.'], a: 0, optVi: true, why: 'Hungry describes you, so there\'s no word for "am".' },
      { q: 'Mum is at home. Which word goes in the gap: Mẹ … nhà?', options: ['ở', 'là', 'No word at all'], a: 0, why: 'Home is a place, so it takes ở.' },
    ],
    build: { v: 'Nhà anh ở Huế.', e: 'My house is in Huế.', g: 'nhà=house;anh=my;ở=in;huế=Huế', extra: ['là'] },
  },
  {
    id: 'question', title: 'Question words wait where the answer goes', sum: 'Why "Nhà em ở đâu?" ends with đâu',
    text: [
      'English pulls the question word to the front and moves the rest around: "Where is your house?" Vietnamese moves nothing. The question word sits where the answer will go.',
      'To answer, swap the question word for the answer and keep everything else.',
    ],
    sets: [
      { hi: 3, rows: [
        ['You', 'Nhà=house|em=your|ở=at|đâu?=where', 'Where\'s your house?'],
        ['Her', 'Nhà=house|em=my|ở=in|Đà Nẵng.=Đà Nẵng', 'My house is in Đà Nẵng.'],
      ] },
      { hi: 2, rows: [
        ['You', 'Em=you|ăn=eat|gì?=what', 'What are you eating?'],
        ['Her', 'Em=I|ăn=eat|phở.=phở', 'I\'m eating phở.'],
      ] },
      { lead: '<b>If you\'re asking who did it, the answer goes at the front.</b> So that\'s where the question word goes.', hi: 0, rows: [
        ['You', 'Ai=who|gọi=call|em?=you', 'Who called you?'],
        ['Her', 'Mẹ=mum|gọi=call|em.=me', 'Mum called me.'],
      ] },
    ],
    table: [
      ['gì', 'what', 'Em uống gì?', 'What are you drinking?'],
      ['ai', 'who', 'Em đi với ai?', 'Who are you going with?'],
      ['đâu', 'where', 'Em đi đâu?', 'Where are you going?'],
      ['nào', 'which', 'Em thích cái nào?', 'Which one do you like?'],
      ['mấy', 'how many', 'Em mua mấy cái?', 'How many are you buying?'],
      ['bao nhiêu', 'how much', 'Cái này bao nhiêu?', 'How much is this?'],
      ['khi nào', 'when', 'Khi nào em về?', 'When are you coming back?'],
      ['sao', 'why', 'Sao em buồn?', 'Why are you sad?'],
    ],
    after: [
      '<b>The last two are different.</b> <i>sao</i> and <i>tại sao</i> (why) usually go at the front, as in English. <i>khi nào</i> and <i>bao giờ</i> (when) go at the front for the future and at the end for the past: <i>Em về khi nào?</i> is "When did you get back?"',
    ],
    q: [
      { q: 'She asks you this. Which answer fits?', qvi: 'Anh đi đâu?', options: ['Anh đi chợ.', 'Chợ đi anh.', 'Đi chợ anh.'], a: 0, optVi: true, why: 'Keep the sentence and swap đâu for the place: I\'m going to the market.' },
      { q: 'How do you ask "What are you drinking?"', options: ['Em uống gì?', 'Gì em uống?', 'Gì uống em?'], a: 0, optVi: true, why: 'The drink comes after the verb, so gì does too.' },
    ],
    build: { v: 'Nhà em ở đâu?', e: 'Where\'s your house?', g: 'nhà=house;em=your;ở=at;đâu=where', extra: ['là'] },
  },
  {
    id: 'yesno', title: 'For yes or no, add a word at the end', sum: 'không? and chưa?',
    text: [
      'English flips the words over: "You are tired" becomes "Are you tired?" Vietnamese leaves the sentence as it is and adds one word at the end.',
      '<i>không</i> at the end asks "or not?" and <i>chưa</i> asks "yet?"',
    ],
    sets: [
      { hi: 2, rows: [
        ['Her', 'Em=I|mệt.=tired', 'I\'m tired.'],
        ['You', 'Em=you|mệt=tired|không?=or not', 'Are you tired?'],
      ] },
      { hi: 2, rows: [
        ['You', 'Em=you|ăn=eat|chưa?=yet', 'Have you eaten yet?'],
        ['Her', 'Em=I|ăn=eat|rồi.=already', 'I\'ve already eaten.'],
      ] },
    ],
    after: [
      'You\'ll often hear <i>có</i> in front of the main word too: <i>Em có mệt không?</i> It means the same.',
      '<b>To answer, repeat the main word.</b> <i>Mệt</i> is yes and <i>Không mệt</i> is no. After <i>chưa</i>, say <i>Rồi</i> (already) or <i>Chưa</i> (not yet).',
    ],
    q: [
      { q: 'You say this. What does it mean?', qvi: 'Anh không mệt.', options: ['I\'m not tired', 'Are you tired?', 'I\'m tired'], a: 0, why: 'Before the main word, không means "not". It only asks a question when it comes last.' },
      { q: 'She asks you this, and you have. What do you say?', qvi: 'Anh ăn cơm chưa?', options: ['Anh ăn rồi.', 'Anh chưa ăn.', 'Anh ăn không?'], a: 0, optVi: true, why: 'rồi is the "already" that answers chưa.' },
    ],
    build: { v: 'Em đói không?', e: 'Are you hungry?', g: 'em=you;đói=hungry;không=or not?', extra: ['là'] },
  },
  {
    id: 'before', title: 'Not, will and also go before the verb', sum: 'không, đang, sẽ, cũng',
    text: [
      'The small words that change a verb sit straight in front of it. They work the same way in front of words like "hungry" and "tired".',
    ],
    sets: [
      { cols: ['Who', 'Small word', 'Does'], hi: 1, rows: [
        ['', 'Anh=I|không=not|hiểu.=understand', 'I don\'t understand.'],
        ['', 'Anh=I|đang=(right now)|ăn.=eat', 'I\'m eating.'],
        ['', 'Anh=I|sẽ=will|gọi.=call', 'I\'ll call.'],
        ['', 'Anh=I|cũng=also|đói.=hungry', 'I\'m hungry too.'],
      ] },
    ],
    after: [
      'You can stack them. <i>Anh cũng không biết</i> is "I also not know": I don\'t know either.',
      '<i>đã</i> goes here too and marks the past, but people often leave it out. <i>rồi</i> (already) is the odd one: it goes at the end, as in <i>Anh ăn rồi</i>.',
    ],
    q: [
      { q: 'How do you say "I don\'t like it"?', options: ['Anh không thích.', 'Anh thích không?', 'Không anh thích.'], a: 0, optVi: true, why: 'không goes straight before the verb. At the end it would be asking a question.' },
      { q: 'How do you say "I love you too"?', options: ['Anh cũng yêu em.', 'Anh yêu em cũng.', 'Anh yêu cũng em.'], a: 0, optVi: true, why: 'cũng goes before the verb, not at the end like "too".' },
    ],
    build: { v: 'Anh đang uống cà phê.', e: 'I\'m drinking coffee.', g: 'anh=I;đang=(right now);uống=drink;cà phê=coffee', extra: ['là'] },
  },
  {
    id: 'when', title: 'Time first, place last', sum: '"Tonight I eat at home"',
    text: [
      'The time usually opens the sentence, and the place goes after the action.',
      'Verbs never change, so the time word is often the only thing that tells you when something happens.',
    ],
    sets: [
      { cols: ['When', 'Who', 'Does', 'Where'], hi: 0, rows: [
        ['', 'Tối nay=tonight|anh=I|ăn cơm=eat|ở nhà.=at home', 'Tonight I\'m eating at home.'],
        ['', 'Hôm qua=yesterday|anh=I|đi=go|Huế.=Huế', 'Yesterday I went to Huế.'],
        ['', 'Mai=tomorrow|anh=I|làm việc=work|ở nhà.=at home', 'Tomorrow I\'m working at home.'],
      ] },
    ],
    after: [
      'The time can go at the end as well. <i>Mai anh đi Huế</i> and <i>Anh đi Huế ngày mai</i> both mean "I\'m going to Huế tomorrow".',
    ],
    q: [
      { q: 'When did this happen?', qvi: 'Hôm qua anh gọi em.', options: ['Yesterday', 'Today', 'It hasn\'t happened yet'], a: 0, why: 'gọi looks the same at any time. hôm qua is what tells you it was yesterday.' },
      { q: 'How do you say "Tomorrow I\'m going to Huế"?', options: ['Mai anh đi Huế.', 'Mai đi anh Huế.', 'Huế anh mai đi.'], a: 0, optVi: true, why: 'When, who, does, where.' },
    ],
    build: { v: 'Tối nay anh ăn cơm ở nhà.', e: 'Tonight I\'m eating at home.', g: 'tối nay=tonight;anh=I;ăn cơm=eat;ở=at;nhà=home', extra: ['là'], alt: ['Anh ăn cơm ở nhà tối nay.', 'Tối nay anh ở nhà ăn cơm.', 'Anh tối nay ăn cơm ở nhà.'] },
  },
  {
    id: 'end', title: 'Small words at the end set the tone', sum: 'nha, đi, hả and ạ',
    text: [
      'The last word is often there for feeling, not meaning. It softens, urges or checks, a bit like "OK?" or "right?" in English. Take it off and the sentence still says the same thing.',
    ],
    sets: [
      { cols: ['The sentence', 'The tone'], hi: 1, rows: [
        ['', 'Mình đi ăn=we go eat|nha.=(OK?)', 'Let\'s go and eat, OK?'],
        ['', 'Em ăn=you eat|đi.=(go on)', 'Go on, eat.'],
        ['', 'Em về rồi=you back already|hả?=(right?)', 'You\'re back already?'],
        ['', 'Con chào bác=I greet you|ạ.=(respect)', 'Hello. (to someone older)'],
      ] },
    ],
    after: [
      '<i>nha</i> is what you\'ll hear in the Centre and South. In the North it\'s <i>nhé</i>.',
      '<b>"I" and "you" often disappear.</b> When it\'s clear who\'s meant, people leave them out. <i>Ăn cơm chưa?</i> is "Have you eaten yet?" with no "you" in it. Keep them in with older people, because leaving them out can sound abrupt.',
    ],
    q: [
      { q: 'You say this to her. What is đi doing here?', qvi: 'Em ăn đi.', options: ['Urging her to eat', 'Saying she\'s leaving', 'Asking if she\'s eaten'], a: 0, why: 'After another verb, at the end, đi is "go on" and not "go".' },
      { q: 'Someone says this to you. Who is it about?', qvi: 'Ăn cơm chưa?', options: ['You', 'The person asking', 'Someone else'], a: 0, why: 'The "you" is left out because it\'s obvious: have you eaten yet?' },
    ],
    build: { v: 'Mình đi ăn nha.', e: 'Let\'s go and eat, OK?', g: 'mình=we;đi=go;ăn=eat;nha=(OK?)', extra: ['là'] },
  },
  {
    id: 'long', title: 'Taking a long sentence apart', sum: 'Work through it in pieces, left to right',
    text: [
      'When a sentence looks like a jumble, don\'t try to rearrange it into English. Split it into pieces and ask the same questions each time.',
    ],
    pieces: [
      { rows: [['When?', 'Tối nay', 'tonight'], ['Who?', 'anh', 'I'], ['Does what?', 'đi ăn phở', 'go eat phở'], ['Who with?', 'với hai người bạn của em.', 'with two (person) friend of you']], en: 'Tonight I\'m going to eat phở with two of your friends.' },
      { rows: [['Who?', 'Mẹ của em', 'mum of you'], ['Does what?', 'thích ăn', 'like eat'], ['What?', 'món gì?', 'dish what']], en: 'What dish does your mum like to eat?' },
    ],
    after: [
      '<b>Inside each piece</b>, find the thing first, then read what follows as details about it.',
      '<b>Then check the last word.</b> <i>không</i>, <i>chưa</i>, <i>hả</i> or a question word there turns the whole sentence into a question.',
    ],
    q: [
      { q: 'You ask her this. What does it mean?', qvi: 'Bạn của em làm việc ở đâu?', options: ['Where does your friend work?', 'Where is your friend?', 'Who do you work with?'], a: 0, why: 'Friend of you, work, at where.' },
      { q: 'You say this. What does it mean?', qvi: 'Hôm qua mẹ anh nấu món này.', options: ['Yesterday my mum cooked this dish', 'My mum cooks this dish every day', 'My mum is cooking this dish now'], a: 0, why: 'When: yesterday. Who: my mum. Does what: cook. What: this dish.' },
    ],
    build: { v: 'Mẹ em thích uống gì?', e: 'What does your mum like to drink?', g: 'mẹ=mum;em=your;thích=like;uống=drink;gì=what', extra: ['là'] },
  },
];
