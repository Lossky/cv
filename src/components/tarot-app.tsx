"use client";

import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "tarot-reader-profiles-v2";

type Orientation = "正位" | "逆位";
type Arcana = "大阿尔卡那" | "小阿尔卡那";
type Suit = "权杖" | "圣杯" | "宝剑" | "星币" | "大阿尔卡那";

type TarotCard = {
  name: string;
  arcana: Arcana;
  suit: Suit;
  upright: string;
  reversed: string;
  element: string;
  keywords: string[];
};

type SpreadType =
  | "single"
  | "three"
  | "love"
  | "career"
  | "seasonal"
  | "celtic";

type DrawnCard = TarotCard & {
  orientation: Orientation;
  meaning: string;
  position: string;
};

type ReadingRecord = {
  id: string;
  createdAt: string;
  spread: SpreadType;
  question: string;
  cards: DrawnCard[];
  summary: string;
};

type PersonProfile = {
  name: string;
  notes: string;
  readings: ReadingRecord[];
};

type SpreadConfig = {
  label: string;
  count: number;
  description: string;
  focus: string;
  positions: string[];
};

type SeasonalGate = {
  key: "spring" | "summer" | "autumn" | "winter";
  label: string;
  targetQuarter: string;
  nextNode: string;
  dateRange: string;
  prompt: string;
};

