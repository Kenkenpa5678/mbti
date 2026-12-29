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
  { key: "EI", left: "E", leftJa: "外向型", leftEn: "Extraverted", right: "I", rightJa: "内向型", rightEn: "Introverted", color: "#3b6f93" },
  { key: "SN", left: "S", leftJa: "感覚型", leftEn: "Observant", right: "N", rightJa: "直感型", rightEn: "Intuitive", color: "#ad7728" },
  { key: "TF", left: "T", leftJa: "思考型", leftEn: "Thinking", right: "F", rightJa: "感情型", rightEn: "Feeling", color: "#3d7d63" },
  { key: "JP", left: "J", leftJa: "判断型", leftEn: "Judging", right: "P", rightJa: "知覚型", rightEn: "Prospecting", color: "#6a5599" }
];

// 全20問（現実的なポケモンGOあるある・各軸5問・日英併記）
const MBTI_QUESTIONS = [
  {
    id: "q1", axis: "EI", dir: "E",
    text: "コミュニティ・デイやレイド会場で、見知らぬトレーナーとも自然と挨拶や情報交換をしてしまう。",
    textEn: "At Community Days or raid spots, I easily greet and chat with fellow Trainers I've never met."
  },
  {
    id: "q2", axis: "SN", dir: "S",
    text: "ポケモンを育てるときは、見た目や雰囲気よりも個体値・CP・実際の使い勝手など確かな数字を重視する。",
    textEn: "When powering up Pokémon, I rely on concrete stats like IVs, CP, and proven performance over vibe."
  },
  {
    id: "q3", axis: "TF", dir: "T",
    text: "ボックスがいっぱいになったら、思い出や愛着より「個体値が低いか・重複しているか」を基準に博士へ送る。",
    textEn: "When my storage is full, I transfer based on IVs and duplicates rather than sentimental memories."
  },
  {
    id: "q4", axis: "JP", dir: "J",
    text: "大型イベントやコミュニティ・デイの前日は、ボール確保・ボックスの空き・回るルートをきっちり準備する。",
    textEn: "Before a big event or Community Day, I carefully prep balls, storage space, and my walking route."
  },
  {
    id: "q5", axis: "EI", dir: "I",
    text: "イベントでみんなと歩いた後は、ひとりで静かにポケ活しながらタマゴを割ったり整理したりすると回復する。",
    textEn: "After playing with a group, walking solo to hatch eggs and tidy up my storage recharges me."
  },
  {
    id: "q6", axis: "SN", dir: "N",
    text: "まだ実装されていない色違いや地方イベントを想像して、「次に来たらこう楽しもう」と考えるのが好きだ。",
    textEn: "I love imagining upcoming Pokémon debuts or future GO events and dreaming up how fun they'll be."
  },
  {
    id: "q7", axis: "TF", dir: "F",
    text: "個体値が低かったり実用性が薄かったりしても、色違いや初めて捕まえた子、旅の思い出の子は手放せない。",
    textEn: "Even with low IVs, I can't let go of shinies, first catches, or Pokémon tied to special memories."
  },
  {
    id: "q8", axis: "JP", dir: "P",
    text: "ポケ活中に「近くに珍しいポケモン」や気になるポケストップを見つけたら、予定ルートを外れてでも寄り道する。",
    textEn: "If a rare spawn or cool PokéStop pops up nearby, I gladly stray off my route to check it out."
  },
  {
    id: "q9", axis: "EI", dir: "E",
    text: "フレンドと通話したり一緒に歩いたりしながらプレイする方が、一人よりずっとテンションが上がる。",
    textEn: "Playing together with friends in person or on a call boosts my energy far more than playing solo."
  },
  {
    id: "q10", axis: "SN", dir: "S",
    text: "新しいイベントが始まったら、全体のテーマより「何時から何時まで・何が湧くか」を具体的にチェックする。",
    textEn: "When a new event starts, I check the exact hours, spawns, and bonuses before reading the theme."
  },
  {
    id: "q11", axis: "TF", dir: "T",
    text: "レイドバトルで惜しくも時間切れになったとき、悔しさを言い合うより「どの対策ポケモンに替えるか」が先に頭に浮かぶ。",
    textEn: "When a raid times out narrowly, I immediately think about which counters to swap in rather than venting or cheering everyone up."
  },
  {
    id: "q12", axis: "JP", dir: "J",
    text: "タイムチャレンジや毎日のギフト送信・リサーチは、期限ギリギリではなく余裕を持って消化しておきたい。",
    textEn: "I prefer finishing Timed Research, daily spins, and gifts well before the deadline rather than last minute."
  },
  {
    id: "q13", axis: "EI", dir: "I",
    text: "イベントの参加予定やどのポケモンを狙うかは、人に話す前にまず自分だけでじっくり決めたい。",
    textEn: "I like deciding my event plans and target Pokémon quietly on my own before sharing them with others."
  },
  {
    id: "q14", axis: "SN", dir: "N",
    text: "海外や遠い場所から届いたポストカードを見ると、「どんな街なんだろう」と気になって拡大したり調べたりすることがある。",
    textEn: "When I get a Postcard from far away or overseas, I sometimes zoom in or look up what the place is like."
  },
  {
    id: "q15", axis: "TF", dir: "F",
    text: "自分にはもう不要なレイドでも、フレンドから招待が来たり人数が少なそうだったりすると「手伝おう」と入ってしまうことがある。",
    textEn: "Even if I don't need the raid boss anymore, I'll often join anyway when a friend invites me or the lobby looks short on players."
  },
  {
    id: "q16", axis: "JP", dir: "P",
    text: "天気の急変や予想外のレイド出現などのハプニングも、「せっかくだし行ってみよう！」と流れで楽しめる。",
    textEn: "Sudden weather boosts or surprise raids feel fun to roll with instead of throwing off my day."
  },
  {
    id: "q17", axis: "EI", dir: "E",
    text: "色違いが出たときや図鑑が埋まったときは、すぐフレンドやSNSで誰かと喜びを共有したくなる。",
    textEn: "When I catch a shiny or fill a Pokédex entry, I want to share the excitement with friends or online right away."
  },
  {
    id: "q18", axis: "SN", dir: "S",
    text: "ポケ活ルートを選ぶときは、新しい開拓より「ポケストップが多くて歩きやすいいつもの定番コース」を選ぶ。",
    textEn: "When choosing where to walk, I usually stick to my proven, Stop-dense route over exploring an untested area."
  },
  {
    id: "q19", axis: "TF", dir: "T",
    text: "しあわせタマゴやほしのかけらの時間を無駄なく使い切るなど、効率的なタスク処理に気持ちよさを感じる。",
    textEn: "Getting max efficiency out of a Lucky Egg or Star Piece timer feels genuinely satisfying."
  },
  {
    id: "q20", axis: "JP", dir: "J",
    text: "相棒リボン付けや育成したい候補が複数いても、迷い続けるより早めに1匹を決めて最後まで育て切りたい。",
    textEn: "Even with several Best Buddy or power-up candidates, I prefer committing to one and finishing it first."
  }
];

// グループ定義
const GROUP_META = {
  NT: { ja: "分析家", en: "Analyst", main: "#6a5599", bg: "#f1edf9", border: "#d2c6eb" },
  NF: { ja: "外交官", en: "Diplomat", main: "#3d7d63", bg: "#eaf5f0", border: "#b9ddce" },
  SJ: { ja: "番人", en: "Sentinel", main: "#3b6f93", bg: "#eaf2f8", border: "#bdd4e5" },
  SP: { ja: "探検家", en: "Explorer", main: "#ad7728", bg: "#fdf5e6", border: "#ebd1a2" }
};

