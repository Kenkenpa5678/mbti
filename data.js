// 5段階回答の選択肢（+2〜-2）
const LIKERT_OPTIONS = [
  { val: 2, label: "とてもあてはまる", labelEn: "Strongly Agree" },
  { val: 1, label: "ややあてはまる", labelEn: "Agree" },
  { val: 0, label: "どちらともいえない", labelEn: "Neutral" },
  { val: -1, label: "あまりあてはまらない", labelEn: "Disagree" },
  { val: -2, label: "全くあてはまらない", labelEn: "Strongly Disagree" }
];

// 4つの指標定義
const AXES_META = [
  {
    key: "EI",
    left: "E",
    leftJa: "外向型",
    leftEn: "Extraverted",
    right: "I",
    rightJa: "内向型",
    rightEn: "Introverted",
    color: "#3b6f93"
  },
  {
    key: "SN",
    left: "S",
    leftJa: "感覚型",
    leftEn: "Observant",
    right: "N",
    rightJa: "直感型",
    rightEn: "Intuitive",
    color: "#ad7728"
  },
  {
    key: "TF",
    left: "T",
    leftJa: "思考型",
    leftEn: "Thinking",
    right: "F",
    rightJa: "感情型",
    rightEn: "Feeling",
    color: "#3d7d63"
  },
  {
    key: "JP",
    left: "J",
    leftJa: "判断型",
    leftEn: "Judging",
    right: "P",
    rightJa: "知覚型",
    rightEn: "Prospecting",
    color: "#6a5599"
  }
];