const tarotDeckData: [string, Arcana, Suit, string, string, string, string[]][] = [
  ["愚者", "大阿尔卡那", "大阿尔卡那", "新的开始、自由与冒险", "冲动、逃避责任与方向迷失", "风", ["启程", "勇气", "可能性"]],
  ["魔术师", "大阿尔卡那", "大阿尔卡那", "行动力、资源整合、愿望实现", "操控、分心、潜能受阻", "风", ["创造", "掌控", "表达"]],
  ["女祭司", "大阿尔卡那", "大阿尔卡那", "直觉、洞察、内在智慧", "封闭、迟疑、忽略直觉", "水", ["直觉", "沉静", "秘密"]],
  ["皇后", "大阿尔卡那", "大阿尔卡那", "丰盛、滋养、关系成长", "依赖、放纵、边界模糊", "土", ["滋养", "丰收", "魅力"]],
  ["皇帝", "大阿尔卡那", "大阿尔卡那", "秩序、责任、稳定", "控制欲强、僵化、压抑", "火", ["规则", "权威", "执行"]],
  ["教皇", "大阿尔卡那", "大阿尔卡那", "传统、学习、精神指引", "教条、保守、抗拒改变", "土", ["传承", "信念", "学习"]],
  ["恋人", "大阿尔卡那", "大阿尔卡那", "吸引、选择、一致的价值观", "摇摆、关系失衡、决定困难", "风", ["选择", "共鸣", "亲密"]],
  ["战车", "大阿尔卡那", "大阿尔卡那", "推进、胜利、自律", "失控、焦虑、用力过猛", "水", ["前进", "意志", "征服"]],
  ["力量", "大阿尔卡那", "大阿尔卡那", "温柔力量、耐心、勇气", "自我怀疑、情绪失衡、压抑", "火", ["勇气", "驯服", "耐心"]],
  ["隐者", "大阿尔卡那", "大阿尔卡那", "独处、思考、寻找答案", "孤立、迟滞、闭门造车", "土", ["反思", "寻找", "沉淀"]],
  ["命运之轮", "大阿尔卡那", "大阿尔卡那", "转机、循环、顺势而为", "反复、抗拒变化、失去节奏", "火", ["周期", "命运", "变化"]],
  ["正义", "大阿尔卡那", "大阿尔卡那", "公平、判断、因果清晰", "偏见、失衡、责任回避", "风", ["平衡", "真相", "结果"]],
  ["倒吊人", "大阿尔卡那", "大阿尔卡那", "换位思考、暂停、觉察", "拖延、受困、无谓牺牲", "水", ["暂停", "视角", "接纳"]],
  ["死神", "大阿尔卡那", "大阿尔卡那", "结束旧局、蜕变、新阶段", "抗拒结束、停滞、无法放下", "水", ["结束", "更新", "蜕变"]],
  ["节制", "大阿尔卡那", "大阿尔卡那", "调和、复原、长期整合", "极端、失衡、节奏紊乱", "火", ["调和", "疗愈", "合作"]],
  ["恶魔", "大阿尔卡那", "大阿尔卡那", "欲望、执念、现实诱惑", "摆脱束缚、识别依赖、重建界线", "土", ["束缚", "欲望", "觉察"]],
  ["高塔", "大阿尔卡那", "大阿尔卡那", "打破假象、剧变、真相显现", "余震未平、害怕崩塌、抗拒清理", "火", ["震荡", "解构", "觉醒"]],
  ["星星", "大阿尔卡那", "大阿尔卡那", "希望、修复、未来感", "失望、信心不足、理想偏离", "风", ["希望", "疗愈", "愿景"]],
  ["月亮", "大阿尔卡那", "大阿尔卡那", "潜意识、情绪、朦胧线索", "幻觉、焦虑、误读信号", "水", ["梦境", "情绪", "未知"]],
  ["太阳", "大阿尔卡那", "大阿尔卡那", "清晰、成功、喜悦", "过度曝光、自负、短暂低潮", "火", ["光明", "成就", "热情"]],
  ["审判", "大阿尔卡那", "大阿尔卡那", "召唤、复盘、重新出发", "犹豫、自责、拒绝回应内心", "火", ["觉醒", "复苏", "决定"]],
  ["世界", "大阿尔卡那", "大阿尔卡那", "完成、圆满、走向更大舞台", "未完成感、循环未结、收尾不足", "土", ["完成", "整合", "升级"]],
  ["权杖王牌", "小阿尔卡那", "权杖", "行动点燃、热情启动", "三分钟热度、执行不稳", "火", ["启动", "热情", "创造"]],
  ["权杖三", "小阿尔卡那", "权杖", "扩展布局、看见远景", "计划拖延、视野受限", "火", ["布局", "成长", "远景"]],
  ["权杖六", "小阿尔卡那", "权杖", "被看见、阶段成功", "外界评价焦虑、骄傲失衡", "火", ["胜利", "认可", "曝光"]],
  ["权杖十", "小阿尔卡那", "权杖", "责任沉重、任务过满", "无法放手、过劳、独自硬撑", "火", ["压力", "责任", "边界"]],
  ["权杖骑士", "小阿尔卡那", "权杖", "快速推进、冒险、行动加速", "鲁莽、忽冷忽热、后劲不足", "火", ["冲刺", "热度", "变化"]],
  ["圣杯王牌", "小阿尔卡那", "圣杯", "情感开启、灵感流动", "情绪压抑、关系迟滞", "水", ["情感", "开启", "感受"]],
  ["圣杯二", "小阿尔卡那", "圣杯", "双向奔赴、合作默契", "误会、关系失衡、承诺迟疑", "水", ["连接", "契合", "交流"]],
  ["圣杯六", "小阿尔卡那", "圣杯", "温柔回忆、善意支持、情绪安放", "沉溺过去、逃避当下", "水", ["回忆", "关怀", "安慰"]],
  ["圣杯十", "小阿尔卡那", "圣杯", "家庭圆满、满足、归属", "表面和谐、理想化、情感落差", "水", ["家庭", "幸福", "归属"]],
  ["圣杯皇后", "小阿尔卡那", "圣杯", "共情、疗愈、细腻洞察", "过度敏感、情绪卷入", "水", ["共情", "疗愈", "感知"]],
  ["宝剑王牌", "小阿尔卡那", "宝剑", "思路清晰、决断、真相", "沟通尖锐、判断失准", "风", ["真相", "决策", "切割"]],
  ["宝剑三", "小阿尔卡那", "宝剑", "直面伤痛、情绪释放", "旧伤反复、难以释怀", "风", ["伤口", "理解", "释放"]],
  ["宝剑六", "小阿尔卡那", "宝剑", "过渡期、离开旧局、缓慢好转", "迟迟走不出、背负过多", "风", ["过渡", "离开", "修复"]],
  ["宝剑骑士", "小阿尔卡那", "宝剑", "目标明确、推进迅速、表达果断", "好胜冲动、沟通过猛", "风", ["推进", "判断", "速度"]],
  ["宝剑王后", "小阿尔卡那", "宝剑", "逻辑清醒、边界明确、判断成熟", "挑剔、冷感、防御过强", "风", ["清晰", "边界", "理智"]],
  ["星币王牌", "小阿尔卡那", "星币", "资源机会、落地收获", "机会错过、执行偏慢", "土", ["财富", "机会", "落实"]],
  ["星币四", "小阿尔卡那", "星币", "守成、谨慎、稳定边界", "过度防守、害怕失去", "土", ["稳定", "保守", "界线"]],
  ["星币六", "小阿尔卡那", "星币", "互惠、支持、资源流动", "失衡付出、回报不对等", "土", ["交换", "帮助", "资源"]],
  ["星币十", "小阿尔卡那", "星币", "长期成果、家业、稳固基础", "价值分配问题、传承压力", "土", ["积累", "稳定", "长期"]],
  ["星币骑士", "小阿尔卡那", "星币", "稳步推进、耐心耕耘、兑现承诺", "进度迟缓、过度保守、缺少弹性", "土", ["耐心", "耕耘", "执行"]],
];

