/* ============================================================
   Woodlabs-xyz — Mock data layer
   In production, swap these constants for API/subgraph calls.
   ============================================================ */

const WL_DATA = (() => {

  const avatar = (seed) => `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0a0a0c`;
  const memeAvatar = (seed) => `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0f1410`;

  const tokens = [
    { id: "t1", name: "Wojak Prime", ticker: "$WOJP", img: memeAvatar("wojak-prime"), mcap: 412.6, holders: 3821, volume24h: 88.2, progress: 92, creator: "glitchwolf.eth", eth: 0.0042, change: 18.4, status: "featured", comments: 214, launchedHoursAgo: 6 },
    { id: "t2", name: "Cult Frog", ticker: "$CFROG", img: memeAvatar("cult-frog"), mcap: 187.1, holders: 1904, volume24h: 41.7, progress: 61, creator: "0xbarra", eth: 0.0019, change: -4.2, status: "trending", comments: 96, launchedHoursAgo: 19 },
    { id: "t3", name: "Underdog Inu", ticker: "$UDOG", img: memeAvatar("underdog-inu"), mcap: 74.3, holders: 812, volume24h: 22.9, progress: 38, creator: "mira.eth", eth: 0.00061, change: 6.1, status: "new", comments: 43, launchedHoursAgo: 2 },
    { id: "t4", name: "Rugproof Rex", ticker: "$RREX", img: memeAvatar("rugproof-rex"), mcap: 9.8, holders: 210, volume24h: 3.1, progress: 12, creator: "kappa.base", eth: 0.00009, change: 2.3, status: "new", comments: 11, launchedHoursAgo: 1 },
    { id: "t5", name: "Diamond Yeti", ticker: "$DYETI", img: memeAvatar("diamond-yeti"), mcap: 601.9, holders: 5230, volume24h: 152.4, progress: 100, creator: "yeti_labs", eth: 0.0061, change: 34.8, status: "featured", comments: 402, launchedHoursAgo: 31 },
    { id: "t6", name: "Ending Soon Ape", ticker: "$ESAPE", img: memeAvatar("ending-soon-ape"), mcap: 55.2, holders: 640, volume24h: 9.4, progress: 96, creator: "apecrew", eth: 0.00051, change: -1.1, status: "ending", comments: 58, launchedHoursAgo: 44 },
    { id: "t7", name: "Feral Otter", ticker: "$FOTT", img: memeAvatar("feral-otter"), mcap: 132.0, holders: 1477, volume24h: 30.5, progress: 71, creator: "riverside.eth", eth: 0.0014, change: 9.7, status: "trending", comments: 77, launchedHoursAgo: 12 },
    { id: "t8", name: "Void Pepe", ticker: "$VPEPE", img: memeAvatar("void-pepe"), mcap: 341.4, holders: 3010, volume24h: 61.0, progress: 84, creator: "nullwave", eth: 0.0034, change: 12.9, status: "recent", comments: 189, launchedHoursAgo: 4 },
    { id: "t9", name: "Basilisk Base", ticker: "$BASK", img: memeAvatar("basilisk-base"), mcap: 21.6, holders: 305, volume24h: 5.8, progress: 27, creator: "0xserpent", eth: 0.00021, change: -7.4, status: "new", comments: 19, launchedHoursAgo: 3 },
    { id: "t10", name: "Goblin Mode", ticker: "$GBLN", img: memeAvatar("goblin-mode"), mcap: 268.7, holders: 2244, volume24h: 47.3, progress: 55, creator: "swampking", eth: 0.0027, change: 4.5, status: "recent", comments: 134, launchedHoursAgo: 9 },
  ];

  const users = [
    { id: "u1", name: "glitchwolf.eth", level: 42, xp: 128450, wins: 311, losses: 84, reputation: 9820, contribution: 4410, cult: "Nightshade", cultRole: "Elder", rewardsEth: 4.21, avatar: avatar("woodlabs-you") },
    { id: "u2", name: "0xbarra", level: 39, xp: 118220, wins: 288, losses: 101, reputation: 9110, contribution: 3990, cult: "Ironveil", cultRole: "Raid Captain", rewardsEth: 3.86, avatar: avatar("0xbarra") },
    { id: "u3", name: "mira.eth", level: 37, xp: 105990, wins: 260, losses: 76, reputation: 8720, contribution: 5210, cult: "Nightshade", cultRole: "Recruiter", rewardsEth: 3.41, avatar: avatar("mira-eth") },
    { id: "u4", name: "kappa.base", level: 35, xp: 98410, wins: 244, losses: 95, reputation: 8330, contribution: 2870, cult: "Solstice", cultRole: "Member", rewardsEth: 2.95, avatar: avatar("kappa-base") },
    { id: "u5", name: "yeti_labs", level: 33, xp: 91120, wins: 231, losses: 88, reputation: 7990, contribution: 3320, cult: "Ironveil", cultRole: "Member", rewardsEth: 2.61, avatar: avatar("yeti-labs") },
    { id: "u6", name: "riverside.eth", level: 31, xp: 84330, wins: 205, losses: 90, reputation: 7440, contribution: 2650, cult: "Solstice", cultRole: "Member", rewardsEth: 2.10, avatar: avatar("riverside-eth") },
    { id: "u7", name: "nullwave", level: 29, xp: 77980, wins: 190, losses: 101, reputation: 6890, contribution: 2210, cult: "Nightshade", cultRole: "Member", rewardsEth: 1.87, avatar: avatar("nullwave") },
    { id: "u8", name: "0xserpent", level: 28, xp: 71240, wins: 176, losses: 112, reputation: 6410, contribution: 1980, cult: "Ironveil", cultRole: "Member", rewardsEth: 1.52, avatar: avatar("0xserpent") },
    { id: "u9", name: "swampking", level: 26, xp: 65310, wins: 160, losses: 99, reputation: 5990, contribution: 1710, cult: "Solstice", cultRole: "Member", rewardsEth: 1.24, avatar: avatar("swampking") },
    { id: "u10", name: "apecrew", level: 24, xp: 58720, wins: 148, losses: 120, reputation: 5540, contribution: 1440, cult: "Nightshade", cultRole: "Member", rewardsEth: 0.98, avatar: avatar("apecrew") },
  ];

  const cults = [
    { id: "c1", name: "Nightshade", power: 92140, members: 214, wins: 61, losses: 22, rank: 1, banner: "linear-gradient(135deg,#0f1410,#1c2a1a)" },
    { id: "c2", name: "Ironveil", power: 87510, members: 198, wins: 55, losses: 27, rank: 2, banner: "linear-gradient(135deg,#14110a,#2a2015)" },
    { id: "c3", name: "Solstice", power: 79230, members: 176, wins: 49, losses: 31, rank: 3, banner: "linear-gradient(135deg,#0a1220,#152238)" },
    { id: "c4", name: "Obsidian Pact", power: 68110, members: 152, wins: 41, losses: 35, rank: 4, banner: "linear-gradient(135deg,#120a14,#231027)" },
    { id: "c5", name: "Feral Chorus", power: 55940, members: 121, wins: 33, losses: 38, rank: 5, banner: "linear-gradient(135deg,#0a1410,#122a1e)" },
  ];

  const activeBattles = [
    { id: "b1", a: "Nightshade", b: "Ironveil", scoreA: 62, scoreB: 58, endsInMin: 47, viewers: 1284 },
    { id: "b2", a: "Solstice", b: "Feral Chorus", scoreA: 41, scoreB: 39, endsInMin: 12, viewers: 663 },
  ];

  const upcomingBattles = [
    { id: "b3", a: "Obsidian Pact", b: "Nightshade", startsInMin: 90 },
    { id: "b4", a: "Ironveil", b: "Solstice", startsInMin: 210 },
    { id: "b5", a: "Feral Chorus", b: "Obsidian Pact", startsInMin: 480 },
  ];

  const badges = [
    { id: "bg1", label: "Genesis Cult Member", icon: "🕯️" },
    { id: "bg2", label: "100 Wins", icon: "⚔️" },
    { id: "bg3", label: "Launched a Token", icon: "🚀" },
    { id: "bg4", label: "Top 10 Season 3", icon: "🏆" },
    { id: "bg5", label: "Forum Regular", icon: "💬" },
    { id: "bg6", label: "Diamond Hands", icon: "💎" },
  ];

  const posts = [
    { id: "p1", author: "glitchwolf.eth", avatar: avatar("woodlabs-you"), rep: 9820, time: "2h", title: "$WOJP just flipped $DYETI in 24h volume — thread on why", preview: "Volume came almost entirely from Cult-affiliated wallets, not bots. Breaking down the holder distribution and what it means for the next launch wave…", upvotes: 412, comments: 88, tags: ["project", "trending"], community: "$WOJP" },
    { id: "p2", author: "mira.eth", avatar: avatar("mira-eth"), rep: 8720, time: "4h", title: "Nightshade vs Ironveil recap — that last-minute steal was diabolical", preview: "62-58 with 90 seconds left and Ironveil's raid captain pulled a triple-flank. Full battle log inside, screenshots included.", upvotes: 301, comments: 64, tags: ["cult"], community: "Nightshade" },
    { id: "p3", author: "0xserpent", avatar: avatar("0xserpent"), rep: 6410, time: "6h", title: "PSA: fake \"Woodlabs support\" DMs are back, do not connect wallet", preview: "Same script as last season — impersonator claims your launch is 'flagged' and asks you to verify via a link. Report and block.", upvotes: 588, comments: 142, tags: ["meme", "trending"], community: "General" },
    { id: "p4", author: "swampking", avatar: avatar("swampking"), rep: 5540, time: "9h", title: "made my cult's mascot into a launch token, mods pls don't ban me", preview: "$GBLN is unironically just a joke I made in the Solstice discord three weeks ago. Holders are now asking for a roadmap. Send help.", upvotes: 264, comments: 51, tags: ["meme", "new"], community: "$GBLN" },
    { id: "p5", author: "riverside.eth", avatar: avatar("riverside-eth"), rep: 7440, time: "11h", title: "Guide: reading a bonding curve before you ape", preview: "Progress bar isn't the whole story — holder concentration and dev wallet behavior matter more. Walking through $FOTT as a live example.", upvotes: 219, comments: 37, tags: ["project"], community: "General" },
    { id: "p6", author: "kappa.base", avatar: avatar("kappa-base"), rep: 8330, time: "1d", title: "Season 4 Cult rewards are undercooked, here's a proposal", preview: "Top 3 cults get the same reward multiplier as last season despite the leaderboard being twice as competitive. Suggesting a tiered curve.", upvotes: 176, comments: 93, tags: ["cult", "project"], community: "General" },
  ];

  const communities = [
    { name: "$WOJP", members: 3821 },
    { name: "$DYETI", members: 5230 },
    { name: "Nightshade", members: 214 },
    { name: "Ironveil", members: 198 },
    { name: "$VPEPE", members: 3010 },
  ];

  const comments = {
    p1: [
      { author: "0xbarra", avatar: avatar("0xbarra"), time: "1h", body: "Checked the top 50 holders myself, this checks out. Cult wallets front-ran the retail wave by like 40 minutes.", upvotes: 44 },
      { author: "nullwave", avatar: avatar("nullwave"), time: "45m", body: "Bullish on coordinated ape culture honestly, beats bot volume any day.", upvotes: 21 },
      { author: "apecrew", avatar: avatar("apecrew"), time: "20m", body: "Still waiting on $ESAPE to catch a wave like this 😭", upvotes: 9 },
    ],
  };

  const profile = {
    name: "glitchwolf.eth",
    bio: "Meme farmer, part-time Cult raider. Long lime, short vibes.",
    wallet: "0x8f2a…C91d",
    level: 42,
    xp: 128450,
    xpToNext: 132000,
    reputation: 9820,
    joinedCult: "Nightshade",
    joined: "Block era Genesis · 14 months ago",
    socials: { x: "https://x.com/glitchwolf", telegram: "https://t.me/glitchwolf", discord: "https://discord.com/users/glitchwolf" },
    launches: [
      { name: "Wojak Prime", ticker: "$WOJP", mcap: 412.6, status: "Live" },
      { name: "Static Owl", ticker: "$STOWL", mcap: 12.4, status: "Ended" },
    ],
    forumActivity: [
      { title: "$WOJP just flipped $DYETI in 24h volume — thread on why", type: "Posted", time: "2h", upvotes: 412 },
      { title: "Re: Season 4 Cult rewards are undercooked", type: "Commented", time: "20h", upvotes: 58 },
      { title: "Nightshade raid log — week 11", type: "Posted", time: "3d", upvotes: 190 },
    ],
  };

  const heroStats = [
    { label: "ETH launched", value: "12,480" },
    { label: "Active cults", value: "312" },
    { label: "Live players", value: "48.2K" },
    { label: "Forum posts", value: "96.1K" },
  ];

  return { tokens, users, cults, activeBattles, upcomingBattles, badges, posts, communities, comments, profile, heroStats };
})();
