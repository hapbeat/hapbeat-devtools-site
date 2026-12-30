/**
 * /demos/showcase/ (デモ一覧) のデータ。一覧カードと詳細ページ (/demos/showcase/<id>/) は
 * すべてここから生成する。デモの追加・文言修正・サムネイル差し替えはこの
 * ファイルだけを編集すればよい。
 *
 * 掲載対象は hapbeat-demos 配下の Hapbeat 製デモ。内容の正本は各デモ repo の
 * README。仕様が変わったら README を見てここを追従させる。
 * 各デモの repo へのリンクは載せない (ソースは非公開のものが多い)。
 *
 * 素材 (public/showcase/<id>/ に置き、サイトルートからのパスで指定する):
 *   - thumbnail: '/showcase/<id>/thumb.webp' — 一覧カードの画像。16:9 (1280x720)。
 *   - planThumbnail: '/showcase/<id>/plan-thumb.webp' — プリセット作成・受け取りページのタイルの画像。
 *     16:9 (480x270)。XR Kaigi 2026 のブース資料 (チラシ) に使ったスクショから作る。無ければ thumbnail を使う。
 *   - video: '/showcase/<id>/pv.mp4' — 詳細ページ上部でループ再生する 15 秒前後の PV
 *     (H.264 + AAC。音を消した状態で自動再生し、操作バーで音を出せる)。thumbnail をポスターに使う。
 *   - flow[].shot: '/showcase/<id>/shot-N.webp' — 体験の流れの各ステップのスクショ (1 ステップ 1 枚、
 *     クリックで拡大)。alt に短い説明。
 *   - 素材が無いデモは、タイトル入りの単色プレースホルダを表示する。
 *   - public/demos/ は fetch-demos が毎回作り直すので、素材はそこに置かない。
 *   - 撮り直しの手順とスクリプトは workspace の
 *     dev-notes/devtools-site/showcase-capture/<id>/ にある。
 *   - この repo は public。ライセンス上公開できない第三者素材 (他社ゲームの
 *     画面・購入アセットの単体画像など) は public/showcase/ にコミットしない。
 */

export type ShowcaseCategory = 'space' | 'vr-hands' | 'training' | 'game';

export const SHOWCASE_CATEGORIES: { id: ShowcaseCategory; label: string }[] = [
  { id: 'space', label: '空間・インスタレーション' },
  { id: 'vr-hands', label: 'VR ハンドトラッキング' },
  { id: 'training', label: '研修・安全教育' },
  { id: 'game', label: 'ゲーム・エンタメ' },
];

export interface HubOption {
  id: string;
  label: string;
  default: string;
  values: { value: string; label: string }[];
  when?: Record<string, string[]>;
}

