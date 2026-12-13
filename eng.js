/* =====================================================================
   5분 영어: 수능 영어 독해(18~40번)의 문항 형식을 본뜬 문제.
   지문은 모두 Claude가 새로 쓴 글이다. 지문 속 [[ ]]는 밑줄로 표시된다.
   형식: { subject, unit, passage, box(주어진 문장 등, 선택), q, choices, ans(0부터), steps }
   ===================================================================== */
window.ENGQ = [
  {
    subject: "영어", unit: "글의 목적 (18번형)",
    passage: "Dear Residents,\n\nThe Maple Street Community Garden has grown a lot this year, and so has the work needed to keep it healthy. Fallen leaves are covering the vegetable beds, and several tool sheds need to be cleaned out before winter arrives. We are planning a cleanup day on Saturday, November 22, from 9 a.m. to noon. No experience is necessary, and gloves and tools will be provided. Even an hour of your time would make a big difference. If you can join us, please sign up at the garden entrance or reply to this email by November 18.\n\nSincerely,\nHannah Lee, Garden Coordinator",
    q: "다음 글의 목적으로 가장 적절한 것은?",
    choices: [
      "정원 개장 시간이 바뀐 것을 안내하려고",
      "정원 정리 자원봉사에 참여해 줄 것을 요청하려고",
      "농기구 구입 비용의 기부를 부탁하려고",
      "채소 재배 강좌의 신청 방법을 설명하려고",
      "정원 이용 규칙 위반에 대해 항의하려고"
    ],
    ans: 1,
    steps: [
      "cleanup day 일정 → 'No experience is necessary … Even an hour of your time' → 'If you can join us, please sign up' = 참여 요청.",
      "핵심: 목적 문제는 글 후반의 요청 표현(please, I would appreciate, We ask you to)이 정답의 근거다. 앞부분 배경 설명에 끌리지 말 것."
    ]
  },
  {
    subject: "영어", unit: "어법 (29번형)",
    passage: "Many people believe that talent alone determines success. However, research suggests that the way people practice [[① matters]] more. Experts do not simply repeat what they can already do; they focus on tasks [[② that]] lie just beyond their current ability. This kind of practice is uncomfortable, [[③ which]] is why most people avoid it. Feedback also plays a key role, because without it learners cannot tell [[④ whether]] they are improving. Over time, small corrections [[⑤ adds]] up to large differences in performance.",
    q: "다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
    choices: ["①", "②", "③", "④", "⑤"],
    ans: 4,
    steps: [
      "⑤: 주어 'small corrections'가 복수 → adds가 아니라 add.",
      "① 주어 'the way …'는 단수 → matters ✓ / ② 선행사 tasks를 받는 주격 관계대명사 ✓ / ③ 앞 절 전체를 받는 계속적 용법 which ✓ / ④ tell의 목적어인 명사절 '~인지' ✓",
      "핵심: 수일치는 주어와 동사 사이의 수식어(Over time, of ~, 관계절)를 지우고 '진짜 주어'를 찾는 게 먼저다."
    ]
  },
  {
    subject: "영어", unit: "주장 (20번형)",
    passage: "Most students review for exams by rereading their notes and highlighting key sentences. It feels productive because the material looks more familiar each time. But familiarity is not the same as understanding. A better approach is to close your book and explain the material out loud, as if you were teaching it to a friend who missed the class. When you try to teach, the gaps in your knowledge become obvious: you stumble over steps you thought you knew, and you realize which ideas you cannot connect. Those moments are uncomfortable, but they show you exactly what to study next. Before your next test, put down the highlighter and become the teacher.",
    q: "다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
    choices: [
      "시험 전에는 필기 내용을 여러 번 반복해서 읽어야 한다.",
      "학습 내용을 남에게 가르치듯 설명하며 공부해야 한다.",
      "공부할 때는 핵심 문장에 밑줄을 그어 표시해야 한다.",
      "수업에 빠진 친구에게 필기를 빌려주어야 한다.",
      "모르는 내용은 혼자 고민하지 말고 선생님께 질문해야 한다."
    ],
    ans: 1,
    steps: [
      "'A better approach is to … explain the material out loud, as if you were teaching it' + 마지막 문장 'become the teacher'.",
      "①③은 필자가 비판하는 방법(rereading, highlighting)이다.",
      "핵심: 주장 문제는 But / A better approach / should 뒤가 정답이다. 글 앞의 일반적 통념은 대개 반박 대상."
    ]
  },
  {
    subject: "영어", unit: "빈칸 추론 (31번형, 단어)",
    passage: "We often imagine creativity as complete freedom: a blank page, unlimited time, and no rules. Yet writers and designers frequently report the opposite. A poet who must fit a thought into seventeen syllables is forced to search for words she would never have chosen otherwise. An engineer with a tiny budget invents a cheaper solution that later becomes the industry standard. When every option is open, the mind tends to fall back on familiar patterns, because nothing pushes it elsewhere. Rather than blocking new ideas, a ________ closes the easy paths and leaves the mind no choice but to explore unfamiliar ones.",
    q: "다음 빈칸에 들어갈 말로 가장 적절한 것은?",
    choices: ["reward", "limitation", "partner", "habit", "memory"],
    ans: 1,
    steps: [
      "예시: 17음절의 제약, 적은 예산 → 오히려 새로운 아이디어. 빈칸은 '쉬운 길을 막는 것' = limitation(제약).",
      "habit은 오히려 'familiar patterns'로 되돌리는 쪽이라 반대 의미.",
      "핵심: 빈칸 문장 안의 단서(closes the easy paths)와 글의 예시들이 공통으로 가리키는 개념을 한 단어로 요약한다."
    ]
  },
  {
    subject: "영어", unit: "글의 순서 (36번형)",
    box: "Before the invention of the refrigerator, people still needed ways to keep food from spoiling.",
    passage: "(A) This dried meat and fish could then be stored for months, which made long winters and sea voyages possible.\n\n(B) One of the oldest methods was drying. By removing water from food, people made it hard for bacteria to grow.\n\n(C) Later, salting became popular for the same reason: salt draws water out of food. It also added flavor, and salt soon became so valuable that it was traded like money.",
    q: "주어진 글 다음에 이어질 글의 순서로 가장 적절한 것은?",
    choices: ["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"],
    ans: 1,
    steps: [
      "주어진 글(냉장고 이전에도 저장 방법 필요) → (B) 가장 오래된 방법: drying → (A) 'This dried meat' (B의 drying을 받음) → (C) 'Later, salting … for the same reason' (수분 제거라는 같은 이유).",
      "핵심: 순서 문제는 지시어(This dried …)와 연결어(Later, for the same reason)가 가리키는 대상이 바로 앞에 와야 한다."
    ]
  },
  {
    subject: "영어", unit: "주제 (23번형)",
    passage: "Sleep is often treated as wasted time, but the brain is far from idle at night. During deep sleep, the brain replays the experiences of the day, and the connections between nerve cells that were used most are strengthened. In experiments, people who learned a list of words and then slept remembered more of them the next morning than people who stayed awake for the same number of hours. Sleep also seems to help the brain find hidden patterns: participants who slept after a puzzle task were more likely to discover a shortcut to solving it. Cutting sleep to study longer may therefore backfire, because it removes the very time when learning is fixed in place.",
    q: "다음 글의 주제로 가장 적절한 것은?",
    choices: [
      "reasons people find it hard to fall asleep",
      "the role of sleep in strengthening what we learn",
      "the dangers of studying late at night alone",
      "differences between deep sleep and light sleep",
      "ways to remember word lists more quickly"
    ],
    ans: 1,
    steps: [
      "잠자는 동안 연결 강화 → 단어 기억 실험 → 패턴 발견 → 잠을 줄이면 학습이 고정되지 않는다 = 학습을 굳히는 수면의 역할.",
      "⑤는 실험 소재(word list)만 따온 지엽적 선지.",
      "핵심: 주제 문제의 오답은 '글에 나온 단어를 쓴 너무 좁은 선지'다. 모든 문단을 포괄하는지 확인한다."
    ]
  },
  {
    subject: "영어", unit: "어휘 (30번형)",
    passage: "When a new technology appears, people often [[① overestimate]] its short-term effects. They expect dramatic changes within a year or two, and when those changes fail to arrive, they become [[② disappointed]] and lose interest. At the same time, they tend to [[③ underestimate]] its long-term impact. Over decades, the technology quietly spreads into daily life, and its effects become so [[④ rare]] that people stop noticing them. This pattern suggests that we should be [[⑤ patient]] when judging new inventions.",
    q: "다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
    choices: ["①", "②", "③", "④", "⑤"],
    ans: 3,
    steps: [
      "기술이 일상에 조용히 퍼져서 '사람들이 알아채지도 못할 만큼' → 효과가 흔해졌다(common, ordinary)는 뜻이어야 한다. rare(드문)는 반대.",
      "핵심: 어휘 문제는 밑줄 단어의 '반의어'를 넣어 보고 문맥이 더 자연스러워지면 그게 답이다."
    ]
  },
  {
    subject: "영어", unit: "무관한 문장 (35번형)",
    passage: "Trees do more for cities than make them look pleasant. ① Through shade and the evaporation of water from their leaves, they can lower street temperatures by several degrees. ② This cooling effect reduces the need for air conditioning in nearby buildings. ③ Wood from city trees has long been valued for making sturdy furniture. ④ Lower energy use, in turn, means fewer emissions from power plants. ⑤ For these reasons, planting trees is one of the cheapest ways for cities to prepare for hotter summers.",
    q: "다음 글에서 전체 흐름과 관계 없는 문장은?",
    choices: ["①", "②", "③", "④", "⑤"],
    ans: 2,
    steps: [
      "흐름: 나무 → 기온을 낮춤 → 냉방 필요 감소 → 에너지·배출 감소 → 더운 여름 대비. ③ '가구용 목재'는 냉각 효과와 무관.",
      "④의 'Lower energy use'가 ②의 'reduces the need for air conditioning'을 바로 이어받는 것도 ③이 끼어든 증거.",
      "핵심: 무관한 문장은 같은 소재(trees, wood)를 쓰지만 글의 '논점'에서 벗어난 문장이다. 앞뒤 문장이 직접 연결되는지 본다."
    ]
  },
  {
    subject: "영어", unit: "문장 삽입 (38번형)",
    box: "Yet the same tool can also make us worse at remembering the route ourselves.",
    passage: "Navigation apps have made it easier than ever to travel in unfamiliar places. ( ① ) With a few taps, drivers receive step-by-step directions and real-time traffic updates. ( ② ) Studies show that people who follow turn-by-turn instructions form weaker mental maps of the areas they pass through. ( ③ ) Because the app does the planning, the brain has little reason to pay attention to landmarks. ( ④ ) Some researchers therefore suggest looking over the whole route before starting a trip. ( ⑤ ) That small habit keeps the brain involved without giving up the convenience of the app.",
    q: "글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳은?",
    choices: ["①", "②", "③", "④", "⑤"],
    ans: 1,
    steps: [
      "②의 앞은 앱의 장점(편리함), 뒤는 'weaker mental maps'라는 단점의 근거. 주어진 문장 'Yet(그러나) … worse at remembering'이 장점 → 단점으로 전환시킨다.",
      "핵심: 삽입 문제는 '논리가 끊기는 곳'을 찾는다. 주어진 문장의 연결어(Yet)와 지시어(the same tool)가 앞뒤 모두와 맞는 자리 하나뿐이다."
    ]
  },
  {
    subject: "영어", unit: "제목 (24번형)",
    passage: "Walk through almost any park and you will find narrow dirt trails cutting across the grass. Planners call them \"desire paths.\" They appear wherever the official sidewalks force people to take a longer route than they want. Some cities fight these paths with fences and signs, usually without success. Others have started to treat them as free information. Before paving new walkways, a few universities have waited a season to see where students actually walk, and then built the sidewalks along the worn trails. The result is a design that people use willingly, because it follows the routes they had already chosen with their feet.",
    q: "다음 글의 제목으로 가장 적절한 것은?",
    choices: [
      "Why Parks Need More Fences",
      "Footprints That Redesign Cities",
      "The Hidden Cost of Paving Grass",
      "How Students Choose Their Classes",
      "Walking: The Healthiest Way to Commute"
    ],
    ans: 1,
    steps: [
      "사람들이 실제로 걸어 만든 길(desire paths)을 정보로 삼아 보도를 설계한다 → '발자국이 도시를 다시 설계한다'.",
      "①은 실패한 대응을 정답처럼 만든 함정, ⑤는 소재만 같은 일반론.",
      "핵심: 제목은 주제를 비유적으로 압축한 것이 많다. 먼저 주제를 우리말로 한 줄 정리한 뒤 그와 같은 뜻의 제목을 고른다."
    ]
  },
  {
    subject: "영어", unit: "빈칸 추론 (33번형, 구)",
    passage: "We tend to think that trust is built through grand gestures: a heroic rescue, a generous gift, a dramatic apology. But studies of long-lasting friendships and successful teams point somewhere else. People rarely remember a single big favor for long. What stays with them is whether someone showed up on time, returned a borrowed book, or answered a message when they said they would. Each of these acts is tiny, yet together they form a record that others consult, often without realizing it, when deciding whom to rely on. In the end, we judge reliability less by rare acts of generosity than by ________.",
    q: "다음 빈칸에 들어갈 말로 가장 적절한 것은?",
    choices: [
      "how loudly people promise to help us",
      "how consistently small commitments are kept",
      "how much money people are willing to spend",
      "how quickly people forgive our mistakes",
      "how often we ask others for big favors"
    ],
    ans: 1,
    steps: [
      "'grand gestures'(큰 행동)와 대비되는 것: 시간 지키기, 책 돌려주기, 약속대로 답장하기 → 작은 약속을 꾸준히 지키는 것.",
      "핵심: 'less by A than by ____' 구조에서 빈칸은 A의 반대다. A = rare acts of generosity(드문 큰 선행) ↔ 꾸준한 작은 행동."
    ]
  },
  {
    subject: "영어", unit: "요약문 완성 (40번형)",
    passage: "In a well-known experiment, shoppers at a grocery store passed a tasting table that displayed either six flavors of jam or twenty-four flavors. The larger display attracted more people to stop and taste. However, when it came to buying, the result reversed: shoppers who saw only six flavors were far more likely to purchase a jar than those who saw twenty-four. Researchers explained that comparing a large number of similar options is mentally tiring, and the fear of picking the wrong one makes people delay the decision, often until they leave without buying anything.",
    box: "When people face too (A) ________ options, they are less likely to (B) ________, even though a wide selection first draws their attention.",
    q: "다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
    choices: [
      "(A) many …… (B) decide",
      "(A) few …… (B) decide",
      "(A) many …… (B) compare",
      "(A) few …… (B) hesitate",
      "(A) similar …… (B) complain"
    ],
    ans: 0,
    steps: [
      "24가지(많은 선택지) → 멈춰 서는 사람은 많지만 구매(결정)는 적다 → (A) many, (B) decide.",
      "③의 compare는 오히려 많이 하게 되는 행동이라 반대.",
      "핵심: 요약문은 실험의 '조건 → 결과'를 일반화한 문장이다. 조건(선택지가 많음)과 결과(결정을 미룸)를 각각 한 단어로 바꾼다."
    ]
  }
];
