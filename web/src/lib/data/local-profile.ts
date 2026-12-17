/**
 * 「關於我」本機備援資料——您提供的正式文案，一字不漏，不自行改寫、縮減或新增。
 * 在 Supabase 還沒連接、或連接了但後台還沒發佈個人簡介時使用，
 * 確保首頁與獨立「關於我」頁面任何時候都能顯示正常內容，不會空白。
 */
export const LOCAL_PROFILE = {
  nameZh: "張嘉玲",
  nameEn: "Chialing +0",
  titlePrimary: "短影音編導｜創意企劃｜內容策略｜後製剪輯",
  subtitle: null as string | null,
  bioParagraphs: [
    "加個零文化傳播有限公司創辦人，經營行銷自媒體[《加個零社群觀察》](https://www.instagram.com/dohui_diary/)，專注於社群內容策略、短影音創意及品牌溝通，偶爾開課、賣賣東西。",
    "從新聞媒體、影視娛樂、品牌行銷到政治公共議題，擅長將社群洞察轉化為內容創意。",
  ],
  currentRoleText:
    "目前擔任苗博雅議員、立委吳沛憶的社群短影音企劃與執行，以及 [《大誌》The Big Issue Taiwan](https://medium.com/thebigissue) 商業評論專欄作家。",
  avatarUrl: "/images/avatar-pluszero.png",
};

export const LOCAL_PROFILE_CASES = ["苗博雅", "《夜市王》", "《大嘻哈時代2》", "《誰先愛上他的》"];

export const LOCAL_PROFILE_EXPERIENCE = [
  "寰宇國際新聞《范琪斐的寰宇漫遊》共同製作人兼節目主持人",
  "民視助理記者",
  "柯文哲2014競選團隊",
  "《今周刊》社群營運",
  "公部門及企業社群行銷講師",
];

/** 首頁主視覺下方的服務項目膠囊標籤——目前正式上線的真實內容，一字不漏搬過來。 */
export const LOCAL_PROFILE_SERVICES: { label: string; href: string }[] = [
  { label: "短影音企劃製作", href: "/works/content/creative_concepts" },
  { label: "品牌內容行銷", href: "/works/brand_commercial" },
  { label: "商業廣告素材", href: "/works/content/commercial_ads" },
  { label: "人物日常紀實", href: "/works/content/lifestyle" },
  { label: "公共議題溝通", href: "/works/public_affairs" },
  { label: "企業講座與課程", href: "https://dohuidiary.pocketsite.app/" },
];