export interface ShowcaseDemo {
  /** URL slug (/demos/showcase/<id>/) */
  id: string;
  /**
   * Demo Hub / Demo Switch の demo_id (各デモの hapbeat-demo-session.json の demo_id、
   * hapbeat-contracts specs/demo-session.md)。Quest のデモだけが持つ。
   * 展示用リモコンのプリセットに入れられるのはこれがあるデモだけ。
   */
  hubDemoId?: string;
  /**
   * Hub で選べる設定 (各デモの hapbeat-demo-session.json の options の写し)。
   * リモコン用プランの作成ページで使う。descriptor を変えたらここも合わせる。
   * when: 他の設定がこの値のときだけ有効 (例: volley の tutorial は scene が block / receive のとき)。
   */
  hubOptions?: HubOption[];
  title: string;
  /** タイトルの横に小さく出す日本語名・内容の補足。英名をカタカナにしただけの読みは付けない */
  subtitle?: string;
  categories: ShowcaseCategory[];
  /** プレースホルダの絵文字 */
  icon: string;
  /** プレースホルダ・アクセントの色相 (oklch の hue, 0-360) */
  hue: number;
  /** カードに出す 1〜2 行の説明 */
  tagline: string;
  /** 詳細ページの導入文 */
  description: string;
  /**
   * 体験の流れ (順番に)。1 ステップにスクショ 1 枚 (shot、無くてもよい)。
   * 詳細ページでは番号・スクショ・文を 1 枚のカードにまとめて並べる。
   */
  flow: { text: string; shot?: string; alt?: string }[];
  /** 触覚体験 (どんな触覚を感じられるか。詳細ページ上段に出す) */
  haptics: string[];
  /** 体験に使うもの・人数など (ラベル → 値) */
  specs: { label: string; value: string }[];
  /** カード下部の短い要点 (2〜3 個) */
  meta: string[];
  thumbnail?: string;
  /** プリセット作成・受け取りページのタイルの画像 (無ければ thumbnail) */
  planThumbnail?: string;
  video?: string;
  /**
   * 第三者の作品に Hapbeat の触覚を足したデモの原作の表記。text はカードと詳細ページに、
   * note と links (原作の公式ページ等。新しいタブで開く) は詳細ページに出す。
   * 原作は再配布しないので、ダウンロード・ソースのリンクは入れない。
   */
  credit?: { text: string; note?: string; links: { label: string; href: string }[] };
  /** false にすると一覧・詳細ページとも生成しない (展示会ごとに一時的に外す等) */
  published?: boolean;
}