const tarotDeck: TarotCard[] = tarotDeckData.map(([name, arcana, suit, upright, reversed, element, keywords]) => ({
  name,
  arcana,
  suit,
  upright,
  reversed,
  element,
  keywords,
}));

const spreadConfigs: Record<SpreadType, SpreadConfig> = {
  single: {
    label: "单张指引",
    count: 1,
    description: "适合每日抽牌、快速判断当天能量。",
    focus: "当下最值得注意的一件事",
    positions: ["核心指引"],
  },
  three: {
    label: "三张时间轴",
    count: 3,
    description: "从过去、现在、未来看清一个问题的推进节奏。",
    focus: "梳理事情如何发展，以及下一步怎么走",
    positions: ["过去", "现在", "未来"],
  },
  love: {
    label: "感情关系",
    count: 3,
    description: "看自己、对方与关系走向。",
    focus: "爱情、暧昧、复合、关系磨合",
    positions: ["你的状态", "对方状态", "关系趋势"],
  },
  career: {
    label: "事业发展",
    count: 3,
    description: "帮助判断工作推进、转职与合作机会。",
    focus: "事业机会、阻碍和行动建议",
    positions: ["优势资源", "当前挑战", "行动建议"],
  },
  seasonal: {
    label: "四季牌阵",
    count: 5,
    description: "真正的四季牌阵看的是“下一个季度”五个核心层面，而不是春夏秋冬各抽一张。",
    focus: "在节气节点观察接下来一个季度的整体走势",
    positions: ["权杖 · 行动力", "圣杯 · 情绪/关系", "宝剑 · 思维/沟通", "星币 · 现实/资源", "大牌 · 季度主轴"],
  },
  celtic: {
    label: "凯尔特十字·精简版",
    count: 5,
    description: "在主流塔罗中很常见，这里保留最核心的五个位置。",
    focus: "复杂问题的全景观察",
    positions: ["现状", "阻碍", "潜意识", "显意识", "近期走向"],
  },
};

const seasonalGates: SeasonalGate[] = [
  {
    key: "spring",
    label: "春分",
    targetQuarter: "春分 → 夏至",
    nextNode: "夏至",
    dateRange: "约 3 月 20-21 日前后",
    prompt: "适合问接下来一个季度的行动、关系、思维、现实基础与整体主题。",
  },
  {
    key: "summer",
    label: "夏至",
    targetQuarter: "夏至 → 秋分",
    nextNode: "秋分",
    dateRange: "约 6 月 20-22 日前后",
    prompt: "适合看外部扩张期的执行力、情感波动、决策质量、资源管理和阶段主运。",
  },
  {
    key: "autumn",
    label: "秋分",
    targetQuarter: "秋分 → 冬至",
    nextNode: "冬至",
    dateRange: "约 9 月 22-24 日前后",
    prompt: "适合看收获、关系整理、资源兑现和进入冬季前的总课题。",
  },
  {
    key: "winter",
    label: "冬至",
    targetQuarter: "冬至 → 春分",
    nextNode: "春分",
    dateRange: "约 12 月 21-23 日前后",
    prompt: "适合看复盘、蛰伏、内在疗愈，以及新周期开始前的主线能量。",
  },
];

function getSeasonalGateByDate(date: Date) {
  const month = date.getUTCMonth() + 1;
  if (month >= 3 && month < 6) return seasonalGates[0];
  if (month >= 6 && month < 9) return seasonalGates[1];
  if (month >= 9 && month < 12) return seasonalGates[2];
  return seasonalGates[3];
}

