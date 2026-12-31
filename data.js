// Content packs used by the app
window.QUESTIONS = [
  "What was your very first impression of me?",
  "What's a small thing I do that makes you smile?",
  "Where would you love us to travel together, and why?",
  "What's your favourite memory of us so far?",
  "What song reminds you of us?",
  "What's one thing you'd love us to try this month?",
  "When do you feel most loved by me?",
  "What's a dream you haven't told many people?",
  "What's our funniest moment together?",
  "If we had a whole free day tomorrow, how would you spend it with me?",
  "What's something you're proud of me for?",
  "What food would you want us to learn to cook together?",
  "What was the moment you knew you liked me?",
  "What's one habit you'd love us to build together?",
  "Describe our relationship in three words.",
  "What's a movie or show you want us to watch next?",
  "What do you miss most when we're apart?",
  "What's a tradition you'd like us to start?",
  "What's something new you learned about me recently?",
  "Where do you see us in five years?",
  "What's the best gift you've ever received?",
  "What makes you feel calm after a bad day?",
  "What's something I could do this week to make your day easier?",
  "Which date of ours would you love to repeat?",
  "What's a childhood memory you love?",
  "What's your love language, do you think?",
  "If we had a pet, what would we name it?",
  "What's something you're looking forward to?",
  "What's your favourite photo of us, and why?",
  "What compliment from me do you remember most?",
  "What's a place near us we've never explored together?",
  "What's one thing you want to thank me for today?",
  "What's the bravest thing you've done?",
  "How can I support you better during exams or busy weeks?",
  "What would our perfect lazy Sunday look like?",
  "What's a small goal you want us to reach this year?",
  "Which of my quirks do you secretly love?",
  "What does home feel like to you?",
  "What's something that always makes you laugh?",
  "Write one sentence you want me to read on a hard day."
];

window.DATE_IDEAS = [
  "Night market food crawl", "Sunrise hike", "Cook a new recipe together",
  "Movie marathon with homemade snacks", "Picnic in the park", "Board game café",
  "Stargazing drive", "Try a new café and rate it", "Photo walk around the city",
  "Karaoke night", "Bake something together", "Visit a museum or gallery",
  "Beach day", "Write letters to each other and swap", "Bowling or arcade night",
  "DIY spa night at home", "Learn a TikTok dance together", "Thrift shopping challenge"
];

// Love language quiz — each item: two options with a language code
// W = Words of affirmation, A = Acts of service, G = Gifts, Q = Quality time, T = Physical touch
window.LOVE_QUIZ = [
  [["I love getting a sweet message", "W"], ["I love a long hug", "T"]],
  [["Spending an evening together, phones away", "Q"], ["You doing a chore for me", "A"]],
  [["A small surprise gift", "G"], ["Hearing you're proud of me", "W"]],
  [["Holding hands while walking", "T"], ["A thoughtful souvenir", "G"]],
  [["You helping me when I'm busy", "A"], ["A day trip just us two", "Q"]],
  [["A handwritten note", "W"], ["You bringing me food when I'm tired", "A"]],
  [["Cuddling while watching a movie", "T"], ["Deep talk late at night", "Q"]],
  [["Flowers for no reason", "G"], ["You fixing something for me", "A"]],
  [["Being told 'you look great'", "W"], ["Your full attention on a date", "Q"]],
  [["A kiss on the forehead", "T"], ["A gift that shows you listened", "G"]],
  [["You planning a date for us", "Q"], ["A compliment in front of others", "W"]],
  [["You doing my errand for me", "A"], ["Leaning on your shoulder", "T"]]
];
window.LOVE_NAMES = { W: "Words of affirmation", A: "Acts of service", G: "Receiving gifts", Q: "Quality time", T: "Physical touch" };

// mood keys, rendered as SVG faces in app.js (FACE / FACE_L)
window.MOODS = ["love", "adore", "happy", "calm", "sleepy", "sick", "sad", "angry", "plead", "excited"];

// ── 中文 ──
window.QUESTIONS_ZH = [
  "你对我的第一印象是什么？","我做的哪件小事会让你微笑？","你最想和我一起去哪里旅行？为什么？","到目前为止，你最喜欢我们的哪段回忆？",
  "哪首歌会让你想起我们？","这个月你最想和我一起尝试什么？","什么时候你最能感受到我的爱？","有什么梦想是你很少告诉别人的？",
  "我们一起最好笑的时刻是什么？","如果明天有一整天空闲，你想怎么和我度过？","你为我感到骄傲的一件事是什么？","你想和我一起学做什么菜？",
  "你是在哪一刻发现自己喜欢上我的？","你想和我一起养成什么好习惯？","用三个词形容我们的感情。","接下来你想和我一起看什么电影或剧？",
  "我们分开时你最想念什么？","你想和我开始什么小传统？","最近你发现了我的什么新特点？","五年后你觉得我们会是什么样子？",
  "你收到过最好的礼物是什么？","糟糕的一天之后，什么能让你平静下来？","这周我可以做什么让你轻松一点？","我们哪次约会你最想再来一次？",
  "你最喜欢的童年回忆是什么？","你觉得自己的爱的语言是什么？","如果我们养宠物，要叫什么名字？","最近你在期待什么？",
  "你最喜欢我们的哪张合照？为什么？","我夸过你的哪句话你记得最清楚？","附近有什么地方我们还没一起去过？","今天你想谢谢我什么？",
  "你做过最勇敢的事是什么？","考试或忙碌的时候，我怎样才能更好地支持你？","我们完美的慵懒周日是什么样的？","今年你想和我一起完成的小目标是什么？",
  "我的哪个小怪癖是你偷偷喜欢的？","对你来说，家是什么感觉？","什么事总能逗你笑？","写一句话，让我在难过的时候读。"
];
window.LOVE_QUIZ_ZH = [
  [["收到一条甜甜的消息","W"],["一个长长的拥抱","T"]],[["一起度过一个不玩手机的晚上","Q"],["你帮我做家务","A"]],
  [["一份小惊喜礼物","G"],["听你说为我骄傲","W"]],[["散步时牵手","T"],["一份用心的纪念品","G"]],
  [["我忙的时候你帮我","A"],["只属于我们两个的一日游","Q"]],[["一张手写卡片","W"],["我累的时候你给我带吃的","A"]],
  [["一起窝着看电影","T"],["深夜的长谈","Q"]],[["无缘无故收到花","G"],["你帮我修好东西","A"]],
  [["听到「你今天真好看」","W"],["约会时你全心全意陪着我","Q"]],[["额头上的一个吻","T"],["一份证明你有在听我说话的礼物","G"]],
  [["你计划一次约会","Q"],["在别人面前夸我","W"]],[["你帮我跑腿","A"],["靠在你肩膀上","T"]]
];
window.LOVE_NAMES_ZH = { W: "肯定的言语", A: "服务的行动", G: "收到礼物", Q: "精心的时刻", T: "身体的接触" };