export const SHOWCASE_DEMOS: ShowcaseDemo[] = [
  {
    id: 'trex-encounter',
    hubDemoId: 'trex-encounter',
    title: 'T-Rex Encounter',
    categories: ['vr-hands', 'game'],
    icon: '🦖',
    hue: 145,
    tagline: '恐竜が目の前まで近づいて咆哮。素手で骨付き肉を差し出して食べさせ、下げた頭をなでる。',
    description:
      'ジャングルの空き地で、大きな T-Rex と出会う体験です。咆哮の地響き、頭をなでる感触を Hapbeat の振動で体に返します。コントローラは使わず、ハンドトラッキングの素手で操作します。',
    flow: [
      { text: 'T-Rex がジャングルの空き地に現れて近づいてくる', shot: '/showcase/trex-encounter/shot-1.webp', alt: 'ジャングルの空き地を近づくT-Rex' },
      { text: '目の前で大きく口を開けて咆哮する', shot: '/showcase/trex-encounter/shot-2.webp', alt: '目の前で大きく口を開けて咆哮' },
      { text: 'ハッチから肉のトレイがせり上がる。骨をつかんで差し出す', shot: '/showcase/trex-encounter/shot-3.webp', alt: 'ハッチから肉のトレイがせり上がる' },
      { text: 'T-Rex が近づき、差し出した肉にかぶりつく', shot: '/showcase/trex-encounter/shot-4.webp', alt: '手に持った肉にかぶりつく' },
      { text: '食べ終わって下げた頭を手でなでると、満足して去っていく', shot: '/showcase/trex-encounter/shot-5.webp', alt: 'なでた後の下げた頭と目が合う' },
    ],
    haptics: [
      '咆哮の振動を首まわりに。恐竜のいる方向に左右の強さを寄せる',
      '頭をなでると、触れている側の手首にこする感触。速くなでるほど強い',
    ],
    specs: [
      { label: '機材', value: 'Meta Quest 3 / 3S（ハンドトラッキング）＋ Hapbeat（首・両手首）' },
      { label: '人数', value: '1 人ずつ' },
      { label: '操作', value: '素手（コントローラなし）' },
    ],
    meta: ['VR', '素手で操作', '1 人'],
    thumbnail: '/showcase/trex-encounter/thumb.webp',
    planThumbnail: '/showcase/trex-encounter/plan-thumb.webp',
    video: '/showcase/trex-encounter/pv.mp4',
  },
  {
    id: 'ripple',
    title: 'Ripple',
    subtitle: '波紋',
    categories: ['space'],
    icon: '🌊',
    hue: 220,
    tagline: '画面の水面に広がる波紋が届いた瞬間、その人の Hapbeat が振動する。2〜4 人が同時に、ヘッドセットなしで。',
    description:
      '暗い水面に生まれた波紋が広がり、波面が人に届いた瞬間にその人の Hapbeat が振動します。カメラで一人ひとりの位置を捉えて画面に表示し、見えた波と感じる振動が同じタイミングで重なります。一人ずつ順に届く場面と、全員に同時に届く場面を、音楽つき約 90 秒のパフォーマンスとして見せます。映像と複数台の Hapbeat を Python SDK から同期させており、映像演出に触覚を組み込む例にもなります。',
    flow: [
      { text: '雫が落ちて波紋が広がり、届いた人から順に振動する', shot: '/showcase/ripple/shot-1.webp', alt: '雫の波面が人を通り抜ける瞬間' },
      { text: '同心円の輪が次々に届き、輪が通るたびに振動する', shot: '/showcase/ripple/shot-2.webp', alt: '同心円の輪が3人に届く' },
      { text: '大きなうねりがゆっくり体を通り抜ける', shot: '/showcase/ripple/shot-3.webp', alt: '深海背景で大きな揺らぎが通過' },
      { text: '平面波が画面を横切り、端の人から順に届く', shot: '/showcase/ripple/shot-4.webp', alt: '平面波が画面を横切り頭に触れる' },
      { text: 'フィナーレで全員に同時に届く', shot: '/showcase/ripple/shot-5.webp', alt: 'ビッグバンで全員に同時に届く' },
    ],
    haptics: [
      '波が丸の縁を横切る瞬間に振動。かすかな波はかすかに、大きなうねりは長く',
      '波が来た方向に合わせて、振動が体の左から右へ（右から左へ）移っていく',
      '近くにいる人ほど少し強く感じる',
    ],
    specs: [
      { label: '機材', value: 'PC ＋ カメラ ＋ 画面（モニタ等）＋ Hapbeat（人数分）' },
      { label: '人数', value: '2〜4 人で同時に（会議室程度の広さ）' },
      { label: 'ヘッドセット', value: '不要' },
    ],
    meta: ['ヘッドセットなし', '2〜4 人同時', '約 90 秒'],
    thumbnail: '/showcase/ripple/thumb.webp',
    video: '/showcase/ripple/pv.mp4',
  },
  {
    id: 'energy-duel',
    hubDemoId: 'energy-duel',
    hubOptions: [
      { id: 'tutorial', label: 'チュートリアル', default: 'on', values: [{ value: 'on', label: 'あり' }, { value: 'off', label: 'なし' }] },
      { id: 'round_seconds', label: '試合の長さ', default: '30', values: [{ value: '30', label: '30秒' }, { value: '60', label: '60秒' }] },
      { id: 'difficulty', label: '相手の強さ', default: 'normal', values: [{ value: 'normal', label: 'ふつう' }, { value: 'strong', label: '強い' }] },
      { id: 'mode', label: 'モード', default: 'match', values: [{ value: 'match', label: '試合' }, { value: 'free', label: 'フリープレイ' }] },
      { id: 'aim_assist', label: '照準補正', default: 'on', values: [{ value: 'on', label: 'あり' }, { value: 'off', label: 'なし' }] },
    ],
    title: 'Energy Duel',
    categories: ['vr-hands', 'game'],
    icon: '⚡',
    hue: 290,
    tagline: '手を握って溜め、突き出して開けばエネルギー弾。腕を横に構えて手を握ればシールド。動き回る AI と撃ち合う 1 人用対戦。',
    description:
      'ハンドトラッキングで遊ぶ 1 対 1 の撃ち合いです。何も持たない手からエネルギー弾を放ち、相手の弾は腕のシールドで受けるか、体をかわして避けます。溜め・発射・ガード・ガード割れ・被弾を、それぞれ違う触覚で返すのが主役です。',
    flow: [
      { text: '撃つ: 手を握ってから突き出して開くと、エネルギー弾が飛ぶ', shot: '/showcase/energy-duel/shot-2.webp', alt: 'パーに開いてLv3弾を発射' },
      { text: '溜める: 長く握るほど弾が大きく強くなる（3 段階）', shot: '/showcase/energy-duel/shot-1.webp', alt: '拳にLv2のエネルギー球とリング' },
      { text: 'ガード: 腕を横に構えてから手を握るとシールド。3 発受けると割れるので、反対の腕に持ち替える', shot: '/showcase/energy-duel/shot-3.webp', alt: '前腕の八角形シールドが割れる瞬間' },
      { text: '打ち消し: 飛んでくる相手の弾に撃ち当てて消す', shot: '/showcase/energy-duel/shot-4.webp', alt: '自分の弾と、飛んでくる相手の弾' },
      { text: '試合: 30 秒間、動き回る AI の相手と撃ち合う', shot: '/showcase/energy-duel/shot-5.webp', alt: '最大まで溜めた自分の弾と、奥で弾を溜める相手' },
    ],
    haptics: [
      '溜めの段階が上がるたびに合図、最大まで溜まると完了の触覚',
      '発射・ガードで受けた手応え・シールドが割れる衝撃・被弾をそれぞれ別の触覚で',
      '弾同士がぶつかって消えると、首にかすかな余韻',
    ],
    specs: [
      { label: '機材', value: 'Meta Quest 3 / 3S（ハンドトラッキング）＋ Hapbeat' },
      { label: '人数', value: '1 人ずつ' },
      { label: '操作', value: '素手（コントローラでも可）' },
    ],
    meta: ['VR', '素手で操作', '1 人'],
    thumbnail: '/showcase/energy-duel/thumb.webp',
    planThumbnail: '/showcase/energy-duel/plan-thumb.webp',
    video: '/showcase/energy-duel/pv.mp4',
  },
  {
    id: 'boxing',
    hubDemoId: 'boxing',
    hubOptions: [
      { id: 'tutorial', label: 'チュートリアル', default: 'on', values: [{ value: 'on', label: 'あり' }, { value: 'off', label: 'なし' }] },
      { id: 'round', label: 'ラウンド', default: '55', values: [{ value: '30', label: '30秒' }, { value: '55', label: '55秒' }] },
    ],
    title: 'Boxing',
    categories: ['vr-hands', 'game'],
    icon: '🥊',
    hue: 25,
    tagline: '55 秒の VR スパーリング。左右のグローブで打ち込み、ガードし、頭を動かして相手のパンチをかわす。',
    description:
      'リングで相手と向き合う 55 秒のスパーリングです。手の動きがそのままグローブになり、打ち込んだ手応えも、腕で受けたパンチも Hapbeat で返します。HP が 0 になるとノックアウトで終了します。',
    flow: [
      { text: 'リングで相手と向き合い、3 カウントでラウンド開始', shot: '/showcase/boxing/shot-5.webp', alt: '開始カウントダウンで相手と対峙' },
      { text: '左右のグローブで打ち込む', shot: '/showcase/boxing/shot-1.webp', alt: '左フックが相手の頭にヒット' },
      { text: '相手のパンチが迫る。頭を動かしてかわす', shot: '/showcase/boxing/shot-2.webp', alt: '相手のフックが顔面へ迫る' },
      { text: 'グローブや腕でパンチを受け止める', shot: '/showcase/boxing/shot-3.webp', alt: '相手のフックを左グローブでブロック' },
      { text: '相手の HP を 0 にしてノックアウト（または 55 秒で終了）', shot: '/showcase/boxing/shot-4.webp', alt: 'KNOCKOUT - YOU WIN と表示された勝利の画面' },
    ],
    haptics: [
      'パンチが当たった手応えを、打った側の手首に',
      'グローブや腕でガードした衝撃と、ガードしきれなかった被弾',
    ],
    specs: [
      { label: '機材', value: 'Meta Quest 3 / 3S（ハンドトラッキング）＋ Hapbeat' },
      { label: '人数', value: '1 人ずつ' },
      { label: '注意', value: '周囲に人や物がない場所で、弱いパンチから始める' },
    ],
    meta: ['VR', '55 秒', '1 人'],
    thumbnail: '/showcase/boxing/thumb.webp',
    planThumbnail: '/showcase/boxing/plan-thumb.webp',
    video: '/showcase/boxing/pv.mp4',
  },
  {
    id: 'volley',
    hubDemoId: 'volley',
    hubOptions: [
      {
        id: 'scene',
        label: 'モード',
        default: 'block',
        values: [{ value: 'block', label: 'スパイク＋ブロック' }, { value: 'match', label: '6人制の試合' }, { value: 'receive', label: 'レシーブ' }],
      },
      { id: 'tutorial', label: 'チュートリアル', default: 'on', values: [{ value: 'on', label: 'あり' }, { value: 'off', label: 'なし' }], when: { scene: ['block', 'receive'] } },
      {
        id: 'points',
        label: '点数',
        default: '4',
        values: [{ value: '3', label: '3点先取' }, { value: '4', label: '4点先取' }, { value: '5', label: '5点先取' }, { value: '7', label: '7点先取' }],
        when: { scene: ['block', 'receive', 'match'] },
      },
    ],
    title: 'Volley',
    subtitle: 'バレーボール',
    categories: ['vr-hands', 'game'],
    icon: '🏐',
    hue: 60,
    tagline: '飛んでくるボールを素手でレシーブ・スパイク・ブロック。手や腕、体に当たる衝撃を触覚で返す。',
    description:
      'アリーナでバレーボールを体験する 1 人プレイのデモです。ボールを受ける手の向きと振りの速さでボールの行き先が決まり、当たった場所に応じた衝撃を Hapbeat で返します。',
    flow: [
      { text: 'モードを選ぶ（スパイク＋ブロック / レシーブ / 6 人制の試合）。試合はサーブから始まる', shot: '/showcase/volley/shot-1.webp', alt: '味方と相手が並ぶ試合コートの全景' },
      { text: '相手のサーブやスパイクを、手のひらや腕でレシーブする', shot: '/showcase/volley/shot-3.webp', alt: '相手スパイクを正面でレシーブ' },
      { text: '味方のセッターがトスを上げる', shot: '/showcase/volley/shot-5.webp', alt: 'ネット際で味方セッターがトス' },
      { text: 'トスに合わせて、ボールを打ち下ろすスパイク', shot: '/showcase/volley/shot-2.webp', alt: '頭上のボールを右手で打ち下ろすスパイク' },
      { text: 'ネット際で両手を上げて、相手のスパイクをブロック', shot: '/showcase/volley/shot-4.webp', alt: 'ネット越しに両手でブロック' },
    ],
    haptics: ['左右どちらの手・腕で受けたかに合わせた打球の衝撃', '体にボールが当たったときの衝撃'],
    specs: [
      { label: '機材', value: 'Meta Quest 3 / 3S（ハンドトラッキング）＋ Hapbeat' },
      { label: '人数', value: '1 人ずつ' },
      { label: '操作', value: '素手（コントローラでも可）' },
    ],
    meta: ['VR', '素手で操作', '1 人'],
    thumbnail: '/showcase/volley/thumb.webp',
    planThumbnail: '/showcase/volley/plan-thumb.webp',
    video: '/showcase/volley/pv.mp4',
  },
  {
    id: 'hand-demo',
    hubDemoId: 'handdemo',
    title: 'Hand Demo',
    subtitle: 'つかむ・押す',
    categories: ['vr-hands'],
    icon: '✋',
    hue: 190,
    tagline: '机の上の物をつかむ・押す・はめ込む・スライドさせる。手で触れるたびに手首へ触覚が返る、最初の体験向け。',
    description:
      '机に並んだ箱・ボタン・スライダー・パネルを素手で操作します。つかむ、離す、スロットにはめる、ボタンを押し込む、といった一つひとつの操作に、触れた側の手首へ触覚が返ります。音声と手の見本で一つずつ案内するので、VR や触覚が初めての方の最初の体験に向きます。',
    flow: [
      { text: '目の前のテーブルに、触れて試せる物が並ぶ', shot: '/showcase/hand-demo/shot-1.webp', alt: '目線から見た体験テーブル全景' },
      { text: '青いお手本の手と音声が、次の操作を一つずつ案内する', shot: '/showcase/hand-demo/shot-5.webp', alt: '青いお手本の手がボタン押しを実演' },
      { text: '箱をつかんで持ち上げる', shot: '/showcase/hand-demo/shot-2.webp', alt: '自分の手で箱をつかんで持ち上げる' },
      { text: '赤いボタンを指で押し込む', shot: '/showcase/hand-demo/shot-3.webp', alt: '赤いポークボタンを指で押す' },
      { text: 'ブロックをスロットへはめ込む。最後は自由に触って遊ぶ', shot: '/showcase/hand-demo/shot-4.webp', alt: 'ブロックをスナップソケットへ差し込む' },
    ],
    haptics: ['つかむ・離す・はめ込む・押し込むなど、操作ごとに違う触覚', '左右の手首それぞれに、触れた側の手だけ返す'],
    specs: [
      { label: '機材', value: 'Meta Quest 3 / 3S（ハンドトラッキング）＋ Hapbeat（両手首）' },
      { label: '人数', value: '1 人ずつ' },
      { label: '操作', value: '素手' },
    ],
    meta: ['VR', '初めての方向け', '1 人'],
    thumbnail: '/showcase/hand-demo/thumb.webp',
    planThumbnail: '/showcase/hand-demo/plan-thumb.webp',
    video: '/showcase/hand-demo/pv.mp4',
  },
  {
    id: 'fps',
    hubDemoId: 'fps',
    hubOptions: [{ id: 'tutorial', label: 'チュートリアル', default: 'on', values: [{ value: 'on', label: 'あり' }, { value: 'off', label: 'なし' }] }],
    title: 'FPS',
    subtitle: 'VR シューター',
    categories: ['vr-hands', 'game'],
    icon: '🎯',
    hue: 0,
    tagline: 'アリーナで敵を倒し、ボスのタレットを破壊する VR シューター。発射・チャージ・被弾を手首と首で感じる。',
    description:
      '武器を持ってアリーナを進み、ゴールのボス（タレット）を破壊する一人称シューティングです。武器ごとに違う発射の反動、チャージの高まり、被弾を、手首と首の Hapbeat で返します。プレイヤーは倒れないので、最後まで遊べます。',
    flow: [
      { text: '溶岩に囲まれたアリーナからスタート。移動・武器の取り方・撃ち方を最初に案内', shot: '/showcase/fps/shot-5.webp', alt: '溶岩に囲まれたアリーナ全景' },
      { text: '素手で腰のラックから武器を取る', shot: '/showcase/fps/shot-2.webp', alt: '素手で腰のラックから銃を取る' },
      { text: 'ブラスターで敵のロボットを撃つ', shot: '/showcase/fps/shot-3.webp', alt: 'ブラスターがロボットに命中' },
      { text: 'ランチャーをチャージして撃ち、ディスクを炸裂させる', shot: '/showcase/fps/shot-4.webp', alt: 'ランチャーのディスクが炸裂' },
      { text: 'ボスの砲台を破壊してクリア', shot: '/showcase/fps/shot-1.webp', alt: 'チャージディスクをボス砲台へ発射' },
    ],
    haptics: [
      'ブラスター・ランチャー・ショットガンで違う発射の反動（手首と首）',
      'ランチャーのチャージと発射・着弾',
      '被弾・高所からの着地',
    ],
    specs: [
      { label: '機材', value: 'Meta Quest 3 / 3S ＋ Hapbeat（手首・首）' },
      { label: '人数', value: '1 人ずつ' },
      { label: '操作', value: '素手（コントローラでも可）' },
    ],
    meta: ['VR', '素手で操作', '1 人'],
    thumbnail: '/showcase/fps/thumb.webp',
    planThumbnail: '/showcase/fps/plan-thumb.webp',
    video: '/showcase/fps/pv.mp4',
  },
  {
    id: 'safety-mill',
    hubDemoId: 'safety-mill',
    title: 'Safety Mill VR',
    subtitle: 'フライス盤の安全教育',
    categories: ['training', 'vr-hands'],
    icon: '⚙️',
    hue: 85,
    tagline: '回転中の刃物の近くで切り粉を払うと「巻き込まれ」を衝撃で体感。その後、正しい手順で作業をやり直す安全教育。',
    description:
      '小型フライス盤でアルミブロックを削る作業を VR で行います。切り粉が次のけがき線を隠したとき、回転中の刃物のそばでブラシを使うと巻き込まれ、手首と首への衝撃で危険を体で覚えます。そのあと、主軸を止める・止まるのを待つ・切り粉を払う・再始動する、という安全な手順で作業を仕上げます。',
    flow: [
      { text: '工房の小型フライス盤の前に立つ', shot: '/showcase/safety-mill/shot-1.webp', alt: '工房のフライス盤の前に立つ' },
      { text: '緑のボタンを指で押して、主軸を回す', shot: '/showcase/safety-mill/shot-2.webp', alt: '緑のボタンを指先で押して主軸を始動' },
      { text: 'ハンドルを回してテーブルを送り、ブロックを削る。切り粉が飛び、たまっていく', shot: '/showcase/safety-mill/shot-3.webp', alt: 'ハンドルを回して削ると切粉が飛ぶ' },
      { text: 'たまった切り粉を払おうと、回転中の刃物の近くにブラシを入れる', shot: '/showcase/safety-mill/shot-4.webp', alt: 'ブラシを握り回転中の工具に近づける' },
      { text: 'ブラシが刃物に巻き込まれる。このあと、主軸を止めてから払う正しい手順でやり直す', shot: '/showcase/safety-mill/shot-5.webp', alt: 'ブラシが回転中の工具に巻き込まれる' },
    ],
    haptics: [
      'ハンドルのクリック感、刃が当たる瞬間、送りの速さと負荷に応じた切削の振動',
      '巻き込まれの衝撃を、操作していた手首と首に',
      'ボタン操作・つかむ・ブラシが触れる感触',
    ],
    specs: [
      { label: '機材', value: 'Meta Quest 3 / 3S（ハンドトラッキング）＋ Hapbeat（手首・首）' },
      { label: '人数', value: '1 人ずつ' },
      { label: '操作', value: '素手（音声で手順を案内）' },
    ],
    meta: ['VR 研修', '素手で操作', '1 人'],
    thumbnail: '/showcase/safety-mill/thumb.webp',
    planThumbnail: '/showcase/safety-mill/plan-thumb.webp',
    video: '/showcase/safety-mill/pv.mp4',
  },
  {
    id: 'morph-mixed',
    hubDemoId: 'morph',
    hubOptions: [
      { id: 'experience', label: '体験の内容', default: 'tutorial', values: [{ value: 'tutorial', label: 'チュートリアル' }, { value: 'free', label: '自由に遊ぶ' }] },
      {
        id: 'song',
        label: '曲',
        default: 'menu',
        values: [{ value: 'menu', label: 'メニューで選ぶ' }, { value: 'dispak', label: 'DISPAK' }, { value: 'kodomo', label: 'KODOMO' }],
        when: { experience: ['free'] },
      },
      {
        id: 'duration',
        label: '体験の長さ',
        default: '5',
        values: [{ value: '3', label: '3分' }, { value: '5', label: '5分' }, { value: '10', label: '10分' }, { value: 'none', label: '区切らない' }],
        when: { experience: ['free'] },
      },
    ],
    title: '(m)ORPH Mixed',
    categories: ['vr-hands', 'game'],
    icon: '🔮',
    hue: 265,
    tagline: 'インタラクティブな触覚音楽体験',
    description:
      '曲のパートが 1 つずつ光る球（Orph）になって部屋に浮かぶ MR の音楽アプリです。Orph をつまんで動かすと、音と一緒に Hapbeat の振動が変わります。展示では短いチュートリアルの後、自由に触れます。',
    flow: [
      { text: '曲のパートが 1 つずつ光る球（Orph）になって、部屋に浮かぶ', shot: '/showcase/morph-mixed/shot-1.webp', alt: '部屋に浮かぶいくつもの Orph と、1 つをつまむ手' },
      { text: 'Orph をつまんで動かすと、音と一緒に振動が変わる', shot: '/showcase/morph-mixed/shot-2.webp', alt: 'Orph を手でつまんで動かす' },
      { text: '両手で Orph を広げると、振動が強くなる', shot: '/showcase/morph-mixed/shot-3.webp', alt: '両手で Orph を広げる' },
    ],
    haptics: [
      'Orph が近いほど強く、左右に動かすと振動も左右へ',
      '両手で広げると強く、手首をひねると音がこもって振動が低くなる',
    ],
    specs: [
      { label: '機材', value: 'Meta Quest 3 / 3S（ハンドトラッキング）＋ Hapbeat' },
      { label: '人数', value: '1 人ずつ' },
      { label: '操作', value: '素手' },
    ],
    meta: ['MR', '素手で操作', '1 人'],
    thumbnail: '/showcase/morph-mixed/thumb.webp',
    planThumbnail: '/showcase/morph-mixed/plan-thumb.webp',
    credit: {
      text: '(m)ORPH Mixed © Speed of Dark Studios (Kasson Crooker)',
      note: '原作に Hapbeat の触覚とデモ用のチュートリアルを足したものです。原作のアプリは Meta ストアで公開されています。',
      links: [
        { label: '公式サイト', href: 'https://www.speedofdarkmusic.com/morph' },
        { label: 'Meta ストア', href: 'https://www.meta.com/experiences/morph-mixed/25267120662968770/' },
      ],
    },
  },
];

export const PUBLISHED_SHOWCASE_DEMOS = SHOWCASE_DEMOS.filter((d) => d.published !== false);

export function categoryLabel(id: ShowcaseCategory): string {
  return SHOWCASE_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

/** リモコン用プラン作成ページ・受け取りページ (クライアント側の JS) に渡す、Hub に入れられるデモの一覧。 */
export interface RemoteCatalogEntry {
  demoId: string;
  showcaseId: string;
  title: string;
  subtitle?: string;
  icon: string;
  hue: number;
  thumbnail?: string;
  options: HubOption[];
}

export function remoteCatalog(): RemoteCatalogEntry[] {
  return PUBLISHED_SHOWCASE_DEMOS.filter((d) => d.hubDemoId).map((d) => ({
    demoId: d.hubDemoId!,
    showcaseId: d.id,
    title: d.title,
    subtitle: d.subtitle,
    icon: d.icon,
    hue: d.hue,
    thumbnail: d.planThumbnail ?? d.thumbnail,
    options: d.hubOptions ?? [],
  }));
}

/** <script type="application/json"> に埋め込める JSON (</script> で閉じられないよう < をエスケープ)。 */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