// 全20問（各軸5問：肯定方向を分散させ、交互に出題）
const MBTI_QUESTIONS = [
  {
    id: "q1",
    axis: "EI",
    dir: "E",
    text: "初対面の人とも、わりとすぐに打ち解けて話せる方だ。",
    textEn: "I warm up easily and enjoy chatting with people I just met."
  },
  {
    id: "q2",
    axis: "SN",
    dir: "S",
    text: "抽象的な理想論よりも、目の前の事実や実体験を重視する。",
    textEn: "I rely on concrete facts and real experience over abstract ideas."
  },
  {
    id: "q3",
    axis: "TF",
    dir: "T",
    text: "意見が割れたときは、気持ちより論理や公平さを優先して判断する。",
    textEn: "When opinions clash, I prioritize logic and fairness over feelings."
  },
  {
    id: "q4",
    axis: "JP",
    dir: "J",
    text: "旅行や作業は、あらかじめ予定や計画をしっかり立てておきたい。",
    textEn: "I like planning trips and projects thoroughly in advance."
  },
  {
    id: "q5",
    axis: "EI",
    dir: "I",
    text: "休日や疲れた日は、ひとりで静かに過ごすとエネルギーが回復する。",
    textEn: "Quiet time alone is how I recharge on days off or after tiring days."
  },
  {
    id: "q6",
    axis: "SN",
    dir: "N",
    text: "「もしこうだったら？」と未来の可能性や空想を広げるのが好きだ。",
    textEn: "I love imagining \"what if\" scenarios and future possibilities."
  },
  {
    id: "q7",
    axis: "TF",
    dir: "F",
    text: "誰かが落ち込んでいると、解決策より先に気持ちへ寄り添いたくなる。",
    textEn: "When someone is upset, I empathize first before offering solutions."
  },
  {
    id: "q8",
    axis: "JP",
    dir: "P",
    text: "予定がガチガチに決まっているより、その場の流れで柔軟に動く方が心地よい。",
    textEn: "I prefer staying flexible and going with the flow over strict schedules."
  },
  {
    id: "q9",
    axis: "EI",
    dir: "E",
    text: "にぎやかなイベントやグループ活動にいると、自然と気分が高まる。",
    textEn: "Lively events and group activities naturally boost my mood."
  },
  {
    id: "q10",
    axis: "SN",
    dir: "S",
    text: "手順や説明は、イメージやコンセプトより具体的なステップで知りたい。",
    textEn: "I prefer clear step-by-step instructions over big-picture metaphors."
  },
  {
    id: "q11",
    axis: "TF",
    dir: "T",
    text: "良いアドバイスとは、多少厳しくても客観的で的確な改善点を伝えることだと思う。",
    textEn: "Good advice means giving honest, objective feedback even if it feels blunt."
  },
  {
    id: "q12",
    axis: "JP",
    dir: "J",
    text: "締め切りやタスクは、ギリギリではなく余裕を持って終わらせておきたい。",
    textEn: "I prefer finishing tasks well ahead of deadlines rather than last minute."
  },
  {
    id: "q13",
    axis: "EI",
    dir: "I",
    text: "自分の考えは、口に出す前に頭の中でじっくり整理しておきたい。",
    textEn: "I like organizing my thoughts quietly before sharing them out loud."
  },
  {
    id: "q14",
    axis: "SN",
    dir: "N",
    text: "細かい部分よりも、全体のテーマや裏にある意味に目が向きやすい。",
    textEn: "I tend to notice the overall theme and deeper meaning before tiny details."
  },
  {
    id: "q15",
    axis: "TF",
    dir: "F",
    text: "何かを決めるとき、「正しさ」と同じくらい「みんなが納得できるか」を気にする。",
    textEn: "When deciding, I weigh harmony and feelings as much as what is logically right."
  },
  {
    id: "q16",
    axis: "JP",
    dir: "P",
    text: "急な予定変更やハプニングも、むしろワクワクして楽しめることが多い。",
    textEn: "Sudden changes or unexpected twists often excite me rather than stress me."
  },
  {
    id: "q17",
    axis: "EI",
    dir: "E",
    text: "悩んだときは一人で抱え込むより、誰かと話しながら考えをまとめたい。",
    textEn: "When stuck, talking things through with others helps me find answers."
  },
  {
    id: "q18",
    axis: "SN",
    dir: "S",
    text: "未知の方法を試すより、実績のある確実なやり方を選ぶことが多い。",
    textEn: "I usually trust proven, practical methods over untested experiments."
  },
  {
    id: "q19",
    axis: "TF",
    dir: "T",
    text: "効率が悪かったり、筋道が通っていないルールには疑問を感じやすい。",
    textEn: "Rules that lack logic or efficiency quickly bother me."
  },
  {
    id: "q20",
    axis: "JP",
    dir: "J",
    text: "結論を先送りにするより、早めに方向性を決めてスッキリしたい。",
    textEn: "I prefer making a decision early for clarity instead of keeping options open."
  }
];

// グループ定義
const GROUP_META = {
  NT: { ja: "分析家", en: "Analyst", main: "#6a5599", bg: "#f1edf9", border: "#d2c6eb" },
  NF: { ja: "外交官", en: "Diplomat", main: "#3d7d63", bg: "#eaf5f0", border: "#b9ddce" },
  SJ: { ja: "番人", en: "Sentinel", main: "#3b6f93", bg: "#eaf2f8", border: "#bdd4e5" },
  SP: { ja: "探検家", en: "Explorer", main: "#ad7728", bg: "#fdf5e6", border: "#ebd1a2" }
};

