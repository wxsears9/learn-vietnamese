// Course content. Each word/phrase: [Northern (default), English, Southern variant or "", note]
// Units group lessons. Keep ids stable: progress is stored by id.
window.UNITS = [
  { id: 'u1', title: 'Sounds & first words', lessons: ['tones', 'greet', 'polite'] },
  { id: 'u2', title: 'Numbers & me', lessons: ['num1', 'num2', 'intro', 'family'] },
  { id: 'u3', title: 'Asking & eating', lessons: ['questions', 'food', 'restaurant'] },
  { id: 'u4', title: 'Time', lessons: ['days', 'months', 'clock'] },
  { id: 'u5', title: 'Building sentences', lessons: ['verbs', 'tense', 'adj', 'classifiers'] },
  { id: 'u6', title: 'Out and about', lessons: ['shopping', 'colors', 'directions', 'places'] },
  { id: 'u7', title: 'Daily life', lessons: ['weather', 'body', 'feelings', 'home'] },
  { id: 'u8', title: 'Your world', lessons: ['work', 'hobbies', 'travel'] },
  { id: 'u9', title: 'Sounding natural', lessons: ['compare', 'connect', 'particles'] },
];

window.LESSONS = {
  tones: {
    title: 'The six tones', vi: 'Sáu thanh điệu', tones: true,
    notes: [
      ['Tones change meaning', 'Vietnamese has six tones (five marks plus no mark). The same letters with a different tone are a completely different word: <b>ma</b> ghost, <b>mà</b> but, <b>má</b> mother/cheek, <b>mả</b> grave, <b>mã</b> horse/code, <b>mạ</b> rice seedling.'],
      ['The tone marks', '<b>ngang</b> (no mark, a) level, mid pitch · <b>huyền</b> (à) low, falling gently · <b>sắc</b> (á) high, rising · <b>hỏi</b> (ả) dips down then up · <b>ngã</b> (ã) rises with a break in the voice · <b>nặng</b> (ạ) low, short and heavy, cut off.'],
      ['Special letters', '<b>đ</b> is a hard "d" (like English d). Plain <b>d</b> sounds like "z" in the North and "y" in the South. <b>ă â ê ô ơ ư</b> are separate vowels: ơ ≈ "uh", ư ≈ "oo" said with a smile, â/ă are short vowels.'],
      ['North vs South', 'In the South, <b>hỏi</b> and <b>ngã</b> sound the same, and <b>d, gi, v</b> are often pronounced like "y". Use the dialect switch in Settings; the app shows Southern words when they differ.'],
    ],
    words: [
      ['ma', 'ghost', '', 'ngang: level tone'],
      ['mà', 'but; that', '', 'huyền: low falling'],
      ['má', 'mother (South); cheek', '', 'sắc: high rising'],
      ['mả', 'grave, tomb', '', 'hỏi: dipping'],
      ['mã', 'horse (Sino-Vietnamese); code', '', 'ngã: broken rising'],
      ['mạ', 'rice seedling', '', 'nặng: low heavy'],
      ['ba', 'three; dad (South)', ''],
      ['bà', 'grandmother; Mrs.', ''],
      ['bá', 'aunt (father\'s older sister, North); to put an arm around', ''],
      ['bả', 'bait, poison bait', ''],
      ['bã', 'dregs, residue', ''],
      ['bạ', 'at random, indiscriminately', ''],
    ],
    phrases: [],
  },

  greet: {
    title: 'Hello & who is who', vi: 'Chào hỏi',
    notes: [
      ['There is no single "you"', 'Vietnamese picks pronouns by age and relationship. To a man a bit older than you say <b>anh</b>, a woman a bit older <b>chị</b>, someone younger <b>em</b>, someone a bit younger than your parents <b>chú</b> (man) / <b>cô</b> (woman), older than your parents <b>bác</b>, grandparents\' age <b>ông</b> / <b>bà</b>. Friends of the same age use <b>bạn</b>. You refer to yourself with the matching word (e.g. talking to "anh", you are "em").'],
      ['Saying hello', '<b>Chào</b> + pronoun is the everyday greeting: <i>Chào anh</i>, <i>Chào chị</i>. <b>Xin chào</b> is more formal, good for strangers or groups. Add <b>ạ</b> at the end to be extra polite to elders: <i>Cháu chào bà ạ</i>.'],
      ['He / she', 'Add <b>ấy</b>: anh ấy (he), chị ấy (she), em ấy. In the South people often merge them with a tone: <b>ảnh</b>, <b>chỉ</b>, <b>ổng</b>, <b>bả</b>.'],
    ],
    words: [
      ['xin chào', 'hello (formal)'],
      ['chào', 'hello; goodbye (with a pronoun)'],
      ['tạm biệt', 'goodbye'],
      ['hẹn gặp lại', 'see you again'],
      ['tôi', 'I, me (neutral, polite)'],
      ['mình', 'I, me (friendly); we'],
      ['bạn', 'you (friend, peer); friend'],
      ['anh', 'you (man a bit older); older brother'],
      ['chị', 'you (woman a bit older); older sister'],
      ['em', 'you (younger person); younger sibling'],
      ['ông', 'you (older man); grandfather; Mr.'],
      ['bà', 'you (older woman); grandmother; Mrs.'],
      ['cô', 'you (woman younger than your parents); aunt; female teacher; Miss'],
      ['chú', 'you (man younger than your father); uncle'],
      ['chúng tôi', 'we (not including the listener)'],
      ['chúng ta', 'we (including the listener)'],
      ['anh ấy', 'he (him)', 'ảnh'],
      ['chị ấy', 'she (her)', 'chỉ'],
      ['khỏe', 'healthy, well'],
      ['vui', 'happy, glad'],
    ],
    phrases: [
      ['Chào anh!', 'Hello! (to an older man)'],
      ['Bạn có khỏe không?', 'How are you?'],
      ['Tôi khỏe, cảm ơn.', 'I\'m fine, thank you.'],
      ['Còn bạn thì sao?', 'And how about you?'],
      ['Rất vui được gặp bạn.', 'Very nice to meet you.'],
      ['Hẹn gặp lại!', 'See you again!'],
      ['Chúc ngủ ngon.', 'Good night.'],
    ],
  },

  polite: {
    title: 'Please, thanks & sorry', vi: 'Lịch sự',
    notes: [
      ['Yes', 'In the North a polite "yes" is <b>vâng</b>; in the South it is <b>dạ</b>. Dạ is also used everywhere to politely answer when someone calls you. <b>Có</b> means "yes" in answer to a "có … không?" question.'],
      ['No / not', '<b>Không</b> means "no" and also "not": <i>Tôi không hiểu</i> (I don\'t understand). In casual Southern speech it often sounds like <b>hông</b>.'],
      ['Being polite', 'Vietnamese doesn\'t use "please" as much as English. Politeness comes from pronouns and the particle <b>ạ</b>. <b>Làm ơn</b> (please, do me a favour) is for real requests or getting attention.'],
    ],
    words: [
      ['cảm ơn', 'thank you', 'cám ơn'],
      ['cảm ơn nhiều', 'thank you very much', 'cám ơn nhiều'],
      ['không có gì', 'you\'re welcome'],
      ['xin lỗi', 'sorry; excuse me'],
      ['không sao', 'it\'s okay, no problem'],
      ['vâng', 'yes (polite)', 'dạ'],
      ['có', 'yes; to have; there is'],
      ['không', 'no; not; zero'],
      ['được', 'okay; can; to be allowed'],
      ['không được', 'not allowed; can\'t'],
      ['làm ơn', 'please (do me a favour)'],
      ['ạ', 'polite particle (end of sentence)'],
      ['hiểu', 'to understand'],
      ['nói', 'to speak, to say'],
      ['tiếng Việt', 'Vietnamese (language)'],
      ['tiếng Anh', 'English (language)'],
      ['một chút', 'a little', 'một chút xíu'],
      ['lại', 'again'],
    ],
    phrases: [
      ['Tôi không hiểu.', 'I don\'t understand.'],
      ['Bạn nói lại được không?', 'Could you say that again?'],
      ['Làm ơn nói chậm lại.', 'Please speak more slowly.'],
      ['Bạn có nói tiếng Anh không?', 'Do you speak English?'],
      ['Tôi nói tiếng Việt một chút.', 'I speak a little Vietnamese.'],
      ['Cái này tiếng Việt nói thế nào?', 'How do you say this in Vietnamese?', 'Cái này tiếng Việt nói sao?'],
      ['Xin lỗi, không sao đâu.', 'Sorry. — It\'s no problem.'],
    ],
  },

  num1: {
    title: 'Numbers 0–10', vi: 'Số đếm',
    notes: [
      ['Counting', 'không (0), một, hai, ba, bốn, năm, sáu, bảy, tám, chín, mười (10). Listen carefully to the tones: <b>năm</b> (5) and <b>nằm</b> (to lie down) are different words.'],
      ['How many?', '<b>Mấy</b> asks "how many" when you expect a small number (under ~10): <i>Mấy người?</i> <b>Bao nhiêu</b> is for any amount, and for prices.'],
    ],
    words: [
      ['không', 'zero'], ['một', 'one'], ['hai', 'two'], ['ba', 'three'], ['bốn', 'four'],
      ['năm', 'five'], ['sáu', 'six'], ['bảy', 'seven'], ['tám', 'eight'], ['chín', 'nine'], ['mười', 'ten'],
      ['số', 'number'],
      ['mấy', 'how many (small number)'],
      ['bao nhiêu', 'how many; how much'],
      ['đếm', 'to count'],
    ],
    phrases: [
      ['Bạn đi mấy người?', 'How many people are in your group?'],
      ['Tôi có hai em gái.', 'I have two younger sisters.'],
      ['Một, hai, ba, dô!', 'One, two, three, cheers!'],
    ],
  },

  num2: {
    title: 'Big numbers & money', vi: 'Số lớn và tiền',
    notes: [
      ['Tens', '20 is <b>hai mươi</b> (mười becomes mươi). After mươi, 1 becomes <b>mốt</b> (21 = hai mươi mốt), 4 often becomes <b>tư</b> (24 = hai mươi tư), and 5 becomes <b>lăm</b> (25 = hai mươi lăm; 15 = mười lăm).'],
      ['Hundreds and zeros', '105 = một trăm <b>linh</b> năm (North) / một trăm <b>lẻ</b> năm (South). Thousand is <b>nghìn</b> in the North and <b>ngàn</b> in the South.'],
      ['Prices', 'Prices are in đồng and usually in thousands: 50,000đ is <i>năm mươi nghìn</i>. People often drop the "nghìn" ("năm mươi") or write "50k".'],
    ],
    words: [
      ['mười một', 'eleven'], ['mười lăm', 'fifteen'], ['hai mươi', 'twenty'],
      ['hai mươi mốt', 'twenty-one'], ['hai mươi tư', 'twenty-four'], ['ba mươi lăm', 'thirty-five'],
      ['một trăm', 'one hundred'],
      ['một trăm linh năm', 'one hundred and five', 'một trăm lẻ năm'],
      ['một nghìn', 'one thousand', 'một ngàn'],
      ['mười nghìn', 'ten thousand', 'mười ngàn'],
      ['một trăm nghìn', 'one hundred thousand', 'một trăm ngàn'],
      ['một triệu', 'one million'],
      ['một tỷ', 'one billion'],
      ['đồng', 'đồng (Vietnamese currency)'],
      ['tiền', 'money'],
      ['rưỡi', 'and a half'],
      ['số điện thoại', 'phone number'],
    ],
    phrases: [
      ['Cái này bao nhiêu tiền?', 'How much is this?'],
      ['Năm mươi nghìn đồng.', 'Fifty thousand đồng.', 'Năm mươi ngàn đồng.'],
      ['Số điện thoại của bạn là gì?', 'What\'s your phone number?'],
    ],
  },

  intro: {
    title: 'Introducing yourself', vi: 'Giới thiệu bản thân',
    notes: [
      ['"To be" = là (with nouns)', 'Use <b>là</b> to link nouns: <i>Tôi là giáo viên</i> (I am a teacher). Don\'t use là with adjectives: <i>Tôi mệt</i> = I am tired.'],
      ['Where from', '<b>người</b> + country = nationality: người Úc (Australian), người Mỹ (American), người Anh (British). <i>Bạn là người nước nào?</i> What country are you from?'],
    ],
    words: [
      ['tên', 'name'], ['là', 'to be (with nouns)'], ['người', 'person, people'],
      ['nước', 'country; water'], ['Việt Nam', 'Vietnam'], ['người Việt', 'Vietnamese person'],
      ['người Úc', 'Australian person'], ['người Mỹ', 'American person'], ['người Anh', 'British person'],
      ['đến từ', 'to come from'], ['sống', 'to live'], ['ở', 'at, in; to stay'],
      ['tuổi', 'age; years old'], ['làm việc', 'to work'], ['nghề', 'job, profession'],
      ['học', 'to study, to learn'], ['giới thiệu', 'to introduce'],
    ],
    phrases: [
      ['Bạn tên là gì?', 'What\'s your name?'],
      ['Tên tôi là Nam.', 'My name is Nam.'],
      ['Bạn là người nước nào?', 'What country are you from?'],
      ['Tôi là người Úc.', 'I\'m Australian.'],
      ['Tôi sống ở Sydney.', 'I live in Sydney.'],
      ['Bạn bao nhiêu tuổi?', 'How old are you?'],
      ['Bạn làm nghề gì?', 'What do you do for work?'],
      ['Tôi đang học tiếng Việt.', 'I\'m learning Vietnamese.'],
    ],
  },

  family: {
    title: 'Family', vi: 'Gia đình',
    notes: [
      ['Older or younger?', 'Siblings are named by age, not just gender: <b>anh trai</b> older brother, <b>chị gái</b> older sister, <b>em trai</b> younger brother, <b>em gái</b> younger sister.'],
      ['Mum\'s side or dad\'s side', '<b>nội</b> = father\'s side, <b>ngoại</b> = mother\'s side: ông nội (dad\'s father), bà ngoại (mum\'s mother). Aunts and uncles also have separate words for each side.'],
      ['North vs South', 'Dad: <b>bố</b> (N) / <b>ba</b> (S). Mum: <b>mẹ</b> (N, also common in S) / <b>má</b> (S).'],
    ],
    words: [
      ['gia đình', 'family'], ['bố', 'father, dad', 'ba'], ['mẹ', 'mother, mum', 'má'],
      ['bố mẹ', 'parents', 'ba mẹ'], ['anh trai', 'older brother'], ['chị gái', 'older sister'],
      ['em trai', 'younger brother'], ['em gái', 'younger sister'], ['anh chị em', 'siblings'],
      ['con', 'child (one\'s own)'], ['con trai', 'son; boy'], ['con gái', 'daughter; girl'],
      ['vợ', 'wife'], ['chồng', 'husband'], ['ông bà', 'grandparents'],
      ['ông nội', 'paternal grandfather'], ['bà ngoại', 'maternal grandmother'],
      ['cháu', 'grandchild; niece; nephew'], ['bác', 'uncle/aunt older than your parent'],
      ['dì', 'mother\'s younger sister'], ['cậu', 'mother\'s brother'],
      ['bạn trai', 'boyfriend'], ['bạn gái', 'girlfriend'], ['độc thân', 'single'],
    ],
    phrases: [
      ['Gia đình bạn có mấy người?', 'How many people are in your family?'],
      ['Bạn có anh chị em không?', 'Do you have siblings?'],
      ['Tôi có một chị gái và một em trai.', 'I have an older sister and a younger brother.'],
      ['Bạn có gia đình chưa?', 'Are you married yet?'],
      ['Đây là mẹ tôi.', 'This is my mother.', 'Đây là má tôi.'],
    ],
  },

  questions: {
    title: 'Question words', vi: 'Từ để hỏi',
    notes: [
      ['Questions keep normal word order', 'Put the question word where the answer goes: <i>Bạn ăn gì?</i> (You eat what?) → <i>Tôi ăn phở</i>.'],
      ['Yes/no questions', 'Wrap the verb or adjective in <b>có … không?</b>: <i>Bạn có đói không?</i> (Are you hungry?) Answer <i>Có</i> or <i>Không</i>.'],
      ['When: past or future?', '<b>Bao giờ / khi nào</b> at the start of a question asks about the future (<i>Khi nào bạn đi?</i> When will you go?). At the end it asks about the past (<i>Bạn đến khi nào?</i> When did you arrive?).'],
    ],
    words: [
      ['gì', 'what'], ['ai', 'who'], ['ở đâu', 'where'], ['nào', 'which'],
      ['khi nào', 'when'], ['bao giờ', 'when'], ['tại sao', 'why', 'sao'],
      ['thế nào', 'how', 'như thế nào'], ['bao lâu', 'how long'], ['mấy giờ', 'what time'],
      ['phải không', '…right? isn\'t it?'], ['có … không', 'yes/no question frame'],
      ['chưa', '…yet? (question); not yet'],
    ],
    phrases: [
      ['Đây là ai?', 'Who is this?'],
      ['Nhà vệ sinh ở đâu?', 'Where is the toilet?'],
      ['Bạn muốn cái nào?', 'Which one do you want?'],
      ['Khi nào bạn đi?', 'When are you going?'],
      ['Tại sao?', 'Why?', 'Sao vậy?'],
      ['Bạn có đói không?', 'Are you hungry?'],
      ['Bạn là người Úc, phải không?', 'You\'re Australian, right?'],
      ['Bạn ở Việt Nam bao lâu?', 'How long are you in Vietnam?'],
    ],
  },

  food: {
    title: 'Food & drink', vi: 'Đồ ăn và đồ uống',
    notes: [
      ['Rice words', '<b>cơm</b> is cooked rice (and "a meal"), <b>gạo</b> is uncooked rice, <b>bún</b> and <b>phở</b> are rice noodles. "Ăn cơm" can just mean "have a meal".'],
      ['North vs South', 'Pork: <b>thịt lợn</b> (N) / <b>thịt heo</b> (S). Fruit: <b>hoa quả</b> (N) / <b>trái cây</b> (S). Corn: <b>ngô</b> / <b>bắp</b>. Pineapple: <b>dứa</b> / <b>thơm</b>.'],
    ],
    words: [
      ['ăn', 'to eat'], ['uống', 'to drink'], ['cơm', 'cooked rice; meal'], ['phở', 'phở (noodle soup)'],
      ['bún', 'rice vermicelli'], ['bánh mì', 'bread; Vietnamese baguette sandwich'],
      ['thịt', 'meat'], ['thịt bò', 'beef'], ['thịt gà', 'chicken (meat)'], ['thịt lợn', 'pork', 'thịt heo'],
      ['cá', 'fish'], ['tôm', 'shrimp, prawn'], ['rau', 'vegetables'], ['trứng', 'egg'],
      ['hoa quả', 'fruit', 'trái cây'], ['nước', 'water'], ['cà phê', 'coffee'],
      ['cà phê sữa đá', 'iced coffee with condensed milk'], ['trà', 'tea'], ['bia', 'beer'],
      ['đường', 'sugar'], ['muối', 'salt'], ['cay', 'spicy'], ['ngọt', 'sweet'],
      ['đói', 'hungry'], ['khát', 'thirsty'], ['no', 'full (after eating)'], ['ngon', 'delicious'],
      ['dứa', 'pineapple', 'thơm'], ['ngô', 'corn', 'bắp'],
    ],
    phrases: [
      ['Tôi đói quá!', 'I\'m so hungry!'],
      ['Bạn muốn uống gì?', 'What would you like to drink?'],
      ['Tôi thích ăn phở.', 'I like eating phở.'],
      ['Tôi no rồi.', 'I\'m full.'],
      ['Món này có cay không?', 'Is this dish spicy?'],
    ],
  },

  restaurant: {
    title: 'At a restaurant', vi: 'Ở nhà hàng',
    notes: [
      ['Calling staff', 'Use a pronoun + <b>ơi</b>: <i>Em ơi!</i> for young staff, <i>Anh ơi! / Chị ơi!</i> for older. It\'s normal and polite.'],
      ['Ordering', '<b>Cho tôi</b> + item = "I\'ll have…" (literally "give me"). <i>Cho tôi một bát phở bò.</i>'],
      ['North vs South', 'Bowl: <b>bát</b> (N) / <b>chén</b> (S); a big noodle bowl is <b>tô</b> in the South. Spoon: <b>thìa</b> / <b>muỗng</b>. Glass: <b>cốc</b> / <b>ly</b>.'],
    ],
    words: [
      ['nhà hàng', 'restaurant'], ['quán', 'small eatery, shop'], ['thực đơn', 'menu'],
      ['món', 'dish (of food)'], ['cho tôi', 'give me; I\'ll have'],
      ['bát', 'bowl', 'chén'], ['đũa', 'chopsticks'], ['thìa', 'spoon', 'muỗng'],
      ['cốc', 'glass, cup', 'ly'], ['chai', 'bottle'], ['đá', 'ice; stone'],
      ['tính tiền', 'to get the bill, to pay up'], ['thanh toán', 'to pay'],
      ['mang về', 'takeaway'], ['ăn chay', 'to eat vegetarian'], ['hết', 'sold out; finished'],
    ],
    phrases: [
      ['Em ơi!', 'Excuse me! (calling young staff)'],
      ['Cho tôi xem thực đơn.', 'Can I see the menu?'],
      ['Cho tôi một bát phở bò.', 'A bowl of beef phở, please.', 'Cho tôi một tô phở bò.'],
      ['Không cay nhé.', 'Not spicy, okay?', 'Không cay nha.'],
      ['Ít đường, không đá.', 'Less sugar, no ice.'],
      ['Tôi ăn chay.', 'I\'m vegetarian.'],
      ['Ngon quá!', 'So delicious!'],
      ['Tính tiền!', 'The bill, please!'],
      ['Chúc ngon miệng!', 'Enjoy your meal!'],
    ],
  },

  days: {
    title: 'Days of the week', vi: 'Các ngày trong tuần',
    notes: [
      ['Numbered days', 'Monday to Saturday are "day 2" to "day 7": thứ Hai, thứ Ba, thứ Tư (not "thứ Bốn"), thứ Năm, thứ Sáu, thứ Bảy. Sunday is <b>Chủ nhật</b>.'],
      ['Time of day', '<b>sáng</b> morning, <b>trưa</b> midday, <b>chiều</b> afternoon, <b>tối</b> evening, <b>đêm</b> night.'],
    ],
    words: [
      ['hôm nay', 'today'], ['hôm qua', 'yesterday'], ['ngày mai', 'tomorrow'],
      ['tuần', 'week'], ['tuần này', 'this week'], ['tuần sau', 'next week'], ['tuần trước', 'last week'],
      ['thứ Hai', 'Monday'], ['thứ Ba', 'Tuesday'], ['thứ Tư', 'Wednesday'], ['thứ Năm', 'Thursday'],
      ['thứ Sáu', 'Friday'], ['thứ Bảy', 'Saturday'], ['Chủ nhật', 'Sunday'], ['cuối tuần', 'weekend'],
      ['sáng', 'morning'], ['trưa', 'noon, midday'], ['chiều', 'afternoon'], ['tối', 'evening'],
      ['đêm', 'night'], ['bây giờ', 'now'],
    ],
    phrases: [
      ['Hôm nay là thứ mấy?', 'What day is it today?'],
      ['Hôm nay là thứ Sáu.', 'Today is Friday.'],
      ['Cuối tuần bạn làm gì?', 'What do you do on the weekend?'],
      ['Hẹn gặp bạn ngày mai.', 'See you tomorrow.'],
    ],
  },

  months: {
    title: 'Months & dates', vi: 'Tháng và ngày',
    notes: [
      ['Months are numbered', 'tháng + number, with a capital: tháng Một (January) … tháng Mười Hai (December). April is <b>tháng Tư</b>. The first lunar month is <b>tháng Giêng</b>.'],
      ['Writing dates', 'Day, then month, then year: <i>ngày 2 tháng 9 năm 2025</i> = 2 September 2025.'],
    ],
    words: [
      ['tháng', 'month'], ['năm', 'year; five'], ['ngày', 'day; date'],
      ['tháng Một', 'January'], ['tháng Hai', 'February'], ['tháng Ba', 'March'], ['tháng Tư', 'April'],
      ['tháng Năm', 'May'], ['tháng Sáu', 'June'], ['tháng Bảy', 'July'], ['tháng Tám', 'August'],
      ['tháng Chín', 'September'], ['tháng Mười', 'October'], ['tháng Mười Một', 'November'], ['tháng Mười Hai', 'December'],
      ['năm nay', 'this year'], ['năm ngoái', 'last year'], ['năm sau', 'next year'],
      ['sinh nhật', 'birthday'], ['Tết', 'Lunar New Year'],
    ],
    phrases: [
      ['Hôm nay ngày bao nhiêu?', 'What\'s the date today?'],
      ['Sinh nhật bạn là ngày nào?', 'When is your birthday?'],
      ['Chúc mừng sinh nhật!', 'Happy birthday!'],
      ['Chúc mừng năm mới!', 'Happy New Year!'],
    ],
  },

  clock: {
    title: 'Time & daily routine', vi: 'Giờ giấc',
    notes: [
      ['Telling time', '<b>giờ</b> = hour/o\'clock, <b>phút</b> = minutes. 3:30 = <i>ba giờ rưỡi</i> or <i>ba giờ ba mươi</i>. 2:50 is often <i>ba giờ kém mười</i> in the North and <i>ba giờ thiếu mười</i> in the South (three o\'clock less ten), or simply <i>hai giờ năm mươi</i>.'],
      ['At a time', 'Use <b>lúc</b>: <i>Tôi dậy lúc sáu giờ</i> (I get up at 6).'],
    ],
    words: [
      ['giờ', 'hour; o\'clock'], ['phút', 'minute'], ['giây', 'second'], ['lúc', 'at (a time)'],
      ['kém', 'to (minutes before the hour)', 'thiếu'], ['sớm', 'early'], ['muộn', 'late', 'trễ'],
      ['thức dậy', 'to wake up'], ['đánh răng', 'to brush teeth'], ['tắm', 'to shower, to bathe'],
      ['ăn sáng', 'to have breakfast'], ['ăn trưa', 'to have lunch'], ['ăn tối', 'to have dinner'],
      ['đi làm', 'to go to work'], ['về nhà', 'to go home'], ['đi ngủ', 'to go to bed'], ['thường', 'usually'],
    ],
    phrases: [
      ['Bây giờ là mấy giờ?', 'What time is it now?', 'Mấy giờ rồi?'],
      ['Bây giờ là ba giờ rưỡi.', 'It\'s half past three.'],
      ['Tôi thường dậy lúc sáu giờ.', 'I usually get up at six.'],
      ['Xin lỗi, tôi đến muộn.', 'Sorry, I\'m late.', 'Xin lỗi, tôi đến trễ.'],
    ],
  },

  verbs: {
    title: 'Everyday verbs', vi: 'Động từ thường dùng',
    notes: [
      ['No conjugation', 'Verbs never change form: <i>tôi đi, anh ấy đi, họ đi</i>. Time is shown by context or small words like đã / đang / sẽ (next lesson).'],
      ['Want / need / can', '<b>muốn</b> + verb (want to), <b>cần</b> + verb (need to), <b>có thể</b> + verb (can), <b>phải</b> + verb (must).'],
    ],
    words: [
      ['đi', 'to go'], ['đến', 'to come, to arrive'], ['về', 'to return, to go back'],
      ['làm', 'to do, to make'], ['muốn', 'to want'], ['cần', 'to need'], ['thích', 'to like'],
      ['yêu', 'to love'], ['biết', 'to know'], ['nghe', 'to listen, to hear'], ['nhìn', 'to look'],
      ['xem', 'to watch'], ['đọc', 'to read'], ['viết', 'to write'], ['mua', 'to buy'], ['bán', 'to sell'],
      ['đợi', 'to wait', 'chờ'], ['ngồi', 'to sit'], ['đứng', 'to stand'], ['mở', 'to open; to turn on'],
      ['đóng', 'to close'], ['giúp', 'to help'], ['có thể', 'can, to be able to'], ['phải', 'must, have to; right'],
    ],
    phrases: [
      ['Tôi muốn đi Hội An.', 'I want to go to Hội An.'],
      ['Bạn có thể giúp tôi không?', 'Can you help me?'],
      ['Tôi cần mua nước.', 'I need to buy water.'],
      ['Đợi một chút!', 'Wait a moment!', 'Chờ chút!'],
      ['Tôi không biết.', 'I don\'t know.'],
    ],
  },

  tense: {
    title: 'Past, present, future', vi: 'Thì trong tiếng Việt',
    notes: [
      ['Time markers go before the verb', '<b>đã</b> (past), <b>đang</b> (in progress), <b>sẽ</b> (future), <b>sắp</b> (about to), <b>vừa / vừa mới</b> (just). They are optional when the time is obvious.'],
      ['rồi and chưa', '<b>rồi</b> at the end = already. <b>chưa</b> = not yet. <i>Bạn ăn cơm chưa?</i> (Have you eaten yet?) is also a friendly greeting; answer <i>Ăn rồi</i> or <i>Chưa</i>.'],
    ],
    words: [
      ['đã', 'past marker'], ['đang', 'in progress (-ing)'], ['sẽ', 'will (future)'],
      ['rồi', 'already'], ['chưa', 'not yet'], ['sắp', 'about to'], ['vừa mới', 'just (recently)'],
      ['đã từng', 'have ever'], ['còn', 'still'], ['nữa', 'more; anymore'],
      ['luôn luôn', 'always'], ['đôi khi', 'sometimes'], ['không bao giờ', 'never'],
    ],
    phrases: [
      ['Tôi đã ăn rồi.', 'I\'ve already eaten.'],
      ['Bạn ăn cơm chưa?', 'Have you eaten yet?'],
      ['Chưa, tôi chưa ăn.', 'No, I haven\'t eaten yet.'],
      ['Anh ấy đang ngủ.', 'He is sleeping.', 'Ảnh đang ngủ.'],
      ['Ngày mai tôi sẽ đi Hà Nội.', 'Tomorrow I will go to Hà Nội.'],
      ['Xe buýt sắp đến.', 'The bus is about to arrive.'],
      ['Tôi vừa mới về.', 'I just got back.'],
      ['Bạn đã từng đến Việt Nam chưa?', 'Have you ever been to Vietnam?'],
    ],
  },

  adj: {
    title: 'Describing things', vi: 'Tính từ',
    notes: [
      ['Adjectives are verbs', 'No "to be" needed: <i>Phở ngon</i> = The phở is delicious. Adjectives go after the noun: <i>nhà to</i> = big house.'],
      ['Very / too', '<b>rất</b> + adj (very), adj + <b>lắm</b> (very, casual), adj + <b>quá</b> (so…! / too…), <b>hơi</b> + adj (a bit).'],
      ['North vs South', 'Expensive: <b>đắt</b> (N) / <b>mắc</b> (S).'],
    ],
    words: [
      ['to', 'big', 'lớn'], ['nhỏ', 'small'], ['cao', 'tall, high'], ['thấp', 'short, low'],
      ['dài', 'long'], ['ngắn', 'short (length)'], ['nóng', 'hot'], ['lạnh', 'cold'],
      ['mới', 'new'], ['cũ', 'old (things)'], ['già', 'old (people)'], ['trẻ', 'young'],
      ['đẹp', 'beautiful, nice'], ['xấu', 'ugly; bad'], ['tốt', 'good'], ['đắt', 'expensive', 'mắc'],
      ['rẻ', 'cheap'], ['nhanh', 'fast'], ['chậm', 'slow'], ['dễ', 'easy'], ['khó', 'difficult'],
      ['rất', 'very'], ['lắm', 'very (after adjective)'], ['quá', 'so; too'], ['hơi', 'a bit, slightly'],
    ],
    phrases: [
      ['Đẹp quá!', 'So beautiful!'],
      ['Tiếng Việt hơi khó.', 'Vietnamese is a bit difficult.'],
      ['Cái này rất rẻ.', 'This is very cheap.'],
      ['Đắt quá!', 'Too expensive!', 'Mắc quá!'],
      ['Ngon lắm.', 'Very tasty.'],
    ],
  },

  classifiers: {
    title: 'Counting things (classifiers)', vi: 'Loại từ',
    notes: [
      ['Number + classifier + noun', 'Like "a <i>loaf</i> of bread" in English, Vietnamese puts a classifier between the number and the noun: <i>hai <b>con</b> chó</i> (two dogs), <i>ba <b>quyển</b> sách</i> (three books).'],
      ['The common ones', '<b>cái</b> most objects · <b>con</b> animals (and some things like knives, roads) · <b>chiếc</b> vehicles and single items · <b>quyển/cuốn</b> books · <b>tờ</b> sheets of paper · <b>quả/trái</b> fruit and round things · <b>người</b> people.'],
      ['North vs South', 'Books: <b>quyển</b> (N) / <b>cuốn</b> (S). Fruit: <b>quả</b> (N) / <b>trái</b> (S).'],
    ],
    words: [
      ['cái', 'classifier: general objects'], ['con', 'classifier: animals'],
      ['chiếc', 'classifier: vehicles, single items'], ['quyển', 'classifier: books', 'cuốn'],
      ['tờ', 'classifier: sheets (paper, newspaper)'], ['quả', 'classifier: fruit, round things', 'trái'],
      ['cây', 'classifier: trees, long things; tree'], ['đôi', 'a pair'], ['bộ', 'a set; a suit'],
      ['con chó', 'dog'], ['con mèo', 'cat'], ['sách', 'book'], ['xe máy', 'motorbike'],
      ['quả cam', 'orange (fruit)', 'trái cam'], ['giày', 'shoes'], ['bàn', 'table'],
    ],
    phrases: [
      ['Tôi có hai con mèo.', 'I have two cats.'],
      ['Cho tôi ba quả cam.', 'Give me three oranges.', 'Cho tôi ba trái cam.'],
      ['Tôi mua một quyển sách.', 'I bought a book.', 'Tôi mua một cuốn sách.'],
      ['Một chiếc xe máy mới.', 'A new motorbike.'],
      ['Một đôi giày.', 'A pair of shoes.'],
    ],
  },

  shopping: {
    title: 'Shopping & bargaining', vi: 'Mua sắm',
    notes: [
      ['Bargaining', 'At markets it\'s normal to ask for a lower price. Smile and say <i>Bớt đi!</i> (Knock some off!) or <i>Rẻ hơn được không?</i>. In shops and supermarkets prices are fixed.'],
      ['Just looking', '<i>Tôi chỉ xem thôi</i>: "I\'m just looking", handy when sellers call you over.'],
    ],
    words: [
      ['chợ', 'market'], ['siêu thị', 'supermarket'], ['cửa hàng', 'shop, store', 'tiệm'],
      ['bớt', 'to reduce (price)'], ['giảm giá', 'discount, sale'], ['thử', 'to try (on)'],
      ['lấy', 'to take'], ['cỡ', 'size'], ['trả tiền', 'to pay'], ['tiền mặt', 'cash'],
      ['thẻ', 'card'], ['chuyển khoản', 'bank transfer'], ['túi', 'bag'], ['giá', 'price'],
    ],
    phrases: [
      ['Cái này bao nhiêu tiền?', 'How much is this?'],
      ['Đắt quá! Bớt đi!', 'Too expensive! Lower the price!', 'Mắc quá! Bớt đi!'],
      ['Rẻ hơn được không?', 'Can it be cheaper?'],
      ['Tôi chỉ xem thôi.', 'I\'m just looking.'],
      ['Tôi lấy cái này.', 'I\'ll take this one.'],
      ['Tôi thử được không?', 'Can I try it on?'],
      ['Có cỡ to hơn không?', 'Is there a bigger size?', 'Có cỡ lớn hơn không?'],
      ['Tôi trả bằng thẻ được không?', 'Can I pay by card?'],
    ],
  },

  colors: {
    title: 'Colours & clothes', vi: 'Màu sắc và quần áo',
    notes: [
      ['xanh: blue or green', '<b>xanh</b> covers blue and green. Be specific with <b>xanh dương</b> / <b>xanh nước biển</b> (blue) and <b>xanh lá cây</b> (green).'],
      ['Wearing', '<b>mặc</b> for clothes, <b>đội</b> for hats, <b>đi</b> or <b>mang</b> for shoes, <b>đeo</b> for glasses and jewellery.'],
      ['North vs South', 'Hat: <b>mũ</b> (N) / <b>nón</b> (S).'],
    ],
    words: [
      ['màu', 'colour'], ['đỏ', 'red'], ['xanh dương', 'blue'], ['xanh lá cây', 'green'],
      ['vàng', 'yellow; gold'], ['trắng', 'white'], ['đen', 'black'], ['hồng', 'pink'],
      ['tím', 'purple'], ['nâu', 'brown'], ['xám', 'grey'], ['cam', 'orange (colour)'],
      ['áo', 'shirt, top'], ['quần', 'trousers, pants'], ['áo dài', 'áo dài (traditional dress)'],
      ['váy', 'skirt, dress'], ['dép', 'sandals, flip-flops'], ['mũ', 'hat', 'nón'],
      ['kính', 'glasses', 'kiếng'], ['mặc', 'to wear (clothes)'], ['đội', 'to wear (on the head)'],
    ],
    phrases: [
      ['Bạn thích màu gì?', 'What colour do you like?'],
      ['Tôi thích màu xanh.', 'I like blue/green.'],
      ['Cái áo này đẹp quá.', 'This shirt is so nice.'],
      ['Có màu khác không?', 'Is there another colour?'],
    ],
  },

  directions: {
    title: 'Directions & transport', vi: 'Hỏi đường',
    notes: [
      ['Turning', 'Turn left/right: <b>rẽ trái / rẽ phải</b> (N) or <b>quẹo trái / quẹo phải</b> (S). Go straight: <b>đi thẳng</b>.'],
      ['Getting there', '<b>Cho tôi đến …</b> = Take me to … (taxi, xe ôm). <b>xe ôm</b> is a motorbike taxi, now often booked in an app.'],
      ['North vs South', 'Car: <b>ô tô</b> (N) / <b>xe hơi</b> (S). Train: <b>tàu hỏa</b> (N) / <b>xe lửa</b> (S).'],
    ],
    words: [
      ['đường', 'road, street; way'], ['đi thẳng', 'go straight'], ['rẽ trái', 'turn left', 'quẹo trái'],
      ['rẽ phải', 'turn right', 'quẹo phải'], ['bên trái', 'on the left'], ['bên phải', 'on the right'],
      ['gần', 'near'], ['xa', 'far'], ['ở đây', 'here'], ['ở đó', 'there'], ['dừng lại', 'to stop'],
      ['xe đạp', 'bicycle'], ['ô tô', 'car', 'xe hơi'], ['xe buýt', 'bus'], ['xe ôm', 'motorbike taxi'],
      ['máy bay', 'aeroplane'], ['tàu hỏa', 'train', 'xe lửa'], ['sân bay', 'airport'],
      ['ga', 'station (train)'], ['bến xe', 'bus station'], ['đi bộ', 'to walk'],
    ],
    phrases: [
      ['Cho tôi đến sân bay.', 'Take me to the airport.'],
      ['Đi thẳng rồi rẽ trái.', 'Go straight, then turn left.', 'Đi thẳng rồi quẹo trái.'],
      ['Dừng ở đây.', 'Stop here.'],
      ['Có xa không?', 'Is it far?'],
      ['Đi bộ được không?', 'Can I walk there?'],
      ['Tôi bị lạc.', 'I\'m lost.'],
    ],
  },

  places: {
    title: 'Around town', vi: 'Nơi chốn',
    notes: [
      ['Is there … nearby?', '<i>Gần đây có … không?</i> — e.g. <i>Gần đây có ngân hàng không?</i> (Is there a bank near here?)'],
    ],
    words: [
      ['nhà', 'house, home'], ['khách sạn', 'hotel'], ['ngân hàng', 'bank'], ['bệnh viện', 'hospital'],
      ['nhà thuốc', 'pharmacy'], ['bưu điện', 'post office'], ['trường học', 'school'],
      ['công viên', 'park'], ['nhà vệ sinh', 'toilet'], ['bãi biển', 'beach'],
      ['chùa', 'pagoda, temple'], ['nhà thờ', 'church'], ['quán cà phê', 'café'],
      ['rạp chiếu phim', 'cinema'], ['thành phố', 'city'], ['làng', 'village'],
      ['đồn công an', 'police station'], ['cây ATM', 'ATM'],
    ],
    phrases: [
      ['Gần đây có ngân hàng không?', 'Is there a bank near here?'],
      ['Nhà vệ sinh ở đâu?', 'Where is the toilet?'],
      ['Tôi muốn đi bãi biển.', 'I want to go to the beach.'],
      ['Khách sạn của tôi ở gần chợ.', 'My hotel is near the market.'],
    ],
  },

  weather: {
    title: 'Weather & seasons', vi: 'Thời tiết',
    notes: [
      ['trời = the sky', 'Weather sentences often start with <b>trời</b>: <i>Trời nóng</i> (It\'s hot), <i>Trời đang mưa</i> (It\'s raining).'],
      ['Seasons', 'The North has four seasons; the South mostly has a <b>mùa mưa</b> (rainy season) and <b>mùa khô</b> (dry season).'],
    ],
    words: [
      ['thời tiết', 'weather'], ['trời', 'sky; weather'], ['nắng', 'sunny; sunshine'],
      ['mưa', 'rain; to rain'], ['gió', 'wind'], ['mây', 'cloud'], ['bão', 'storm, typhoon'],
      ['mát', 'cool'], ['ấm', 'warm'], ['mùa', 'season'], ['mùa xuân', 'spring'], ['mùa hè', 'summer'],
      ['mùa thu', 'autumn'], ['mùa đông', 'winter'], ['mùa mưa', 'rainy season'], ['mùa khô', 'dry season'],
      ['độ', 'degree'],
    ],
    phrases: [
      ['Hôm nay trời thế nào?', 'What\'s the weather like today?', 'Hôm nay trời sao?'],
      ['Trời đang mưa.', 'It\'s raining.'],
      ['Nóng quá!', 'It\'s so hot!'],
      ['Hôm nay ba mươi lăm độ.', 'It\'s 35 degrees today.'],
    ],
  },

  body: {
    title: 'Body & health', vi: 'Cơ thể và sức khỏe',
    notes: [
      ['bị = something bad happened', '<b>bị</b> marks things that happen to you: <i>Tôi bị ốm</i> (I\'m sick), <i>Tôi bị đau đầu</i> (I have a headache).'],
      ['North vs South', 'Sick: <b>bị ốm</b> (N) / <b>bị bệnh</b> (S). Careful: in the South <b>ốm</b> means <i>thin</i>.'],
    ],
    words: [
      ['đầu', 'head'], ['mắt', 'eye'], ['mũi', 'nose'], ['miệng', 'mouth'], ['tai', 'ear'],
      ['tay', 'hand, arm'], ['chân', 'foot, leg'], ['bụng', 'belly, stomach'], ['lưng', 'back'],
      ['răng', 'tooth'], ['đau', 'to hurt; pain'], ['ốm', 'sick', 'bệnh'], ['sốt', 'fever'],
      ['ho', 'to cough'], ['cảm', 'a cold'], ['thuốc', 'medicine'], ['bác sĩ', 'doctor'],
      ['cấp cứu', 'emergency'], ['dị ứng', 'allergy; allergic'],
    ],
    phrases: [
      ['Tôi bị đau đầu.', 'I have a headache.'],
      ['Tôi thấy không khỏe.', 'I don\'t feel well.'],
      ['Tôi bị ốm.', 'I\'m sick.', 'Tôi bị bệnh.'],
      ['Tôi cần gặp bác sĩ.', 'I need to see a doctor.'],
      ['Tôi bị dị ứng với tôm.', 'I\'m allergic to shrimp.'],
      ['Gọi cấp cứu!', 'Call an ambulance!'],
    ],
  },

  feelings: {
    title: 'Feelings & personality', vi: 'Cảm xúc',
    notes: [
      ['How do you feel?', '<i>Bạn thấy thế nào?</i> (How do you feel?). Use <b>thấy</b> (feel/see) + adjective: <i>Tôi thấy mệt</i>.'],
      ['nhớ', '<b>nhớ</b> means both "to miss" and "to remember": <i>Tôi nhớ bạn</i> (I miss you), <i>Nhớ mang ô</i> (Remember to bring an umbrella).'],
    ],
    words: [
      ['vui', 'happy, fun'], ['buồn', 'sad'], ['mệt', 'tired'], ['giận', 'angry'], ['sợ', 'afraid'],
      ['lo', 'worried'], ['chán', 'bored; boring'], ['ngạc nhiên', 'surprised'], ['hạnh phúc', 'happy (deeply)'],
      ['nhớ', 'to miss; to remember'], ['bận', 'busy'], ['rảnh', 'free (not busy)'],
      ['thoải mái', 'comfortable, relaxed'], ['dễ thương', 'cute, lovely'], ['hiền', 'gentle, kind'],
      ['vui tính', 'cheerful, good-humoured'], ['thấy', 'to feel; to see'],
    ],
    phrases: [
      ['Tôi nhớ bạn.', 'I miss you.'],
      ['Tôi hơi mệt.', 'I\'m a bit tired.'],
      ['Đừng lo!', 'Don\'t worry!'],
      ['Bạn có rảnh không?', 'Are you free?'],
      ['Hôm nay tôi rất vui.', 'I\'m very happy today.'],
    ],
  },

  home: {
    title: 'At home', vi: 'Ở nhà',
    notes: [
      ['On and off', '<b>bật</b> = turn on, <b>tắt</b> = turn off: <i>bật đèn</i> (turn the light on), <i>tắt điều hòa</i>.'],
      ['North vs South', 'Air conditioner: <b>điều hòa</b> (N) / <b>máy lạnh</b> (S).'],
    ],
    words: [
      ['phòng', 'room'], ['phòng ngủ', 'bedroom'], ['phòng tắm', 'bathroom'], ['bếp', 'kitchen; stove'],
      ['cửa', 'door'], ['cửa sổ', 'window'], ['giường', 'bed'], ['ghế', 'chair'], ['tủ lạnh', 'fridge'],
      ['điều hòa', 'air conditioner', 'máy lạnh'], ['quạt', 'fan'], ['đèn', 'light, lamp'],
      ['bật', 'to turn on'], ['tắt', 'to turn off'], ['dọn dẹp', 'to tidy up'], ['nấu ăn', 'to cook'],
      ['giặt', 'to wash (clothes)'], ['chìa khóa', 'key'],
    ],
    phrases: [
      ['Bật điều hòa lên đi.', 'Turn on the air con.', 'Mở máy lạnh lên đi.'],
      ['Tắt đèn giúp tôi.', 'Turn off the light for me, please.'],
      ['Tôi đang nấu ăn.', 'I\'m cooking.'],
      ['Chìa khóa ở đâu?', 'Where are the keys?'],
    ],
  },

  work: {
    title: 'Work & study', vi: 'Công việc và học tập',
    notes: [
      ['Students', '<b>học sinh</b> is a school pupil, <b>sinh viên</b> a university student.'],
    ],
    words: [
      ['công việc', 'work, job'], ['công ty', 'company'], ['văn phòng', 'office'], ['đồng nghiệp', 'colleague'],
      ['sếp', 'boss'], ['cuộc họp', 'meeting'], ['lương', 'salary'], ['giáo viên', 'teacher'],
      ['học sinh', 'school pupil'], ['sinh viên', 'university student'], ['kỹ sư', 'engineer'],
      ['y tá', 'nurse'], ['luật sư', 'lawyer'], ['trường đại học', 'university'], ['bài tập', 'homework, exercise'],
      ['thi', 'to take an exam'], ['máy tính', 'computer'], ['điện thoại', 'phone'], ['nghỉ', 'to rest; day off'],
    ],
    phrases: [
      ['Tôi làm việc ở một công ty.', 'I work at a company.'],
      ['Hôm nay tôi bận lắm.', 'I\'m very busy today.'],
      ['Mai tôi được nghỉ.', 'I\'m off tomorrow.'],
      ['Tôi là sinh viên.', 'I\'m a university student.'],
    ],
  },

  hobbies: {
    title: 'Free time & hobbies', vi: 'Sở thích',
    notes: [
      ['chơi = play', '<b>chơi</b> is used for sports, games and instruments: <i>chơi bóng đá, chơi game, chơi đàn</i>. It also means to hang out: <i>đi chơi</i>.'],
      ['North vs South', 'Take photos: <b>chụp ảnh</b> (N) / <b>chụp hình</b> (S).'],
    ],
    words: [
      ['sở thích', 'hobby'], ['thể thao', 'sport'], ['bóng đá', 'football, soccer'], ['bơi', 'to swim'],
      ['chạy bộ', 'to jog, run'], ['tập thể dục', 'to exercise'], ['đọc sách', 'to read books'],
      ['nghe nhạc', 'to listen to music'], ['hát', 'to sing'], ['nhảy', 'to dance; to jump'],
      ['chơi', 'to play; to hang out'], ['vẽ', 'to draw, to paint'], ['du lịch', 'to travel; travel'],
      ['chụp ảnh', 'to take photos', 'chụp hình'], ['xem phim', 'to watch a film'], ['đi dạo', 'to go for a walk'],
      ['đi chơi', 'to go out (for fun)'],
    ],
    phrases: [
      ['Lúc rảnh bạn thích làm gì?', 'What do you like to do in your free time?'],
      ['Tôi thích nghe nhạc và đọc sách.', 'I like listening to music and reading.'],
      ['Tối nay đi chơi không?', 'Want to go out tonight?'],
      ['Mình đi xem phim nhé?', 'Shall we go watch a movie?', 'Mình đi xem phim nha?'],
    ],
  },

  travel: {
    title: 'Travel & hotels', vi: 'Du lịch và khách sạn',
    notes: [
      ['Checking in', '<b>nhận phòng</b> = check in, <b>trả phòng</b> = check out. <i>Tôi có đặt phòng</i> = I have a reservation.'],
    ],
    words: [
      ['hộ chiếu', 'passport'], ['vé', 'ticket'], ['đặt phòng', 'to book a room'], ['phòng đơn', 'single room'],
      ['phòng đôi', 'double room'], ['đêm', 'night'], ['nhận phòng', 'to check in'], ['trả phòng', 'to check out'],
      ['hành lý', 'luggage'], ['mật khẩu', 'password'], ['bản đồ', 'map'], ['khách du lịch', 'tourist'],
      ['hướng dẫn viên', 'tour guide'], ['bao gồm', 'to include'], ['lạc', 'lost'],
    ],
    phrases: [
      ['Tôi có đặt phòng.', 'I have a reservation.'],
      ['Mật khẩu wifi là gì?', 'What\'s the wifi password?'],
      ['Có bao gồm ăn sáng không?', 'Is breakfast included?'],
      ['Mấy giờ trả phòng?', 'What time is check-out?'],
      ['Cho tôi một vé đi Đà Nẵng.', 'One ticket to Đà Nẵng, please.'],
    ],
  },

  compare: {
    title: 'Comparing', vi: 'So sánh',
    notes: [
      ['more / most / as', 'adj + <b>hơn</b> = more…than: <i>Hà Nội lạnh hơn Sài Gòn</i>. adj + <b>nhất</b> = the most: <i>ngon nhất</i>. adj + <b>bằng</b> = as…as: <i>cao bằng tôi</i>.'],
      ['The more… the more…', '<b>càng … càng …</b>: <i>Càng học càng thích</i> (The more I study, the more I like it).'],
    ],
    words: [
      ['hơn', 'more (than)'], ['nhất', 'most'], ['bằng', 'as … as; equal'], ['giống', 'similar, like'],
      ['như', 'like, as'], ['khác', 'different; other'], ['kém', 'less than'], ['nhiều', 'many, much'],
      ['ít', 'few, little'], ['càng … càng', 'the more … the more'],
    ],
    phrases: [
      ['Hà Nội lạnh hơn Sài Gòn.', 'Hà Nội is colder than Saigon.'],
      ['Đây là quán ngon nhất.', 'This is the best (most delicious) place.'],
      ['Anh ấy cao bằng tôi.', 'He is as tall as me.', 'Ảnh cao bằng tôi.'],
      ['Cái này giống cái kia.', 'This one is like that one.'],
      ['Càng ngày càng nóng.', 'It\'s getting hotter and hotter.'],
    ],
  },

  connect: {
    title: 'Joining ideas', vi: 'Từ nối',
    notes: [
      ['Two kinds of "or"', '<b>hay</b> in questions (<i>trà hay cà phê?</i>), <b>hoặc</b> in statements (<i>thứ Bảy hoặc Chủ nhật</i>).'],
      ['Pairs', '<b>vì … nên …</b> (because … so …), <b>nếu … thì …</b> (if … then …), <b>tuy … nhưng …</b> (although … but …). Vietnamese happily uses both halves.'],
    ],
    words: [
      ['và', 'and'], ['với', 'with; and'], ['nhưng', 'but'], ['hoặc', 'or (statements)'], ['hay', 'or (questions)'],
      ['vì', 'because'], ['nên', 'so, therefore; should'], ['nếu', 'if'], ['thì', 'then'], ['khi', 'when'],
      ['trước khi', 'before'], ['sau khi', 'after'], ['để', 'in order to'], ['cũng', 'also, too'],
      ['tuy', 'although'], ['vậy', 'so, then; like that'],
    ],
    phrases: [
      ['Bạn uống trà hay cà phê?', 'Do you drink tea or coffee?'],
      ['Nếu trời mưa thì tôi ở nhà.', 'If it rains, I\'ll stay home.'],
      ['Vì mệt nên tôi đi ngủ sớm.', 'Because I was tired, I went to bed early.'],
      ['Tôi cũng thích phở.', 'I like phở too.'],
      ['Tôi học tiếng Việt để nói chuyện với bạn bè.', 'I learn Vietnamese to talk with friends.'],
    ],
  },

  particles: {
    title: 'Sounding natural', vi: 'Nói tự nhiên',
    notes: [
      ['Sentence-final particles', 'Small words at the end add feeling: <b>nhé</b>/<b>nha</b> softens a suggestion (okay?), <b>nhỉ</b>/<b>ha</b> asks for agreement (isn\'t it?), <b>à</b>/<b>hả</b> shows surprise, <b>đi</b> urges (go on!), <b>ạ</b> adds respect.'],
      ['North vs South', 'North: <b>nhé, nhỉ, thế à?</b> South: <b>nha, ha, vậy hả?</b>'],
    ],
    words: [
      ['nhé', 'okay? (soft suggestion)', 'nha'], ['nhỉ', 'isn\'t it? (seeking agreement)', 'ha'],
      ['à', 'oh? (surprised question)', 'hả'], ['đi', 'go on! let\'s (urging)'], ['chứ', 'of course; surely'],
      ['thôi', 'only; that\'s enough; let\'s'], ['ơi', 'hey (calling someone)'],
      ['trời ơi', 'oh my god!'], ['thật không', 'really?', 'thiệt hông'], ['đúng rồi', 'that\'s right'],
      ['chắc chắn', 'certainly'], ['cố lên', 'you can do it! keep going!'], ['thôi được', 'fine then, okay'],
    ],
    phrases: [
      ['Mai gặp nhé!', 'See you tomorrow, okay?', 'Mai gặp nha!'],
      ['Đẹp nhỉ?', 'Beautiful, isn\'t it?', 'Đẹp ha?'],
      ['Thế à?', 'Is that so?', 'Vậy hả?'],
      ['Đi thôi!', 'Let\'s go!'],
      ['Ăn đi!', 'Go on, eat!'],
      ['Cố lên!', 'You can do it!'],
    ],
  },
};