// 全16タイプ × 相棒10匹（計160匹）＋ 添付一覧のGBLオススメ構築16パーティ（1対1対応）
// gblTeam.members: [初手 Lead, 引先 Safe Swap, ラスイチ Closer]
const MBTI_TYPES = {
  INTJ: {
    group: "NT",
    titleJa: "建築家",
    titleEn: "Architect",
    summaryJa: "長期的なビジョンと緻密な戦略を持つ独立派。静かに本質を見抜き、独自のルートで目標をやり遂げます。",
    summaryEn: "An independent strategist with long-term vision. You spot patterns quietly and reach ambitious goals your own way.",
    strengths: ["戦略思考", "高い集中力", "揺るがない信念"],
    compatible: ["ENFP", "ENTP"],
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#4）",
      tagEn: "Great League: Mega Edition (#4)",
      synergyJa: "初手メルメタルで格闘・地面を誘って退き、万能引先メガヤミラミで展開を掌握。最後は高火力シャドウスターミーでシールド上から詰め切る知略構築。",
      synergyEn: "Melmetal baits out Ground/Fighting so Mega Sableye controls mid-game, setting up Shadow Starmie to sweep late.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 809, nameJa: "メルメタル", nameEn: "Melmetal" },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 10066, fallbackId: 302, nameJa: "メガヤミラミ", nameEn: "Mega Sableye", isMega: true },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 121, nameJa: "スターミー", nameEn: "Shadow Starmie", isShadow: true }
      ]
    },
    partners: [
      { id: 150, nameJa: "ミュウツー", nameEn: "Mewtwo", pref: [92, 88, 92, 84], reasonJa: "圧倒的な知性と自立心で、高みを目指して孤高に歩む姿がそっくり。", reasonEn: "Independent intellect walking its own path toward mastery." },
      { id: 376, nameJa: "メタグロス", nameEn: "Metagross", pref: [74, 72, 95, 92], reasonJa: "スパコン並みの計算力と冷静さで最適解を導き出す名参謀。", reasonEn: "A supercomputer brain solving complex challenges calmly." },
      { id: 65, nameJa: "フーディン", nameEn: "Alakazam", pref: [84, 94, 88, 72], reasonJa: "深い思考力で何手先も読み切る、知略型の頼もしい相棒。", reasonEn: "Reads several moves ahead with razor-sharp intellect." },
      { id: 462, nameJa: "ジバコイル", nameEn: "Magnezone", pref: [66, 68, 86, 86], reasonJa: "緻密なシステム管理と安定した出力を誇る堅実な分析役。", reasonEn: "A precise, systematic strategist built for steady execution." },
      { id: 826, nameJa: "イオルブ", nameEn: "Orbeetle", pref: [62, 82, 78, 78], reasonJa: "周囲の状況を広く俯瞰し、冷静に計画を組み立てる知性派。", reasonEn: "Scans the big picture from above and plans carefully." },
      { id: 609, nameJa: "シャンデラ", nameEn: "Chandelure", pref: [88, 82, 74, 62], reasonJa: "静かな佇まいの奥に燃えるような信念と独自の美学を秘めた相棒。", reasonEn: "Quiet composure hiding intense focus and original vision." },
      { id: 491, nameJa: "ダークライ", nameEn: "Darkrai", pref: [95, 90, 76, 68], reasonJa: "群れずに自分の領域を守り抜く、芯の強いマイウェイ型。", reasonEn: "Guards its solitary space with deep conviction." },
      { id: 765, nameJa: "ヤレユータン", nameEn: "Oranguru", pref: [58, 66, 64, 62], reasonJa: "静かに采配を振るいながら周りとも調和を保つバランス型の軍師。", reasonEn: "A calm tactician balancing logic with quiet composure." },
      { id: 249, nameJa: "ルギア", nameEn: "Lugia", pref: [78, 86, 68, 88], reasonJa: "高い視座と抑制された強さで、秩序を守り抜く静かな守護者。", reasonEn: "Restrained power and foresight keeping everything in order." },
      { id: 386, nameJa: "デオキシス", nameEn: "Deoxys", pref: [82, 95, 82, 90], reasonJa: "状況に応じて最適フォルムへ切り替える究極の合理主義者。", reasonEn: "Adapts cleanly into the optimal form for every problem." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#10）",
      tagEn: "Great League: Mega Edition (#10)",
      synergyJa: "パンプジンが苦手な地面を完封し、裏のシビビール＆パルスワンの電気2枚（ABB）で意表を突くギミック構築。あなをほる追加のパルスワンで鋼・毒にも圧力をかけられる。",
      synergyEn: "Gourgeist shuts down Ground threats while Eelektrik and Dig-upgraded Boltund form a clever Electric ABB backline.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 711, nameJa: "パンプジン", nameEn: "Gourgeist" },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 603, nameJa: "シビビール", nameEn: "Eelektrik" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 836, nameJa: "パルスワン", nameEn: "Boltund" }
      ]
    },
    partners: [
      { id: 479, nameJa: "ロトム", nameEn: "Rotom", pref: [62, 86, 78, 88], reasonJa: "あらゆる仕組みに興味津々で、型にはまらない自由な発想がベストマッチ。", reasonEn: "Endlessly curious about gadgets and unconventional possibilities." },
      { id: 199, nameJa: "ヤドキング", nameEn: "Slowking", pref: [86, 82, 88, 64], reasonJa: "マイペースに真理を探究し続ける、穏やかで知的な相棒。", reasonEn: "A calm, eccentric thinker exploring mysteries at its own pace." },
      { id: 137, nameJa: "ポリゴン", nameEn: "Porygon", pref: [74, 72, 94, 76], reasonJa: "デジタルや論理の世界を自由に旅する、知的好奇心の象徴。", reasonEn: "An emblem of pure logic exploring digital frontiers." },
      { id: 201, nameJa: "アンノーン", nameEn: "Unown", pref: [92, 95, 82, 86], reasonJa: "暗号や法則の奥に潜む意味をひたすら追い求める神秘的な探究者。", reasonEn: "Drawn to hidden symbols, codes, and abstract mysteries." },
      { id: 579, nameJa: "ランクルス", nameEn: "Reuniclus", pref: [78, 76, 66, 68], reasonJa: "柔らかい思考でアイデアをつなぎ合わせる、穏やかなラボ型パートナー。", reasonEn: "Links ideas fluidly with gentle intellectual curiosity." },
      { id: 480, nameJa: "ユクシー", nameEn: "Uxie", pref: [88, 84, 92, 58], reasonJa: "知識を蓄え静かに見守る、究極の知性派バランスモデル。", reasonEn: "A serene keeper of knowledge and objective insight." },
      { id: 606, nameJa: "オーベム", nameEn: "Beheeyem", pref: [84, 92, 84, 90], reasonJa: "常人とは違う視点から世界を観測するユニークな思考家。", reasonEn: "Observes the world from an inventive, otherworldly angle." },
      { id: 178, nameJa: "ネイティオ", nameEn: "Xatu", pref: [94, 88, 68, 72], reasonJa: "過去と未来のつながりを静かに見つめ続ける思索型の相棒。", reasonEn: "Contemplates time and patterns in quiet stillness." },
      { id: 121, nameJa: "スターミー", nameEn: "Starmie", pref: [68, 80, 74, 82], reasonJa: "幾何学的な美しさと宇宙へのロマンを秘めたスマートな探究役。", reasonEn: "Combines crisp geometry with cosmic curiosity." },
      { id: 437, nameJa: "ドータクン", nameEn: "Bronzong", pref: [60, 62, 64, 60], reasonJa: "時代の知恵を受け継ぎつつ冷静に判断する安定感ある知恵袋。", reasonEn: "A calm, balanced vessel of timeless analytical wisdom." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#6）",
      tagEn: "Great League: Mega Edition (#6)",
      synergyJa: "シャドウサザンドラの弱点であるフェアリー・格闘・虫を、アーマーガアとシャドウアローラガラガラの裏2枚が完封。圧倒的火力でテンポを支配する攻撃的ABC構築。",
      synergyEn: "Corviknight and Shadow Alolan Marowak completely cover Shadow Hydreigon's weaknesses to dominate tempo.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 635, nameJa: "サザンドラ", nameEn: "Shadow Hydreigon", isShadow: true },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 823, nameJa: "アーマーガア", nameEn: "Corviknight" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 10115, fallbackId: 105, nameJa: "Aガラガラ", nameEn: "Shadow A. Marowak", isShadow: true }
      ]
    },
    partners: [
      { id: 395, nameJa: "エンペルト", nameEn: "Empoleon", pref: [72, 68, 82, 92], reasonJa: "気高い誇りと的確な判断力で群れを導く、王道のリーダー気質。", reasonEn: "Leads with regal pride, composure, and decisive command." },
      { id: 384, nameJa: "レックウザ", nameEn: "Rayquaza", pref: [86, 94, 88, 88], reasonJa: "高い視座から全体を俯瞰し、乱れた場を収める圧倒的存在感。", reasonEn: "Surveys the big picture from above and restores order." },
      { id: 248, nameJa: "バンギラス", nameEn: "Tyranitar", pref: [90, 62, 94, 84], reasonJa: "どんな逆境にも動じず突き進む、頼もしいパワー系パートナー。", reasonEn: "An unstoppable force that thrives under high stakes." },
      { id: 445, nameJa: "ガブリアス", nameEn: "Garchomp", pref: [82, 74, 90, 78], reasonJa: "スピードと決定力を兼ね備え、最短ルートで勝利を掴むエース。", reasonEn: "Decisive speed and dominance aiming straight for victory." },
      { id: 373, nameJa: "ボーマンダ", nameEn: "Salamence", pref: [88, 86, 76, 70], reasonJa: "大きな夢を絶対に諦めず、空へ羽ばたく情熱的な実行派。", reasonEn: "Chases bold dreams relentlessly until soaring high." },
      { id: 637, nameJa: "ウルガモス", nameEn: "Volcarona", pref: [78, 90, 70, 74], reasonJa: "周囲を照らす太陽のようなカリスマ性と信念を持つ先導者。", reasonEn: "Radiates commanding warmth like a guiding sun." },
      { id: 497, nameJa: "ジャローダ", nameEn: "Serperior", pref: [66, 78, 84, 90], reasonJa: "優雅な気品と冷静な戦略眼で主導権を握るスマートな司令塔。", reasonEn: "Controls the field smoothly with poise and sharp vision." },
      { id: 625, nameJa: "キリキザン", nameEn: "Bisharp", pref: [60, 64, 88, 86], reasonJa: "統率の取れたチームワークで任務を遂行する実務派キャプテン。", reasonEn: "Directs coordinated strategy with disciplined precision." },
      { id: 483, nameJa: "ディアルガ", nameEn: "Dialga", pref: [64, 88, 92, 94], reasonJa: "時間やスケジュールを掌握し、大きな秩序を築くスケール感。", reasonEn: "Commands long-term order with towering perspective." },
      { id: 644, nameJa: "ゼクロム", nameEn: "Zekrom", pref: [62, 68, 66, 62], reasonJa: "掲げた理想を力強い行動で現実へ変えていくバランス型の指揮官。", reasonEn: "Turns bold ideals into reality through steady drive." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#12）",
      tagEn: "Great League: Mega Edition (#12)",
      synergyJa: "シャドウハクリューで草・電気を牽制し、環境読みの「かみつく」搭載カメックス＆ドヒドイデの水2枚でゴースト・エスパーを奇襲する発想力バツグンの構築。",
      synergyEn: "Shadow Dragonair pressures Grass/Electric while Bite Blastoise and Bite Toxapex catch Ghosts and Psychics off guard.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 148, nameJa: "ハクリュー", nameEn: "Shadow Dragonair", isShadow: true },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 9, nameJa: "カメックス", nameEn: "Blastoise", moveBadge: "かみつく", moveBadgeEn: "Bite" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 748, nameJa: "ドヒドイデ", nameEn: "Toxapex", moveBadge: "かみつく", moveBadgeEn: "Bite" }
      ]
    },
    partners: [
      { id: 94, nameJa: "ゲンガー", nameEn: "Gengar", pref: [86, 84, 82, 90], reasonJa: "いたずら心とキレのあるセンスで、退屈な日常をワクワクに変える相棒。", reasonEn: "Brings mischievous wit and sparks to every dull moment." },
      { id: 571, nameJa: "ゾロアーク", nameEn: "Zoroark", pref: [72, 92, 88, 84], reasonJa: "相手の裏をかく鮮やかなトリックと変幻自在な発想がリンク。", reasonEn: "A clever strategist mastering illusions and surprises." },
      { id: 52, nameJa: "ニャース", nameEn: "Meowth", pref: [92, 68, 76, 72], reasonJa: "軽快なトークと閃きでチャンスをつかみに行く、憎めない相棒。", reasonEn: "Sharp-tongued, resourceful, and always pitching new schemes." },
      { id: 547, nameJa: "エルフーン", nameEn: "Whimsicott", pref: [78, 80, 62, 94], reasonJa: "予測不能なひらめきと軽やかさで場をかき回すトリックスター。", reasonEn: "Playfully flips expectations with breezy cleverness." },
      { id: 302, nameJa: "ヤミラミ", nameEn: "Sableye", pref: [60, 74, 84, 82], reasonJa: "斜め上の発想と独自のルールで楽しむ、通好みなアイデアマン。", reasonEn: "Finds surprising angles with eccentric, sharp wit." },
      { id: 861, nameJa: "オーロンゲ", nameEn: "Grimmsnarl", pref: [82, 76, 92, 78], reasonJa: "型破りなアプローチと押しの強さで突破口を作る挑戦者。", reasonEn: "Breaks conventions with fearless creativity and nerve." },
      { id: 908, nameJa: "マスカーニャ", nameEn: "Meowscarada", pref: [88, 90, 78, 86], reasonJa: "観客をアッと驚かせる華麗な仕掛けが得意な知性派エンターテイナー。", reasonEn: "Dazzles everyone with clever misdirection and style." },
      { id: 429, nameJa: "ムウマージ", nameEn: "Mismagius", pref: [66, 86, 74, 70], reasonJa: "不思議な呪文や仮説を試すことが大好きな好奇心旺盛タイプ。", reasonEn: "Delights in testing wild theories and playful spells." },
      { id: 877, nameJa: "モルペコ", nameEn: "Morpeko", pref: [74, 62, 66, 88], reasonJa: "スイッチ一つでキャラが変わるような柔軟さと愛嬌を持つ相棒。", reasonEn: "Unpredictable mood shifts full of spirited charm." },
      { id: 441, nameJa: "ペラップ", nameEn: "Chatot", pref: [94, 64, 62, 62], reasonJa: "テンポの良い掛け合いと話題の豊富さで周囲を巻き込むトーク達人。", reasonEn: "Lights up conversations with quick rhythm and wit." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#15）",
      tagEn: "Great League: Mega Edition (#15)",
      synergyJa: "メガピクシーが苦手な毒・鋼をヌオーが受け止め、引先シャドウヤルキモノでテンポを整える王道の補完。静かな堅実さと終盤の決定力を両立。",
      synergyEn: "Quagsire shields Mega Clefable from Steel and Poison, while Shadow Vigoroth stabilizes the swap game.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 10278, fallbackId: 36, nameJa: "メガピクシー", nameEn: "Mega Clefable", isMega: true },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 288, nameJa: "ヤルキモノ", nameEn: "Shadow Vigoroth", isShadow: true },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 195, nameJa: "ヌオー", nameEn: "Quagsire" }
      ]
    },
    partners: [
      { id: 282, nameJa: "サーナイト", nameEn: "Gardevoir", pref: [78, 88, 92, 86], reasonJa: "相手の想いに敏感に寄り添い、大切な人を守り抜く優しさと強さ。", reasonEn: "Deeply attuned to emotions and fiercely protective of allies." },
      { id: 196, nameJa: "エーフィ", nameEn: "Espeon", pref: [84, 92, 74, 82], reasonJa: "小さな変化を先読みする直感と、凛とした忠誠心がぴったり。", reasonEn: "Reads subtle shifts intuitively with serene loyalty." },
      { id: 448, nameJa: "ルカリオ", nameEn: "Lucario", pref: [72, 76, 68, 92], reasonJa: "波動で心を感じ取り、自分の正義を静かに貫くストイックな相棒。", reasonEn: "Senses inner aura and quietly stands up for what is right." },
      { id: 38, nameJa: "キュウコン", nameEn: "Ninetales", pref: [88, 84, 78, 76], reasonJa: "神秘的な佇まいと長い目で物事を見つめる思慮深さが共鳴。", reasonEn: "Carries mystical wisdom and enduring quiet devotion." },
      { id: 643, nameJa: "レシラム", nameEn: "Reshiram", pref: [68, 94, 84, 94], reasonJa: "誠実な真実を掲げてより良い世界を願う、気高い理想主義の象徴。", reasonEn: "Champion of truth illuminating a brighter future." },
      { id: 716, nameJa: "ゼルネアス", nameEn: "Xerneas", pref: [62, 80, 94, 80], reasonJa: "周囲へ穏やかな希望と調和を分かち合う、温かい導き手。", reasonEn: "Shares gentle life and harmony with everyone nearby." },
      { id: 350, nameJa: "ミロカロス", nameEn: "Milotic", pref: [76, 70, 88, 66], reasonJa: "争いを静めて心の波を穏やかに整える、優美な癒やしの存在。", reasonEn: "Calms troubled hearts with serene grace and beauty." },
      { id: 488, nameJa: "クレセリア", nameEn: "Cresselia", pref: [90, 90, 86, 72], reasonJa: "不安な夜にも寄り添って安らぎの夢を届ける優しい守り神。", reasonEn: "Guides troubled minds toward peaceful, hopeful dreams." },
      { id: 655, nameJa: "マフォクシー", nameEn: "Delphox", pref: [64, 86, 64, 64], reasonJa: "未来を見通す直感と丁寧な気配りでバランスを取る賢者型。", reasonEn: "Balances intuition and careful planning like a gentle sage." },
      { id: 858, nameJa: "ブリムオン", nameEn: "Hatterene", pref: [94, 82, 80, 62], reasonJa: "感情を鋭く察知するため、静かな空間を愛する繊細な共感者。", reasonEn: "Senses strong feelings intensely and treasures quiet calm." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#5）",
      tagEn: "Great League: Mega Edition (#5)",
      synergyJa: "ドラゴン（チルタリス）・毒フェアリー（Sガラルマタドガス）・水地面（Sヌオー）が弱点を綺麗に補い合う調和美バツグンの3体。氷・岩・鋼を裏の2枚で広くカバー。",
      synergyEn: "Altaria pairs harmoniously with Shadow Galarian Weezing and Shadow Quagsire to patch up Ice, Fairy, and Steel matchups.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 334, nameJa: "チルタリス", nameEn: "Altaria" },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 10167, fallbackId: 110, nameJa: "Gマタドガス", nameEn: "Shadow G. Weezing", isShadow: true },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 195, nameJa: "ヌオー", nameEn: "Shadow Quagsire", isShadow: true }
      ]
    },
    partners: [
      { id: 778, nameJa: "ミミッキュ", nameEn: "Mimikyu", pref: [92, 88, 92, 82], reasonJa: "本当の気持ちをそっと抱えつつ、誰かと心を通わせたい優しさが重なる。", reasonEn: "Tender-hearted, imaginative, and wishing for genuine connection." },
      { id: 280, nameJa: "ラルトス", nameEn: "Ralts", pref: [84, 78, 95, 70], reasonJa: "人の感情に繊細に共鳴し、温かい場所に自然と惹かれる相棒。", reasonEn: "Feels emotions deeply and blooms around kindness." },
      { id: 359, nameJa: "アブソル", nameEn: "Absol", pref: [88, 86, 74, 68], reasonJa: "誤解されても誰かのために真実を伝えようとする、誠実な魂。", reasonEn: "Often misunderstood, yet watches over others out of quiet care." },
      { id: 104, nameJa: "カラカラ", nameEn: "Cubone", pref: [94, 68, 86, 62], reasonJa: "静かな思い出を大切にし、心の奥に真っ直ぐな優しさを持つ存在。", reasonEn: "Cherishes heartfelt memories beneath a quiet shell." },
      { id: 570, nameJa: "ゾロア", nameEn: "Zorua", pref: [72, 84, 68, 88], reasonJa: "繊細な心を守りながらも、自由な遊び心を忘れない夢想家。", reasonEn: "Protects a tender heart while staying playful and imaginative." },
      { id: 334, nameJa: "チルタリス", nameEn: "Altaria", pref: [64, 82, 84, 78], reasonJa: "やわらかなメロディで包み込み、自由な空を漂う穏やかな相棒。", reasonEn: "Drifts freely through clouds humming soothing melodies." },
      { id: 677, nameJa: "ニャスパー", nameEn: "Espurr", pref: [90, 92, 72, 76], reasonJa: "控えめな表情の裏に大きな感受性と不思議なパワーを秘めた子。", reasonEn: "Holds vast emotional energy behind a calm gaze." },
      { id: 517, nameJa: "ムンナ", nameEn: "Munna", pref: [76, 94, 88, 90], reasonJa: "夢や物語の世界をふわふわと行き来する、ロマンチックな想像派。", reasonEn: "Lives among gentle dreams and vivid inner stories." },
      { id: 549, nameJa: "ドレディア", nameEn: "Lilligant", pref: [68, 70, 82, 64], reasonJa: "自分の好きな美しさやペースを丁寧に育てる、可憐な理想派。", reasonEn: "Nurtures beauty and personal harmony at its own pace." },
      { id: 251, nameJa: "セレビィ", nameEn: "Celebi", pref: [60, 90, 80, 92], reasonJa: "時の森を軽やかに行き来しながら、優しい願いを繋ぐ妖精の相棒。", reasonEn: "A gentle wanderer carrying hopeful wishes across time." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#13）",
      tagEn: "Great League: Mega Edition (#13)",
      synergyJa: "環境上位のピクシーが先陣を切り、シャドウヤルキモノで鋼や格闘の引き先を捌き、最後はトップメタのメガヤミラミで締めくくる主人公感のある王道連携パ。",
      synergyEn: "Top-tier Clefable leads boldly while Shadow Vigoroth pivots into Mega Sableye for a reliable closing push.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 36, nameJa: "ピクシー", nameEn: "Clefable" },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 288, nameJa: "ヤルキモノ", nameEn: "Shadow Vigoroth", isShadow: true },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 10066, fallbackId: 302, nameJa: "メガヤミラミ", nameEn: "Mega Sableye", isMega: true }
      ]
    },
    partners: [
      { id: 468, nameJa: "トゲキッス", nameEn: "Togekiss", pref: [84, 86, 92, 86], reasonJa: "争いのない調和を好み、みんなの輪に幸運と安心をもたらす存在。", reasonEn: "Brings harmony and uplifting energy wherever people unite." },
      { id: 700, nameJa: "ニンフィア", nameEn: "Sylveon", pref: [88, 74, 94, 72], reasonJa: "柔らかな気配りで場を和ませ、自然と絆を深めていく相棒。", reasonEn: "Soothes tension effortlessly and strengthens heartfelt bonds." },
      { id: 59, nameJa: "ウインディ", nameEn: "Arcanine", pref: [82, 68, 76, 88], reasonJa: "気品と熱意を兼ね備え、一緒に走る人の背中を力強く押してくれる。", reasonEn: "Noble, loyal, and inspiring everyone who journeys beside it." },
      { id: 250, nameJa: "ホウオウ", nameEn: "Ho-Oh", pref: [76, 94, 84, 92], reasonJa: "虹のように希望を広げ、信じる人を照らし続ける象徴的リーダー。", reasonEn: "Shines like a rainbow guiding hearts toward bright hope." },
      { id: 380, nameJa: "ラティアス", nameEn: "Latias", pref: [70, 88, 88, 66], reasonJa: "相手の気持ちを敏感に汲み取って軽やかに寄り添う思いやり派。", reasonEn: "Reads hearts effortlessly and flies beside those in need." },
      { id: 154, nameJa: "メガニウム", nameEn: "Meganium", pref: [62, 66, 90, 76], reasonJa: "荒れた雰囲気もふんわり癒やして穏やかにまとめる調和役。", reasonEn: "Turns tense moments into calm, welcoming harmony." },
      { id: 671, nameJa: "フラージェス", nameEn: "Florges", pref: [64, 78, 80, 90], reasonJa: "愛情を注いで場を整え、みんなの居場所を美しく守り抜く存在。", reasonEn: "Cultivates welcoming spaces where everyone can bloom." },
      { id: 923, nameJa: "パーモット", nameEn: "Pawmot", pref: [92, 64, 82, 74], reasonJa: "倒れそうな仲間にも手を差し伸べて勇気を分けてくれる熱い相棒。", reasonEn: "Always ready to revive teammates with bright encouragement." },
      { id: 812, nameJa: "ゴリランダー", nameEn: "Rillaboom", pref: [94, 72, 70, 80], reasonJa: "力強いリズムでグループの心拍を一つにする頼もしいまとめ役。", reasonEn: "Unites the whole team behind one inspiring beat." },
      { id: 481, nameJa: "エムリット", nameEn: "Mesprit", pref: [60, 90, 78, 62], reasonJa: "喜びや共感の大切さを教える、穏やかなバランス型の導き手。", reasonEn: "Balances empathy and vision to inspire genuine growth." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#11）",
      tagEn: "Great League: Mega Edition (#11)",
      synergyJa: "高耐久デオキシス(D)からフェアリー打点のピクシーへ繋ぎ、ブレイズキック習得で強化されたメガムクホークが空から一気に決めるワクワク全開の構築。",
      synergyEn: "Defense Deoxys anchors lead battles while Clefable softens threats for Mega Staraptor's explosive endgame sweep.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 10002, fallbackId: 386, nameJa: "デオキシス(D)", nameEn: "Deoxys (Def)" },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 36, nameJa: "ピクシー", nameEn: "Clefable" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 10308, fallbackId: 398, nameJa: "メガムクホーク", nameEn: "Mega Staraptor", isMega: true }
      ]
    },
    partners: [
      { id: 133, nameJa: "イーブイ", nameEn: "Eevee", pref: [84, 90, 86, 88], reasonJa: "どんな未来へも進化できる無限の可能性と愛らしさがそのまま重なる。", reasonEn: "Bursting with adaptability, curiosity, and infinite potential." },
      { id: 151, nameJa: "ミュウ", nameEn: "Mew", pref: [88, 95, 82, 94], reasonJa: "遊び心たっぷりに世界中を飛び回る、純粋なワクワク感の象徴。", reasonEn: "Playful wonder chasing joy and discovery everywhere." },
      { id: 175, nameJa: "トゲピー", nameEn: "Togepi", pref: [76, 72, 94, 74], reasonJa: "素直な喜びを周囲にふりまき、一緒にいる人を笑顔にする相棒。", reasonEn: "Shares pure optimism that brightens everyone around it." },
      { id: 311, nameJa: "プラスル", nameEn: "Plusle", pref: [94, 68, 88, 78], reasonJa: "全力の応援とエネルギーで仲間を笑顔にするチアリーダー気質。", reasonEn: "Cheers friends onward with contagious sparkle and joy." },
      { id: 702, nameJa: "デデンネ", nameEn: "Dedenne", pref: [90, 66, 80, 66], reasonJa: "愛嬌たっぷりのアンテナで面白い人や話題をキャッチする社交派。", reasonEn: "Tunes in warmly to new friends and lively vibes." },
      { id: 385, nameJa: "ジラーチ", nameEn: "Jirachi", pref: [66, 94, 90, 84], reasonJa: "星の願いのように夢を語り合い、心を弾ませるロマン派。", reasonEn: "Carries starry wishes and boundless creative optimism." },
      { id: 743, nameJa: "アブリボン", nameEn: "Ribombee", pref: [78, 80, 74, 82], reasonJa: "軽やかなフットワークとセンスで幸せを届けるチャーミングな相棒。", reasonEn: "Spreads cheerful charm lightly wherever it flies." },
      { id: 190, nameJa: "エイパム", nameEn: "Aipom", pref: [92, 76, 66, 92], reasonJa: "興味を持ったら即飛びつく、無邪気で元気いっぱいな好奇心タイプ。", reasonEn: "Jumps right into anything fun and delightfully new." },
      { id: 327, nameJa: "パッチール", nameEn: "Spinda", pref: [62, 86, 68, 90], reasonJa: "世界に一つだけの個性とゆるいリズムを楽しむ自由人パートナー。", reasonEn: "Celebrates one-of-a-kind quirks with lighthearted rhythm." },
      { id: 162, nameJa: "オオタチ", nameEn: "Furret", pref: [64, 62, 78, 62], reasonJa: "お散歩気分で気ままに歩き回る、親しみやすいバランス型の相棒。", reasonEn: "Strolls happily through life welcoming every surprise." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（前半の採用1位パ）",
      tagEn: "Great League: Mega Edition (#1 Most Used)",
      synergyJa: "世界ランカー採用1位の王道構築。シャドウガラガラが鋼・炎をどろかけで削り、高耐久ノコッチとドオーで着実に相手を追い詰める圧倒的安定感。",
      synergyEn: "Top-used core: Shadow Marowak pressures Steels/Fires while bulky Dunsparce and Clodsire close steadily.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 105, nameJa: "ガラガラ", nameEn: "Shadow Marowak", isShadow: true },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 206, nameJa: "ノコッチ", nameEn: "Dunsparce" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 980, nameJa: "ドオー", nameEn: "Clodsire" }
      ]
    },
    partners: [
      { id: 9, nameJa: "カメックス", nameEn: "Blastoise", pref: [76, 84, 82, 90], reasonJa: "どっしり構えて着実に任務をやり遂げる、頼りがいのある守護神。", reasonEn: "Rock-solid, disciplined, and always ready when needed." },
      { id: 306, nameJa: "ボスゴドラ", nameEn: "Aggron", pref: [86, 90, 88, 92], reasonJa: "自分の縄張りを地道に整え、責任を持って守り抜く職人気質。", reasonEn: "Diligently maintains and protects what matters most." },
      { id: 227, nameJa: "エアームド", nameEn: "Skarmory", pref: [90, 76, 86, 84], reasonJa: "規律正しく誇り高く、どんなときも質実剛健に振る舞う相棒。", reasonEn: "Tough, disciplined, and resilient through every storm." },
      { id: 379, nameJa: "レジスチル", nameEn: "Registeel", pref: [94, 88, 94, 88], reasonJa: "どんな圧力にも揺るがない鉄壁の安定感と堅実さの象徴。", reasonEn: "Unyielding consistency and composure under pressure." },
      { id: 212, nameJa: "ハッサム", nameEn: "Scizor", pref: [78, 72, 90, 80], reasonJa: "洗練された手順と確かな精度で仕事を仕上げるクールな実務派。", reasonEn: "Executes tasks cleanly with razor-sharp precision." },
      { id: 638, nameJa: "コバルオン", nameEn: "Cobalion", pref: [82, 68, 84, 94], reasonJa: "ルールと信義を重んじ、ぶれずに正しい道を選び抜く鋼の意志。", reasonEn: "Upholds fairness and order with calm steel resolve." },
      { id: 411, nameJa: "トリデプス", nameEn: "Bastiodon", pref: [88, 92, 68, 78], reasonJa: "何があっても最後まで踏みとどまって守り抜く鉄壁の盾役。", reasonEn: "Stands firm as an unbreakable shield for the team." },
      { id: 572, nameJa: "チラーミィ", nameEn: "Minccino", pref: [60, 78, 66, 86], reasonJa: "身の回りをいつでもきれいに整頓したい、几帳面で可愛い相棒。", reasonEn: "Finds joy in neatness, tidiness, and tidy routines." },
      { id: 389, nameJa: "ドダイトス", nameEn: "Torterra", pref: [72, 82, 62, 68], reasonJa: "小さな命を背中に乗せて支える、穏やかで安心感あふれる大地。", reasonEn: "Patiently grounds and supports others like steady earth." },
      { id: 750, nameJa: "バンバドロ", nameEn: "Mudsdale", pref: [64, 66, 70, 62], reasonJa: "派手さはなくてもコツコツと確かな成果を運ぶ、誠実な働き者。", reasonEn: "Steady, tireless worker carrying heavy loads reliably." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#1）",
      tagEn: "Great League: Mega Edition (#1)",
      synergyJa: "シャドウAベトベトンの唯一の弱点（地面）をオニシズクモがしっかり受け止め、電気や岩に強いシャドウヌオーで締めくくる、互いに弱点を守り合う安心の補完構築。",
      synergyEn: "Araquanid shields Shadow Alolan Muk from Ground attacks, while Shadow Quagsire stops Electric and Rock threats.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 10113, fallbackId: 89, nameJa: "Aベトベトン", nameEn: "Shadow A. Muk", isShadow: true },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 752, nameJa: "オニシズクモ", nameEn: "Araquanid" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 195, nameJa: "ヌオー", nameEn: "Shadow Quagsire", isShadow: true }
      ]
    },
    partners: [
      { id: 242, nameJa: "ハピナス", nameEn: "Blissey", pref: [76, 82, 94, 86], reasonJa: "困っている人を見逃さず、惜しみなく優しさを分け与える癒やしの象徴。", reasonEn: "Radiates unconditional care and heals weary hearts." },
      { id: 876, nameJa: "イエッサン", nameEn: "Indeedee", pref: [88, 86, 84, 92], reasonJa: "相手の求めていることを先回りして支える、究極の気配り上手。", reasonEn: "Anticipates others' needs with calm, thoughtful service." },
      { id: 531, nameJa: "タブンネ", nameEn: "Audino", pref: [70, 74, 90, 72], reasonJa: "相手の小さなサインに耳を澄まして気づいてあげられる聞き上手。", reasonEn: "Listens closely and senses what others need most." },
      { id: 764, nameJa: "キュワワー", nameEn: "Comfey", pref: [64, 68, 88, 78], reasonJa: "日常に小さな彩りと癒やしを届けてくれる優しいサポーター。", reasonEn: "Weaves gentle comfort and care into everyday life." },
      { id: 134, nameJa: "シャワーズ", nameEn: "Vaporeon", pref: [84, 70, 78, 68], reasonJa: "静かに寄り添いながら大切な人のそばを守り続ける誠実な相棒。", reasonEn: "Stays quietly close and watches over loved ones warmly." },
      { id: 508, nameJa: "ムーランド", nameEn: "Stoutland", pref: [62, 88, 80, 90], reasonJa: "雪山で迷った人を助け出すような、責任感と温かさの名コンビ。", reasonEn: "Faithfully rescues and shelters anyone who loses their way." },
      { id: 869, nameJa: "マホイップ", nameEn: "Alcremie", pref: [72, 76, 86, 62], reasonJa: "心を込めておもてなしする甘く温かい存在で、周囲を笑顔に。", reasonEn: "Delights in thoughtful treats that make everyone feel cozy." },
      { id: 184, nameJa: "マリルリ", nameEn: "Azumarill", pref: [66, 80, 72, 84], reasonJa: "穏やかな見かけの奥に、大切なものを守る確かな強さを持つ相棒。", reasonEn: "Soft-hearted yet fiercely dependable when protection matters." },
      { id: 980, nameJa: "ドオー", nameEn: "Clodsire", pref: [92, 66, 66, 64], reasonJa: "そばにいるだけで肩の力が抜ける、おおらかで優しい癒やし枠。", reasonEn: "Easygoing, comforting presence that eases every worry." },
      { id: 925, nameJa: "イッカネズミ", nameEn: "Maushold", pref: [80, 92, 82, 88], reasonJa: "家族や仲間のつながりを何より大切に守り抜く温かいチーム型。", reasonEn: "Values close bonds and quietly looks out for the whole group." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#3）",
      tagEn: "Great League: Mega Edition (#3)",
      synergyJa: "初手ホルードが地面・岩・電気を圧倒し、メルメタルの鋼圧力でフェアリーや飛行を管理。ラスイチは格闘とゴーストに強いヨノワールが確実に仕留める実務派構築。",
      synergyEn: "Diggersby anchors lead coverage, Melmetal pressures Fairies and Flyers, and Dusknoir cleans up late with clear roles.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 660, nameJa: "ホルード", nameEn: "Diggersby" },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 809, nameJa: "メルメタル", nameEn: "Melmetal" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 477, nameJa: "ヨノワール", nameEn: "Dusknoir" }
      ]
    },
    partners: [
      { id: 823, nameJa: "アーマーガア", nameEn: "Corviknight", pref: [78, 86, 84, 92], reasonJa: "的確な仕事ぶりで空の交通を支える、信頼と規律の象徴。", reasonEn: "Reliable, sharp, and trusted to keep everything running smoothly." },
      { id: 68, nameJa: "カイリキー", nameEn: "Machamp", pref: [90, 82, 88, 84], reasonJa: "鍛え上げた規律とパワーで、難しい課題も真正面から片づける相棒。", reasonEn: "Tackles tough challenges head-on with disciplined strength." },
      { id: 398, nameJa: "ムクホーク", nameEn: "Staraptor", pref: [86, 74, 80, 88], reasonJa: "恐れず先頭に立って仲間を率いる、頼もしく凛々しい指揮役。", reasonEn: "Takes the lead fearlessly and keeps the flock moving forward." },
      { id: 628, nameJa: "ウォーグル", nameEn: "Braviary", pref: [92, 78, 74, 80], reasonJa: "仲間を守る誇りと大胆な行動力で周囲を引っ張る王道リーダー。", reasonEn: "Leads boldly from the front with unwavering courage." },
      { id: 18, nameJa: "ピジョット", nameEn: "Pidgeot", pref: [72, 68, 70, 74], reasonJa: "的確なスピード感と安定感でチームを支える爽やかなまとめ役。", reasonEn: "Steady, dependable speed keeping everyone well-coordinated." },
      { id: 612, nameJa: "オノノクス", nameEn: "Haxorus", pref: [80, 90, 94, 86], reasonJa: "揺るがない基準と圧倒的な突破力で結果を取りに行く実力派。", reasonEn: "Delivers decisive results with firm standards and power." },
      { id: 473, nameJa: "マンムー", nameEn: "Mamoswine", pref: [66, 92, 86, 90], reasonJa: "厳しい環境でも着実に前へ進み続ける、現場主義の力持ち。", reasonEn: "Charges reliably through tough terrain to get things done." },
      { id: 232, nameJa: "ドンファン", nameEn: "Donphan", pref: [64, 80, 68, 66], reasonJa: "堅実な段取りとタフさで裏方も表舞台もこなすバランス型実務家。", reasonEn: "Grounds plans steadily with sturdy, no-nonsense effort." },
      { id: 297, nameJa: "ハリテヤマ", nameEn: "Hariyama", pref: [84, 72, 64, 70], reasonJa: "礼儀を重んじつつ堂々と構える、面倒見のいい頼れる兄貴分。", reasonEn: "Values respect, fair rules, and mentoring teammates well." },
      { id: 675, nameJa: "ゴロンダ", nameEn: "Pangoro", pref: [68, 64, 82, 94], reasonJa: "筋の通らないことが嫌いで、秩序を守る正義感の強い親分肌。", reasonEn: "Enforces fair play and refuses to tolerate rule-breaking." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#8）",
      tagEn: "Great League: Mega Edition (#8)",
      synergyJa: "シャドウガラガラが鋼・毒を抑え、万能クッション役のピクシーがドラゴン・悪を丁寧に処理。整った場へメガスターミーを投げて華やかに勝利を掴む連携パ。",
      synergyEn: "Shadow Marowak clears Steels/Poisons and Clefable absorbs Dragon/Dark pressure so Mega Starmie shines late.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 105, nameJa: "ガラガラ", nameEn: "Shadow Marowak", isShadow: true },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 36, nameJa: "ピクシー", nameEn: "Clefable" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 10280, fallbackId: 121, nameJa: "メガスターミー", nameEn: "Mega Starmie", isMega: true }
      ]
    },
    partners: [
      { id: 131, nameJa: "ラプラス", nameEn: "Lapras", pref: [76, 82, 92, 86], reasonJa: "仲間を優しく背中に乗せて運ぶような、包容力と協力精神の塊。", reasonEn: "Gentle, welcoming, and loves guiding companions safely together." },
      { id: 181, nameJa: "デンリュウ", nameEn: "Ampharos", pref: [84, 74, 86, 88], reasonJa: "迷った人にも届く温かい光を灯し、みんなを導く安心の目印。", reasonEn: "A warm beacon lighting the way for friends and travelers." },
      { id: 36, nameJa: "ピクシー", nameEn: "Clefable", pref: [70, 68, 84, 70], reasonJa: "穏やかで親しみやすく、集まった人同士をふんわりつなぐ存在。", reasonEn: "Friendly and cheerful, turning any gathering into a cozy home." },
      { id: 149, nameJa: "カイリュー", nameEn: "Dragonite", pref: [88, 88, 90, 82], reasonJa: "困っている人へまっすぐ駆けつける、心優しき王道のヒーロー。", reasonEn: "Rushes warmly across the skies to help anyone in trouble." },
      { id: 542, nameJa: "ハハコモリ", nameEn: "Leavanny", pref: [64, 90, 88, 92], reasonJa: "小さな仲間に葉っぱの服を作ってあげる、面倒見抜群の調整役。", reasonEn: "Looks after younger friends with tireless hands-on care." },
      { id: 186, nameJa: "ニョロトノ", nameEn: "Politoed", pref: [92, 72, 78, 76], reasonJa: "声をかければ仲間が集まってくる、陽気で愛されキャラのまとめ役。", reasonEn: "Gathers everyone cheerfully with upbeat community spirit." },
      { id: 835, nameJa: "ワンパチ", nameEn: "Yamper", pref: [94, 66, 82, 66], reasonJa: "みんなのもとへ元気に駆け寄り、場を一瞬で明るくする人気者。", reasonEn: "Greets everyone eagerly and brings instant smiles." },
      { id: 927, nameJa: "バウッツェル", nameEn: "Dachsbun", pref: [68, 84, 76, 84], reasonJa: "心地よい香りでおもてなしし、暮らしに安心をもたらす温かい相棒。", reasonEn: "Brings cozy warmth and comforting hospitality everywhere." },
      { id: 182, nameJa: "キレイハナ", nameEn: "Bellossom", pref: [82, 64, 74, 64], reasonJa: "息を合わせて踊るような協調性で、周囲に笑顔を咲かせる存在。", reasonEn: "Turns teamwork into joyful, sunlit harmony." },
      { id: 417, nameJa: "パチリス", nameEn: "Pachirisu", pref: [62, 62, 66, 62], reasonJa: "そっと寄り添いながらみんなを応援する、親しみやすいバランス役。", reasonEn: "Cheerful, approachable helper keeping everyone connected." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#2）",
      tagEn: "Great League: Mega Edition (#2)",
      synergyJa: "シャドウヤミラミが苦手なフェアリーをアーマーガアが受け止め、トリプルアクセル＆かみなりパンチ持ちのミミロップが高速技範囲で相手を捌く職人気質パ。",
      synergyEn: "Corviknight shields Shadow Sableye from Fairies while versatile Lopunny dismantles shields with icy and electric coverage.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 302, nameJa: "ヤミラミ", nameEn: "Shadow Sableye", isShadow: true },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 428, nameJa: "ミミロップ", nameEn: "Lopunny" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 823, nameJa: "アーマーガア", nameEn: "Corviknight" }
      ]
    },
    partners: [
      { id: 658, nameJa: "ゲッコウガ", nameEn: "Greninja", pref: [86, 82, 90, 92], reasonJa: "無駄のない動きと研ぎ澄まされた判断で任務をこなす、孤高の名手。", reasonEn: "Sleek, sharp, and adapts instantaneously in the heat of action." },
      { id: 197, nameJa: "ブラッキー", nameEn: "Umbreon", pref: [92, 76, 82, 74], reasonJa: "静かに周囲を観察し、いざというときに抜群の安定感を見せる相棒。", reasonEn: "Quietly observant, independent, and steady in the dark." },
      { id: 123, nameJa: "ストライク", nameEn: "Scyther", pref: [78, 88, 92, 84], reasonJa: "自らの技を黙々と磨き上げる、スタイリッシュな職人気質。", reasonEn: "Hones precision and agility with fierce solo focus." },
      { id: 461, nameJa: "マニューラ", nameEn: "Weavile", pref: [70, 74, 86, 94], reasonJa: "素早い機転と抜け目ない実行力で状況を切り裂く実践派。", reasonEn: "Reads openings sharply and acts with fearless speed." },
      { id: 254, nameJa: "ジュカイン", nameEn: "Sceptile", pref: [82, 90, 78, 78], reasonJa: "マイペースに自分の領域を極め、クールに結果を出すエース。", reasonEn: "Quietly masters its craft and stays cool under pressure." },
      { id: 475, nameJa: "エルレイド", nameEn: "Gallade", pref: [66, 80, 72, 68], reasonJa: "研ぎ澄まされた技術とスマートな立ち居振る舞いの剣士タイプ。", reasonEn: "Balances calm technique with sharp protective instincts." },
      { id: 405, nameJa: "レントラー", nameEn: "Luxray", pref: [88, 94, 84, 70], reasonJa: "物事の裏側まで見抜く鋭い観察眼を持つ頼もしい一匹狼。", reasonEn: "Spots details others miss with piercing, calm vision." },
      { id: 724, nameJa: "ジュナイパー", nameEn: "Decidueye", pref: [94, 84, 76, 82], reasonJa: "静かに狙いを定めて一撃で決める、集中力抜群のクール系。", reasonEn: "A calm marksman striking cleanly with steady poise." },
      { id: 745, nameJa: "ルガルガン", nameEn: "Lycanroc", pref: [64, 68, 66, 66], reasonJa: "言葉より行動で信頼を築く、飾らない自然体の相棒。", reasonEn: "Builds real trust quietly through reliable action." },
      { id: 715, nameJa: "オンバーン", nameEn: "Noivern", pref: [72, 64, 74, 88], reasonJa: "音の反響まで読み取って自在に飛び回る器用なフリースタイル。", reasonEn: "Adapts smoothly on the fly with sharp sensory control." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#9）",
      tagEn: "Great League: Mega Edition (#9)",
      synergyJa: "軽快なミミロップとメガヤミラミで相手のシールドとゴーストを誘導し、最後は高火力「ねんりき」搭載シャドウサーナイトの美学ある一撃で押し切る個性派構築。",
      synergyEn: "Lopunny and Mega Sableye lure shields and Ghosts so Confusion Shadow Gardevoir can carve through the endgame.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 428, nameJa: "ミミロップ", nameEn: "Lopunny" },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 10066, fallbackId: 302, nameJa: "メガヤミラミ", nameEn: "Mega Sableye", isMega: true },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 282, nameJa: "サーナイト", nameEn: "Shadow Gardevoir", isShadow: true, moveBadge: "ねんりき", moveBadgeEn: "Confusion" }
      ]
    },
    partners: [
      { id: 470, nameJa: "リーフィア", nameEn: "Leafeon", pref: [82, 84, 86, 78], reasonJa: "自然の空気を楽しみ、マイペースに心地よい時間を選ぶ穏やかな感性。", reasonEn: "Peaceful, grounded, and thrives in harmony with nature." },
      { id: 235, nameJa: "ドーブル", nameEn: "Smeargle", pref: [70, 92, 82, 92], reasonJa: "自分の感性をそのまま色や表現に乗せて描く、生粋のアーティスト。", reasonEn: "A true creator expressing authentic feelings through art." },
      { id: 471, nameJa: "グレイシア", nameEn: "Glaceon", pref: [90, 80, 74, 72], reasonJa: "凛とした美しさと自分らしい距離感を大切にする、洗練された相棒。", reasonEn: "Poised, aesthetic, and quietly true to its own style." },
      { id: 330, nameJa: "フライゴン", nameEn: "Flygon", pref: [76, 86, 78, 86], reasonJa: "風の歌を奏でながら気ままに旅する自由な魂のパートナー。", reasonEn: "Sings with the desert wind as a free-spirited traveler." },
      { id: 37, nameJa: "ロコン", nameEn: "Vulpix", pref: [66, 72, 88, 66], reasonJa: "繊細な美意識と控えめな可愛らしさでそっと心を惹きつける子。", reasonEn: "Quiet elegance and warm gentleness that win hearts softly." },
      { id: 666, nameJa: "ビビヨン", nameEn: "Vivillon", pref: [64, 94, 80, 88], reasonJa: "自分だけの色鮮やかな模様で日常を彩る自由な表現者。", reasonEn: "Celebrates unique colors and gentle artistic freedom." },
      { id: 195, nameJa: "ヌオー", nameEn: "Quagsire", pref: [84, 66, 90, 94], reasonJa: "何にも縛られず流れに身を任せて楽しむ、究極のマイペース派。", reasonEn: "Floats through the moment without stress or rigidity." },
      { id: 245, nameJa: "スイクン", nameEn: "Suicune", pref: [94, 88, 70, 80], reasonJa: "澄み切った空気のように静かで気高い、孤高の旅人。", reasonEn: "Wanders gracefully like a cool, crystal breeze." },
      { id: 143, nameJa: "カビゴン", nameEn: "Snorlax", pref: [88, 68, 66, 70], reasonJa: "今この瞬間の心地よさを全身で味わうおおらかな相棒。", reasonEn: "Savors simple comforts warmly in its own easy rhythm." },
      { id: 873, nameJa: "モスノウ", nameEn: "Frosmoth", pref: [62, 74, 72, 62], reasonJa: "静かな輝きと繊細なこだわりを大切にするバランス型クリエイター。", reasonEn: "Radiates soft, quiet artistry in serene balance." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#7）",
      tagEn: "Great League: Mega Edition (#7)",
      synergyJa: "シャドウカイリキーが初手から強気に圧をかけ、引先ヤルキモノでフェアリー・ゴーストを釣り出してから、シャドウデカヌチャンで切り返す速攻アタッカー構築。",
      synergyEn: "Shadow Machamp applies immediate pressure while Vigoroth baits Fairies/Ghosts for Shadow Tinkaton to crush.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 68, nameJa: "カイリキー", nameEn: "Shadow Machamp", isShadow: true },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 288, nameJa: "ヤルキモノ", nameEn: "Vigoroth" },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 959, nameJa: "デカヌチャン", nameEn: "Shadow Tinkaton", isShadow: true }
      ]
    },
    partners: [
      { id: 6, nameJa: "リザードン", nameEn: "Charizard", pref: [88, 86, 84, 82], reasonJa: "高い壁ほど燃えて挑みかかる、王道にして豪快なチャレンジャー。", reasonEn: "Boldly rises to tough rivals and high-stakes thrills." },
      { id: 815, nameJa: "エースバーン", nameEn: "Cinderace", pref: [92, 82, 76, 90], reasonJa: "テンポの良いフットワークと熱い勝負勘で場を一気に沸かせる相棒。", reasonEn: "Fast, fearless, and lights up every competitive arena." },
      { id: 135, nameJa: "サンダース", nameEn: "Jolteon", pref: [76, 90, 88, 92], reasonJa: "思い立ったら電光石火で飛び込む、スピード感あふれる相棒。", reasonEn: "Dives straight into action with electric speed and flair." },
      { id: 257, nameJa: "バシャーモ", nameEn: "Blaziken", pref: [82, 80, 92, 78], reasonJa: "勝負どころで爆発的な集中力を発揮する真っ直ぐなアタッカー。", reasonEn: "Brings fearless heat and decisive momentum to big moments." },
      { id: 392, nameJa: "ゴウカザル", nameEn: "Infernape", pref: [86, 74, 72, 86], reasonJa: "型にはまらない大胆な動きで相手を翻弄するエネルギッシュ派。", reasonEn: "Combines agile flair with unstoppable forward drive." },
      { id: 553, nameJa: "ワルビアル", nameEn: "Krookodile", pref: [78, 94, 90, 74], reasonJa: "現実的な嗅覚でチャンスを逃さず仕掛けるタフな勝負師。", reasonEn: "Spots opportunities immediately and strikes with bold confidence." },
      { id: 260, nameJa: "ラグラージ", nameEn: "Swampert", pref: [66, 88, 82, 68], reasonJa: "荒波の中でも冷静にバランスを取り、着実に前へ進む実力者。", reasonEn: "Stays grounded and adaptable even when conditions shift fast." },
      { id: 130, nameJa: "ギャラドス", nameEn: "Gyarados", pref: [94, 78, 94, 88], reasonJa: "桁違いの勢いと度胸でどんな逆境も吹き飛ばすダイナミック型。", reasonEn: "Surges forward with daring energy and raw momentum." },
      { id: 214, nameJa: "ヘラクロス", nameEn: "Heracross", pref: [64, 68, 70, 64], reasonJa: "裏表なく真っ直ぐぶつかり、楽しむときは全力で楽しむ好漢タイプ。", reasonEn: "Straightforward, cheerful, and loves an honest challenge." },
      { id: 727, nameJa: "ガオガエン", nameEn: "Incineroar", pref: [90, 70, 78, 72], reasonJa: "会場が沸くほど力を発揮する、度胸とサービス精神あふれる闘士。", reasonEn: "Feeds off crowd energy with bold, thrilling confidence." }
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
    gblTeam: {
      tag: "スーパーリーグ・メガ版（爆勝ちパ#14）",
      tagEn: "Great League: Mega Edition (#14)",
      synergyJa: "エレブー初手の電撃奇襲から入り、苦手な地面はチルタリスが、岩や炎はシャドウヌオーがフォロー。水・飛行・毒環境を爽快に吹き飛ばすエンタメ構築。",
      synergyEn: "Electabuzz kicks off with electric surprise while Altaria handles Ground and Shadow Quagsire covers Rock and Fire.",
      members: [
        { role: "lead", roleJa: "初手", roleEn: "Lead", id: 125, nameJa: "エレブー", nameEn: "Electabuzz" },
        { role: "swap", roleJa: "引先", roleEn: "Safe Swap", id: 195, nameJa: "ヌオー", nameEn: "Shadow Quagsire", isShadow: true },
        { role: "closer", roleJa: "ラスイチ", roleEn: "Closer", id: 334, nameJa: "チルタリス", nameEn: "Altaria" }
      ]
    },
    partners: [
      { id: 25, nameJa: "ピカチュウ", nameEn: "Pikachu", pref: [90, 82, 86, 84], reasonJa: "圧倒的な親しみやすさとエネルギーで、一瞬にしてみんなの心を掴む主役。", reasonEn: "Unstoppable charm and energy that wins every heart instantly." },
      { id: 39, nameJa: "プリン", nameEn: "Jigglypuff", pref: [84, 72, 92, 78], reasonJa: "歌って表現することが大好きで、スポットライトが似合う愛嬌たっぷりな相棒。", reasonEn: "Loves performing and steals the spotlight with adorable flair." },
      { id: 730, nameJa: "アシレーヌ", nameEn: "Primarina", pref: [76, 78, 94, 72], reasonJa: "華やかなステージで観客を魅了する、生粋のエンターテイナー。", reasonEn: "Captivates crowds effortlessly with dazzling stage presence." },
      { id: 272, nameJa: "ルンパッパ", nameEn: "Ludicolo", pref: [94, 88, 82, 92], reasonJa: "音楽が鳴れば即ダンス！楽しい空気を全身で作り出す陽気な相棒。", reasonEn: "Turns any ordinary spot into an instant festival of smiles." },
      { id: 849, nameJa: "ストリンダー", nameEn: "Toxtricity", pref: [88, 84, 68, 90], reasonJa: "自分らしい音とテンションで観客を熱くするカリスマ的パフォーマー。", reasonEn: "Electrifies the crowd with bold, unfiltered rockstar energy." },
      { id: 914, nameJa: "ウェーニバル", nameEn: "Quaquaval", pref: [92, 90, 74, 86], reasonJa: "情熱的なステップと華麗な動きで視線を独り占めするダンサー型。", reasonEn: "Steals every eye with vibrant, nonstop carnival rhythm." },
      { id: 701, nameJa: "ルチャブル", nameEn: "Hawlucha", pref: [82, 92, 70, 80], reasonJa: "決めポーズも魅せ方も完璧にこなす、サービス精神満点のスター。", reasonEn: "Loves stylish showmanship and unforgettable big moments." },
      { id: 939, nameJa: "ハラバリー", nameEn: "Bellibolt", pref: [78, 66, 80, 88], reasonJa: "弾むような愛嬌とマイペースな明るさでみんなを笑顔にする人気者。", reasonEn: "Bouncy, lovable star who keeps the whole vibe sparkling." },
      { id: 648, nameJa: "メロエッタ", nameEn: "Meloetta", pref: [66, 76, 88, 66], reasonJa: "歌とダンスで人の心にそっと寄り添い、温かな余韻を届ける歌姫。", reasonEn: "Touches hearts effortlessly through graceful song and motion." },
      { id: 911, nameJa: "ラウドボーン", nameEn: "Skeledirge", pref: [62, 64, 76, 62], reasonJa: "力強い歌声と安心感で周囲を包み込む、自然体のムードメーカー。", reasonEn: "Warms every crowd with soulful voice and steady charm." }
    ]
  }
};