function drawRandomCard(cards: TarotCard[]) {
  const card = cards[Math.floor(Math.random() * cards.length)];
  const orientation: Orientation = Math.random() > 0.28 ? "正位" : "逆位";

  return {
    ...card,
    orientation,
    meaning: orientation === "正位" ? card.upright : card.reversed,
  };
}

function drawStandardSpread(spread: SpreadType) {
  const config = spreadConfigs[spread];
  return [...tarotDeck]
    .sort(() => Math.random() - 0.5)
    .slice(0, config.count)
    .map((card, index): DrawnCard => ({
      ...drawRandomCard([card]),
      position: config.positions[index],
    }));
}

function drawSeasonalSpread() {
  const pools: Suit[] = ["权杖", "圣杯", "宝剑", "星币", "大阿尔卡那"];
  return pools.map((suit, index): DrawnCard => {
    const pool = tarotDeck.filter((card) => card.suit === suit);
    return {
      ...drawRandomCard(pool),
      position: spreadConfigs.seasonal.positions[index],
    };
  });
}

function buildStandardSummary(name: string, spread: SpreadType, cards: DrawnCard[], question: string) {
  const config = spreadConfigs[spread];
  const dominantElement = Object.entries(
    cards.reduce<Record<string, number>>((acc, card) => {
      acc[card.element] = (acc[card.element] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1])[0]?.[0];

  const tone = cards.some((card) => card.orientation === "逆位")
    ? "提醒你先处理阻滞、误会或节奏失衡的问题"
    : "说明整体能量比较顺流，可以主动推进";

  return `${name}本次${config.label}围绕“${question || config.focus}”展开，抽到${cards
    .map((card) => `${card.name}${card.orientation}`)
    .join("、")}。牌面主元素偏向${dominantElement ?? "综合"}，${tone}。建议优先关注${cards[0]?.meaning ?? "当下感受"}。`;
}

function buildSeasonalSummary(name: string, cards: DrawnCard[], gate: SeasonalGate, question: string) {
  const [wand, cup, sword, pentacle, major] = cards;
  return `${name}本次使用的是${gate.label}节点的四季牌阵，真正查看的是“${gate.targetQuarter}”这一整季，而不是春夏秋冬四张牌。权杖位的${wand.name}${wand.orientation}说明这个季度的行动力与事业推进呈现“${wand.meaning}”；圣杯位的${cup.name}${cup.orientation}对应情绪、关系与直觉层面，主题是“${cup.meaning}”；宝剑位的${sword.name}${sword.orientation}反映思维、沟通与判断，提示“${sword.meaning}”；星币位的${pentacle.name}${pentacle.orientation}落在现实资源、金钱与健康基础，表示“${pentacle.meaning}”；最后由大牌位的${major.name}${major.orientation}总括整个季度主运，意味着“${major.meaning}”。所以本次重点应放在“${question || gate.prompt}”，并把五个层面综合起来看。`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("zh-CN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TarotApp() {
  const [profiles, setProfiles] = useState<PersonProfile[]>([]);
  const [selectedName, setSelectedName] = useState("");
  const [newName, setNewName] = useState("");
  const [notes, setNotes] = useState("");
  const [question, setQuestion] = useState("");
  const [spread, setSpread] = useState<SpreadType>("seasonal");
  const [latestReading, setLatestReading] = useState<ReadingRecord | null>(null);
  const [seasonalGateKey, setSeasonalGateKey] = useState<SeasonalGate["key"]>(() => getSeasonalGateByDate(new Date()).key);

  const seasonalGate = seasonalGates.find((item) => item.key === seasonalGateKey) ?? seasonalGates[0];

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    const parsed = JSON.parse(saved) as PersonProfile[];
    setProfiles(parsed);
    if (parsed[0]) {
      setSelectedName(parsed[0].name);
      setNotes(parsed[0].notes);
      setLatestReading(parsed[0].readings[0] ?? null);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  }, [profiles]);

  const selectedProfile = useMemo(
    () => profiles.find((profile) => profile.name === selectedName) ?? null,
    [profiles, selectedName],
  );

  useEffect(() => {
    if (!selectedProfile) return;
    setNotes(selectedProfile.notes);
    setLatestReading(selectedProfile.readings[0] ?? null);
  }, [selectedProfile]);

  function upsertProfile(name: string, profileNotes: string) {
    setProfiles((current) => {
      const exists = current.some((profile) => profile.name === name);
      if (exists) {
        return current.map((profile) =>
          profile.name === name ? { ...profile, notes: profileNotes } : profile,
        );
      }

      return [{ name, notes: profileNotes, readings: [] }, ...current];
    });
    setSelectedName(name);
  }

  function createProfile() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    upsertProfile(trimmed, notes.trim());
    setNewName("");
  }

  function saveNotes() {
    if (!selectedName) return;
    upsertProfile(selectedName, notes.trim());
  }

  function drawCards() {
    const activeName = (selectedName || newName).trim();
    if (!activeName) return;

    if (!profiles.some((profile) => profile.name === activeName)) {
      upsertProfile(activeName, notes.trim());
    }

    const cards = spread === "seasonal" ? drawSeasonalSpread() : drawStandardSpread(spread);
    const summary = spread === "seasonal"
      ? buildSeasonalSummary(activeName, cards, seasonalGate, question.trim())
      : buildStandardSummary(activeName, spread, cards, question.trim());

    const record: ReadingRecord = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      spread,
      question: question.trim(),
      cards,
      summary,
    };

    setProfiles((current) => {
      const exists = current.some((profile) => profile.name === activeName);
      if (!exists) {
        return [{ name: activeName, notes: notes.trim(), readings: [record] }, ...current];
      }

      return current.map((profile) =>
        profile.name === activeName
          ? { ...profile, notes: notes.trim(), readings: [record, ...profile.readings] }
          : profile,
      );
    });

    setSelectedName(activeName);
    setLatestReading(record);
  }

  const config = spreadConfigs[spread];

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-50">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <section className="rounded-3xl border border-violet-400/30 bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 p-6 shadow-2xl shadow-violet-950/40">
          <div className="mb-6 space-y-3">
            <span className="inline-flex rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-sm text-amber-100">
              塔罗解读程序 · 支持同一人反复记录
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-white">四季牌阵修正版解读台</h1>
            <p className="max-w-3xl text-sm leading-6 text-slate-300">
              现在的四季牌阵按更常见的节气季度逻辑实现：在春分、夏至、秋分、冬至节点，抽取权杖、圣杯、宝剑、星币和大牌各一张，查看“下一个季度”的五个层面，而不是春夏秋冬各抽一张。
            </p>
          </div>

          <div className="grid gap-5 rounded-2xl border border-white/10 bg-black/20 p-5 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm text-slate-300">录入新名字</span>
              <div className="flex gap-2">
                <input
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  placeholder="例如：林然"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm outline-none ring-0 placeholder:text-slate-500"
                />
                <button onClick={createProfile} className="rounded-xl bg-violet-500 px-4 py-3 text-sm font-medium text-white hover:bg-violet-400">
                  保存
                </button>
              </div>
            </label>

            <label className="space-y-2">
              <span className="text-sm text-slate-300">选择已记录的人</span>
              <select
                value={selectedName}
                onChange={(event) => setSelectedName(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm outline-none"
              >
                <option value="">请选择人物档案</option>
                {profiles.map((profile) => (
                  <option key={profile.name} value={profile.name}>
                    {profile.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm text-slate-300">人物背景备注</span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="记录这个人的性格、关系背景、近期处境，后面每次解读都可以沿用。"
                className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm leading-6 outline-none placeholder:text-slate-500"
              />
              <button onClick={saveNotes} className="rounded-xl border border-violet-300/30 px-4 py-2 text-sm text-violet-100 hover:bg-violet-400/10">
                更新人物背景
              </button>
            </label>

            <label className="space-y-2">
              <span className="text-sm text-slate-300">选择牌阵</span>
              <select
                value={spread}
                onChange={(event) => setSpread(event.target.value as SpreadType)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm outline-none"
              >
                {Object.entries(spreadConfigs).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-sm text-slate-300">本次想问的问题</span>
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="例如：接下来一个季度感情与工作会怎么走？"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <span className="rounded-full bg-violet-400/10 px-3 py-1 text-violet-100">{config.label}</span>
            <span>{config.description}</span>
            <span>适用：{config.focus}</span>
          </div>

          {spread === "seasonal" ? (
            <div className="mt-5 space-y-4 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm text-amber-50">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-amber-100/20 px-3 py-1">当前节气节点：{seasonalGate.label}</span>
                <span>查看区间：{seasonalGate.targetQuarter}</span>
                <span>常见时间：{seasonalGate.dateRange}</span>
              </div>
              <label className="block space-y-2">
                <span className="text-amber-100">手动切换四季牌阵节点</span>
                <select
                  value={seasonalGateKey}
                  onChange={(event) => setSeasonalGateKey(event.target.value as SeasonalGate["key"])}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-slate-50 outline-none"
                >
                  {seasonalGates.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label} · {item.targetQuarter}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-xl border border-amber-100/10 bg-black/10 p-3 leading-6">
                  四季牌阵不是春夏秋冬四张时间轴，而是围绕下一季度抽出五张功能牌。
                </div>
                <div className="rounded-xl border border-amber-100/10 bg-black/10 p-3 leading-6">
                  抽牌顺序固定为：权杖、圣杯、宝剑、星币、大阿尔卡那。
                </div>
                <div className="rounded-xl border border-amber-100/10 bg-black/10 p-3 leading-6">
                  这五张分别看行动力、情绪/关系、思维/沟通、现实资源，以及季度总主题。
                </div>
                <div className="rounded-xl border border-amber-100/10 bg-black/10 p-3 leading-6">
                  更传统的用法是在春分、夏至、秋分、冬至附近占卜，观察下一个季度。
                </div>
                <div className="rounded-xl border border-amber-100/10 bg-black/10 p-3 leading-6">
                  当前选择的节点会影响提示语，但不会改动其他主流牌阵的用法。
                </div>
              </div>
            </div>
          ) : null}

          <button
            onClick={drawCards}
            className="mt-6 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-indigo-500 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-violet-950/50 hover:opacity-95"
          >
            开始解读
          </button>

          {latestReading ? (
            <div className="mt-8 space-y-5">
              <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-semibold">最新解读：{selectedName}</h2>
                    <p className="mt-1 text-sm text-slate-300">
                      {spreadConfigs[latestReading.spread].label} · {formatDate(latestReading.createdAt)}
                    </p>
                  </div>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                    {latestReading.question || spreadConfigs[latestReading.spread].focus}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-7 text-emerald-50">{latestReading.summary}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {latestReading.cards.map((card, index) => (
                  <article
                    key={`${card.name}-${index}`}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{card.position}</p>
                        <h3 className="mt-2 text-2xl font-semibold text-white">{card.name}</h3>
                      </div>
                      <span className="rounded-full border border-violet-200/20 bg-violet-200/10 px-3 py-1 text-xs text-violet-100">
                        {card.orientation}
                      </span>
                    </div>
                    <dl className="space-y-3 text-sm leading-6 text-slate-300">
                      <div>
                        <dt className="text-slate-500">牌义</dt>
                        <dd className="text-slate-100">{card.meaning}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">属性</dt>
                        <dd>
                          {card.arcana} · {card.suit} · {card.element}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">关键词</dt>
                        <dd>{card.keywords.join(" / ")}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-6 text-sm leading-6 text-slate-400">
              先录入名字或选择已有档案，再点击“开始解读”。系统会把同一个人的解读历史保存在浏览器本地，方便反复追踪。
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
            <h2 className="text-xl font-semibold text-white">主流牌阵一览</h2>
            <div className="mt-4 space-y-3">
              {Object.values(spreadConfigs).map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-medium text-slate-100">{item.label}</h3>
                    <span className="text-xs text-slate-400">{item.count} 张牌</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
            <h2 className="text-xl font-semibold text-white">人物档案与历史</h2>
            {selectedProfile ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-6 text-slate-300">
                  <p className="font-medium text-slate-100">{selectedProfile.name}</p>
                  <p className="mt-2 whitespace-pre-wrap">{selectedProfile.notes || "暂无背景备注，可随时补充。"}</p>
                </div>
                <div className="space-y-3">
                  {selectedProfile.readings.length > 0 ? (
                    selectedProfile.readings.map((record) => (
                      <button
                        key={record.id}
                        onClick={() => setLatestReading(record)}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-left hover:border-violet-300/40 hover:bg-violet-400/10"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-medium text-slate-100">
                            {spreadConfigs[record.spread].label}
                          </span>
                          <span className="text-xs text-slate-400">{formatDate(record.createdAt)}</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-300">
                          {record.question || spreadConfigs[record.spread].focus}
                        </p>
                      </button>
                    ))
                  ) : (
                    <p className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-slate-400">
                      当前人物还没有解读记录。
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-white/10 p-4 text-sm leading-6 text-slate-400">
                暂未选中人物档案。先录入一个名字，就可以为同一个人持续保存背景与历史牌阵。
              </p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