// 全16タイプ × 相棒ポケモン（各3匹）
const MBTI_TYPES = {
  INTJ: {
    group: "NT",
    titleJa: "建築家",
    titleEn: "Architect",
    summaryJa: "長期的なビジョンと緻密な戦略を持つ独立派。静かに本質を見抜き、独自のルートで目標をやり遂げます。",
    summaryEn: "An independent strategist with long-term vision. You spot patterns quietly and reach ambitious goals your own way.",
    strengths: ["戦略思考", "高い集中力", "揺るがない信念"],
    compatible: ["ENFP", "ENTP"],
    partners: [
      { id: 150, nameJa: "ミュウツー", nameEn: "Mewtwo", reasonJa: "圧倒的な知性と自立心で、高みを目指して孤高に歩む姿がそっくり。", reasonEn: "Independent intellect walking its own path toward mastery." },
      { id: 376, nameJa: "メタグロス", nameEn: "Metagross", reasonJa: "スパコン並みの計算力と冷静さで最適解を導き出す名参謀。", reasonEn: "A supercomputer brain solving complex challenges calmly." },
      { id: 65, nameJa: "フーディン", nameEn: "Alakazam", reasonJa: "深い思考力で何手先も読み切る、知略型の頼もしい相棒。", reasonEn: "Reads several moves ahead with razor-sharp intellect." }
    ]
  },
  INTP: {
    group: "NT",
    titleJa: "論理学者",
    titleEn: "Logician",
    summaryJa: "「なぜ？」を突き詰める好奇心の塊。既存の枠にとらわれず、仕組みを解き明かして斬新なアイデアを生み出します。",
    summaryEn: "Driven by endless curiosity and logic. You love breaking down how things work to spark inventive ideas.",
    strengths: ["独創的な発想", "客観的な分析", "知的好奇心"],
    compatible: ["ENTJ", "ENFJ"],
    partners: [
      { id: 479, nameJa: "ロトム", nameEn: "Rotom", reasonJa: "あらゆる仕組みに興味津々で、型にはまらない自由な発想がベストマッチ。", reasonEn: "Endlessly curious about gadgets and unconventional possibilities." },
      { id: 199, nameJa: "ヤドキング", nameEn: "Slowking", reasonJa: "マイペースに真理を探究し続ける、穏やかで知的な相棒。", reasonEn: "A calm, eccentric thinker exploring mysteries at its own pace." },
      { id: 137, nameJa: "ポリゴン", nameEn: "Porygon", reasonJa: "デジタルや論理の世界を自由に旅する、知的好奇心の象徴。", reasonEn: "An emblem of pure logic exploring digital frontiers." }
    ]
  },
  ENTJ: {
    group: "NT",
    titleJa: "指揮官",
    titleEn: "Commander",
    summaryJa: "目標に向かって人や環境をダイナミックに動かすリーダー肌。決断力と実行力で、困難な課題も突破します。",
    summaryEn: "A bold, decisive leader who turns big goals into action. Your drive rallies people and breaks through obstacles.",
    strengths: ["決断力", "統率力", "目標達成力"],
    compatible: ["INTP", "INFP"],
    partners: [
      { id: 395, nameJa: "エンペルト", nameEn: "Empoleon", reasonJa: "気高い誇りと的確な判断力で群れを導く、王道のリーダー気質。", reasonEn: "Leads with regal pride, composure, and decisive command." },
      { id: 384, nameJa: "レックウザ", nameEn: "Rayquaza", reasonJa: "高い視座から全体を俯瞰し、乱れた場を収める圧倒的存在感。", reasonEn: "Surveys the big picture from above and restores order." },
      { id: 248, nameJa: "バンギラス", nameEn: "Tyranitar", reasonJa: "どんな逆境にも動じず突き進む、頼もしいパワー系パートナー。", reasonEn: "An unstoppable force that thrives under high stakes." }
    ]
  },
  ENTP: {
    group: "NT",
    titleJa: "討論者",
    titleEn: "Debater",
    summaryJa: "頭の回転が速く、遊び心たっぷりのアイデアマン。議論や試行錯誤そのものを楽しみ、新しい常識を切り開きます。",
    summaryEn: "Quick-witted, playful, and bursting with ideas. You enjoy clever debates and inventing fresh angles.",
    strengths: ["切り返しの速さ", "柔軟な発想", "恐れぬ挑戦心"],
    compatible: ["INFJ", "INTJ"],
    partners: [
      { id: 94, nameJa: "ゲンガー", nameEn: "Gengar", reasonJa: "いたずら心とキレのあるセンスで、退屈な日常をワクワクに変える相棒。", reasonEn: "Brings mischievous wit and sparks to every dull moment." },
      { id: 571, nameJa: "ゾロアーク", nameEn: "Zoroark", reasonJa: "相手の裏をかく鮮やかなトリックと変幻自在な発想がリンク。", reasonEn: "A clever strategist mastering illusions and surprises." },
      { id: 52, nameJa: "ニャース", nameEn: "Meowth", reasonJa: "軽快なトークと閃きでチャンスをつかみに行く、憎めない相棒。", reasonEn: "Sharp-tongued, resourceful, and always pitching new schemes." }
    ]
  },
  INFJ: {
    group: "NF",
    titleJa: "提唱者",
    titleEn: "Advocate",
    summaryJa: "静かな情熱と深い洞察力を秘めた理想主義者。人の心の機微を鋭く感じ取り、誠実により良い未来を目指します。",
    summaryEn: "A thoughtful idealist with deep empathy and quiet conviction. You read beneath the surface and champion meaningful change.",
    strengths: ["深い共感力", "本質への洞察", "誠実な信念"],
    compatible: ["ENTP", "ENFP"],
    partners: [
      { id: 282, nameJa: "サーナイト", nameEn: "Gardevoir", reasonJa: "相手の想いに敏感に寄り添い、大切な人を守り抜く優しさと強さ。", reasonEn: "Deeply attuned to emotions and fiercely protective of allies." },
      { id: 196, nameJa: "エーフィ", nameEn: "Espeon", reasonJa: "小さな変化を先読みする直感と、凛とした忠誠心がぴったり。", reasonEn: "Reads subtle shifts intuitively with serene loyalty." },
      { id: 448, nameJa: "ルカリオ", nameEn: "Lucario", reasonJa: "波動で心を感じ取り、自分の正義を静かに貫くストイックな相棒。", reasonEn: "Senses inner aura and quietly stands up for what is right." }
    ]
  },
  INFP: {
    group: "NF",
    titleJa: "仲介者",
    titleEn: "Mediator",
    summaryJa: "豊かな感受性と自分だけの物語世界を大切にする人。控えめながらも心の奥には温かい信念と優しさを宿しています。",
    summaryEn: "A gentle dreamer guided by personal values and vivid imagination. Quiet outside, yet deeply passionate within.",
    strengths: ["繊細な感性", "豊かな創造力", "心の温かさ"],
    compatible: ["ENFJ", "ENTJ"],
    partners: [
      { id: 778, nameJa: "ミミッキュ", nameEn: "Mimikyu", reasonJa: "本当の気持ちをそっと抱えつつ、誰かと心を通わせたい優しさが重なる。", reasonEn: "Tender-hearted, imaginative, and wishing for genuine connection." },
      { id: 280, nameJa: "ラルトス", nameEn: "Ralts", reasonJa: "人の感情に繊細に共鳴し、温かい場所に自然と惹かれる相棒。", reasonEn: "Feels emotions deeply and blooms around kindness." },
      { id: 359, nameJa: "アブソル", nameEn: "Absol", reasonJa: "誤解されても誰かのために真実を伝えようとする、誠実な魂。", reasonEn: "Often misunderstood, yet watches over others out of quiet care." }
    ]
  },
  ENFJ: {
    group: "NF",
    titleJa: "主人公",
    titleEn: "Protagonist",
    summaryJa: "周囲の良さを見つけて引き出す温かいモチベーター。人とのつながりを育みながら、チーム全体を前向きな方向へ導きます。",
    summaryEn: "A warm, inspiring motivator who brings out the best in everyone and unites teams around shared hope.",
    strengths: ["人を惹きつける力", "思いやり", "前向きな推進力"],
    compatible: ["INFP", "ISFP"],
    partners: [
      { id: 468, nameJa: "トゲキッス", nameEn: "Togekiss", reasonJa: "争いのない調和を好み、みんなの輪に幸運と安心をもたらす存在。", reasonEn: "Brings harmony and uplifting energy wherever people unite." },
      { id: 700, nameJa: "ニンフィア", nameEn: "Sylveon", reasonJa: "柔らかな気配りで場を和ませ、自然と絆を深めていく相棒。", reasonEn: "Soothes tension effortlessly and strengthens heartfelt bonds." },
      { id: 59, nameJa: "ウインディ", nameEn: "Arcanine", reasonJa: "気品と熱意を兼ね備え、一緒に走る人の背中を力強く押してくれる。", reasonEn: "Noble, loyal, and inspiring everyone who journeys beside it." }
    ]
  },
  ENFP: {
    group: "NF",
    titleJa: "広報運動家",
    titleEn: "Campaigner",
    summaryJa: "好奇心とポジティブな熱量で周りまで明るくする自由人。人との出会いや新しい体験の中に、無限の可能性を見つけます。",
    summaryEn: "A spirited enthusiast who lights up rooms with curiosity and warmth, finding exciting possibilities everywhere.",
    strengths: ["あふれる好奇心", "共感力と社交性", "発想の広がり"],
    compatible: ["INFJ", "INTJ"],
    partners: [
      { id: 133, nameJa: "イーブイ", nameEn: "Eevee", reasonJa: "どんな未来へも進化できる無限の可能性と愛らしさがそのまま重なる。", reasonEn: "Bursting with adaptability, curiosity, and infinite potential." },
      { id: 151, nameJa: "ミュウ", nameEn: "Mew", reasonJa: "遊び心たっぷりに世界中を飛び回る、純粋なワクワク感の象徴。", reasonEn: "Playful wonder chasing joy and discovery everywhere." },
      { id: 175, nameJa: "トゲピー", nameEn: "Togepi", reasonJa: "素直な喜びを周囲にふりまき、一緒にいる人を笑顔にする相棒。", reasonEn: "Shares pure optimism that brightens everyone around it." }
    ]
  },
  ISTJ: {
    group: "SJ",
    titleJa: "管理者",
    titleEn: "Logistician",
    summaryJa: "約束や責任をきっちり果たす堅実な頼れる存在。丁寧な積み重ねと安定した判断力で、周囲から厚い信頼を集めます。",
    summaryEn: "Dependable, methodical, and deeply responsible. Your steady consistency earns lasting trust from those around you.",
    strengths: ["高い責任感", "緻密な計画性", "ブレない堅実さ"],
    compatible: ["ESFP", "ESTP"],
    partners: [
      { id: 9, nameJa: "カメックス", nameEn: "Blastoise", reasonJa: "どっしり構えて着実に任務をやり遂げる、頼りがいのある守護神。", reasonEn: "Rock-solid, disciplined, and always ready when needed." },
      { id: 306, nameJa: "ボスゴドラ", nameEn: "Aggron", reasonJa: "自分の縄張りを地道に整え、責任を持って守り抜く職人気質。", reasonEn: "Diligently maintains and protects what matters most." },
      { id: 227, nameJa: "エアームド", nameEn: "Skarmory", reasonJa: "規律正しく誇り高く、どんなときも質実剛健に振る舞う相棒。", reasonEn: "Tough, disciplined, and resilient through every storm." }
    ]
  },
  ISFJ: {
    group: "SJ",
    titleJa: "擁護者",
    titleEn: "Defender",
    summaryJa: "さりげない気配りで大切な人を支える縁の下の力持ち。穏やかで誠実な姿勢が、周囲に深い安心感をもたらします。",
    summaryEn: "A warm, attentive protector who supports loved ones quietly. Your steady kindness makes people feel truly safe.",
    strengths: ["細やかな気配り", "誠実なサポート", "粘り強さ"],
    compatible: ["ESTP", "ESFP"],
    partners: [
      { id: 242, nameJa: "ハピナス", nameEn: "Blissey", reasonJa: "困っている人を見逃さず、惜しみなく優しさを分け与える癒やしの象徴。", reasonEn: "Radiates unconditional care and heals weary hearts." },
      { id: 113, nameJa: "ラッキー", nameEn: "Chansey", reasonJa: "いつでも穏やかに寄り添い、安心と幸運を運んでくれる相棒。", reasonEn: "Always by your side offering comfort and gentle support." },
      { id: 531, nameJa: "タブンネ", nameEn: "Audino", reasonJa: "相手の小さなサインに耳を澄まして気づいてあげられる聞き上手。", reasonEn: "Listens closely and senses what others need most." }
    ]
  },
  ESTJ: {
    group: "SJ",
    titleJa: "幹部",
    titleEn: "Executive",
    summaryJa: "秩序と効率を重んじ、組織をテキパキと前進させる実務家。明確なルールと高い実行力で、チームを成功へ導きます。",
    summaryEn: "An organized, results-driven leader who values clarity and action. You keep teams on track and deliver real results.",
    strengths: ["段取りの良さ", "明確な判断", "頼れるリーダーシップ"],
    compatible: ["ISFP", "ISTP"],
    partners: [
      { id: 823, nameJa: "アーマーガア", nameEn: "Corviknight", reasonJa: "的確な仕事ぶりで空の交通を支える、信頼と規律の象徴。", reasonEn: "Reliable, sharp, and trusted to keep everything running smoothly." },
      { id: 68, nameJa: "カイリキー", nameEn: "Machamp", reasonJa: "鍛え上げた規律とパワーで、難しい課題も真正面から片づける相棒。", reasonEn: "Tackles tough challenges head-on with disciplined strength." },
      { id: 398, nameJa: "ムクホーク", nameEn: "Staraptor", reasonJa: "恐れず先頭に立って仲間を率いる、頼もしく凛々しい指揮役。", reasonEn: "Takes the lead fearlessly and keeps the flock moving forward." }
    ]
  },
  ESFJ: {
    group: "SJ",
    titleJa: "領事官",
    titleEn: "Consul",
    summaryJa: "場の空気を温め、みんなが笑顔で過ごせるよう動くムードメーカー。協調性とホスピタリティで強いコミュニティを作ります。",
    summaryEn: "A caring, sociable host who brings warmth and harmony. You love seeing everyone included and smiling together.",
    strengths: ["高い協調性", "面倒見の良さ", "場づくりが得意"],
    compatible: ["ISTP", "ISFP"],
    partners: [
      { id: 131, nameJa: "ラプラス", nameEn: "Lapras", reasonJa: "仲間を優しく背中に乗せて運ぶような、包容力と協力精神の塊。", reasonEn: "Gentle, welcoming, and loves guiding companions safely together." },
      { id: 181, nameJa: "デンリュウ", nameEn: "Ampharos", reasonJa: "迷った人にも届く温かい光を灯し、みんなを導く安心の目印。", reasonEn: "A warm beacon lighting the way for friends and travelers." },
      { id: 36, nameJa: "ピクシー", nameEn: "Clefable", reasonJa: "穏やかで親しみやすく、集まった人同士をふんわりつなぐ存在。", reasonEn: "Friendly and cheerful, turning any gathering into a cozy home." }
    ]
  },
  ISTP: {
    group: "SP",
    titleJa: "巨匠",
    titleEn: "Virtuoso",
    summaryJa: "冷静な観察力と器用な対応力を持つクールな実践派。言葉より行動で示し、ピンチでも落ち着いて最適解を見つけ出します。",
    summaryEn: "A cool-headed problem solver who masters tools and challenges hands-on. Calm under pressure, you let actions speak.",
    strengths: ["冷静な判断力", "器用な対応力", "ピンチに強い"],
    compatible: ["ESFJ", "ESTJ"],
    partners: [
      { id: 658, nameJa: "ゲッコウガ", nameEn: "Greninja", reasonJa: "無駄のない動きと研ぎ澄まされた判断で任務をこなす、孤高の名手。", reasonEn: "Sleek, sharp, and adapts instantaneously in the heat of action." },
      { id: 197, nameJa: "ブラッキー", nameEn: "Umbreon", reasonJa: "静かに周囲を観察し、いざというときに抜群の安定感を見せる相棒。", reasonEn: "Quietly observant, independent, and steady in the dark." },
      { id: 123, nameJa: "ストライク", nameEn: "Scyther", reasonJa: "自らの技を黙々と磨き上げる、スタイリッシュな職人気質。", reasonEn: "Hones precision and agility with fierce solo focus." }
    ]
  },
  ISFP: {
    group: "SP",
    titleJa: "冒険家",
    titleEn: "Adventurer",
    summaryJa: "今の感覚や美意識を大切にする自由なアーティスト気質。縛られない柔らかさの中に、独自のこだわりと優しい芯があります。",
    summaryEn: "A gentle, creative spirit who lives in the moment and follows authentic taste, beauty, and quiet curiosity.",
    strengths: ["独自の美意識", "自然な優しさ", "柔軟な適応力"],
    compatible: ["ESFJ", "ENFJ"],
    partners: [
      { id: 470, nameJa: "リーフィア", nameEn: "Leafeon", reasonJa: "自然の空気を楽しみ、マイペースに心地よい時間を選ぶ穏やかな感性。", reasonEn: "Peaceful, grounded, and thrives in harmony with nature." },
      { id: 235, nameJa: "ドーブル", nameEn: "Smeargle", reasonJa: "自分の感性をそのまま色や表現に乗せて描く、生粋のアーティスト。", reasonEn: "A true creator expressing authentic feelings through art." },
      { id: 471, nameJa: "グレイシア", nameEn: "Glaceon", reasonJa: "凛とした美しさと自分らしい距離感を大切にする、洗練された相棒。", reasonEn: "Poised, aesthetic, and quietly true to its own style." }
    ]
  },
  ESTP: {
    group: "SP",
    titleJa: "起業家",
    titleEn: "Entrepreneur",
    summaryJa: "まず動いてつかみ取る行動派のチャレンジャー。スリルや変化を楽しみながら、持ち前の瞬発力でチャンスをものにします。",
    summaryEn: "A daring action-taker who thrives in the moment. With sharp reflexes and bold energy, you turn risks into wins.",
    strengths: ["圧倒的な行動力", "度胸と瞬発力", "現実的な機転"],
    compatible: ["ISFJ", "ISTJ"],
    partners: [
      { id: 6, nameJa: "リザードン", nameEn: "Charizard", reasonJa: "高い壁ほど燃えて挑みかかる、王道にして豪快なチャレンジャー。", reasonEn: "Boldly rises to tough rivals and high-stakes thrills." },
      { id: 815, nameJa: "エースバーン", nameEn: "Cinderace", reasonJa: "テンポの良いフットワークと熱い勝負勘で場を一気に沸かせる相棒。", reasonEn: "Fast, fearless, and lights up every competitive arena." },
      { id: 135, nameJa: "サンダース", nameEn: "Jolteon", reasonJa: "思い立ったら電光石火で飛び込む、スピード感あふれる相棒。", reasonEn: "Dives straight into action with electric speed and flair." }
    ]
  },
  ESFP: {
    group: "SP",
    titleJa: "エンターテイナー",
    titleEn: "Entertainer",
    summaryJa: "「今この瞬間」を全身で楽しみ、周囲へ笑顔を広げる人気者。持ち前の明るさと表現力で、どんな場も華やかに彩ります。",
    summaryEn: "A vibrant performer who brings joy to the present moment. Your warmth and flair turn ordinary days into celebrations.",
    strengths: ["抜群の明るさ", "高い表現力", "人を楽しませる力"],
    compatible: ["ISTJ", "ISFJ"],
    partners: [
      { id: 25, nameJa: "ピカチュウ", nameEn: "Pikachu", reasonJa: "圧倒的な親しみやすさとエネルギーで、一瞬にしてみんなの心を掴む主役。", reasonEn: "Unstoppable charm and energy that wins every heart instantly." },
      { id: 39, nameJa: "プリン", nameEn: "Jigglypuff", reasonJa: "歌って表現することが大好きで、スポットライトが似合う愛嬌たっぷりな相棒。", reasonEn: "Loves performing and steals the spotlight with adorable flair." },
      { id: 730, nameJa: "アシレーヌ", nameEn: "Primarina", reasonJa: "華やかなステージで観客を魅了する、生粋のエンターテイナー。", reasonEn: "Captivates crowds effortlessly with dazzling stage presence." }
    ]
  }
};
