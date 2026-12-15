export type AppLanguage = 'ceb' | 'tl' | 'en';

export const LANGUAGE_LABELS: { id: AppLanguage; label: string }[] = [
  { id: 'ceb', label: 'Bisaya' },
  { id: 'tl', label: 'Tagalog' },
  { id: 'en', label: 'English' },
];

export type TranslationSet = {
  tagline: string;
  back: string;
  heroTitle: string;
  heroSub: string;
  chooseRoleTitle: string;
  homeownerTitle: string;
  homeownerSub: string;
  workerTitle: string;
  workerSub: string;
  getStarted: string;
  tabBalay: string;
  tabMapa: string;
  tabPresyo: string;
  tabRequests: string;
  tabPanid: string;
  tabTrabaho: string;
  tabProfile: string;
  statusAvailable: string;
  statusBusy: string;
  statusOff: string;
  filterAvailableOnly: string;
  filterAllTrades: string;
  filterFavoritesOnly: string;
  requestQuoteBtn: string;
  viewProfileBtn: string;
  shareFamilyBtn: string;
  arrivedBtn: string;
  confirmArrivalBtn: string;
  notificationsTitle: string;
  estimatorTitle: string;
  estimatorLead: string;
  quotedLabel: string;
  verdictTooLow: string;
  verdictFair: string;
  verdictTooHigh: string;
  editProfileBtn: string;
  saveProfileBtn: string;
  completedJobsLabel: string;
  estimatedEarningsLabel: string;
  ratingsLabel: string;
  leaveReviewTitle: string;
  submitReviewBtn: string;
  reportUserBtn: string;
  settingsTitle: string;
  languageLabel: string;
  themeLabel: string;
  lightLabel: string;
  darkLabel: string;
};

export const TRANSLATIONS: Record<AppLanguage, TranslationSet> = {
  ceb: {
    tagline: 'BISAYA · CEBU',
    back: 'Balik',
    heroTitle: 'Maayong trabaho.\nPatas nga presyo.',
    heroSub: 'Pangita ug kasaligan nga trabahador sa duol, o ipakita ang imong nahuman nga trabaho.',
    chooseRoleTitle: 'Unsaon nimo paggamit? (How will you use the app?)',
    homeownerTitle: 'Tag-iya sa balay (Homeowner)',
    homeownerSub: 'Mangita ug tabang para sa balay',
    workerTitle: 'Trabahador (Worker)',
    workerSub: 'Ipakita ang kahanas ug nahuman nga trabaho',
    getStarted: 'Sugdi na (Get started)',
    tabBalay: 'Balay',
    tabMapa: 'Mapa',
    tabPresyo: 'Presyo',
    tabRequests: 'Hangyo',
    tabPanid: 'Panid',
    tabTrabaho: 'Trabaho',
    tabProfile: 'Profile',
    statusAvailable: 'Available karon',
    statusBusy: 'Okupado',
    statusOff: 'Wala magtrabaho',
    filterAvailableOnly: 'Available ra (Available only)',
    filterAllTrades: 'Tanan (All)',
    filterFavoritesOnly: 'Gi-save (Saved)',
    requestQuoteBtn: 'Pangayo ug presyo (Request)',
    viewProfileBtn: 'Tan-awa ang profile',
    shareFamilyBtn: 'Ibahagi sa pamilya (Share)',
    arrivedBtn: 'Nakaabot na ko (Arrived)',
    confirmArrivalBtn: 'Confirm arrival (Niabot na)',
    notificationsTitle: 'Mga pahibalo (Notifications)',
    estimatorTitle: 'Patas nga presyo (Fair price)',
    estimatorLead: 'Pilia ang trabaho ug gidaghanon para makita ang kasagarang pakyaw nga presyo sa Cebu.',
    quotedLabel: 'Unsang presyo ang gihatag kanimo? (Quoted ₱, optional)',
    verdictTooLow: 'Ubos ra kaayo (Too low) — susiha kon kompleto ba ang trabaho ug materyales.',
    verdictFair: 'Patas nga presyo (Fair) — sulod sa kasagarang pakyaw range.',
    verdictTooHigh: 'Taas ra (Too high) — pangutana sa rason o itandi sa ubang trabahador.',
    editProfileBtn: 'Usba ang profile / kahanas (Edit)',
    saveProfileBtn: 'I-save ang profile',
    completedJobsLabel: 'Nahuman ug na-confirm',
    estimatedEarningsLabel: 'Gibanabanang kita (Pakyaw log)',
    ratingsLabel: 'Rating ug komento',
    leaveReviewTitle: 'Hatagi ug rating (Rate confirmed job)',
    submitReviewBtn: 'Ipadala ang rating',
    reportUserBtn: 'I-report (Report)',
    settingsTitle: 'Settings · Pinulongan ug Tema',
    languageLabel: 'Pinulongan (Language)',
    themeLabel: 'Tema (Theme)',
    lightLabel: 'Hayag (Light)',
    darkLabel: 'Ngitngit (Dark)',
  },
  tl: {
    tagline: 'TAGALOG · CEBU',
    back: 'Bumalik',
    heroTitle: 'Maayos na gawa.\nPatas na presyo.',
    heroSub: 'Maghanap ng mapagkakatiwalaang manggagawa sa malapit, o ipakita ang natapos mong trabaho.',
    chooseRoleTitle: 'Paano mo gagamitin ang app?',
    homeownerTitle: 'May-ari ng bahay (Homeowner)',
    homeownerSub: 'Maghanap ng tulong para sa bahay',
    workerTitle: 'Manggagawa (Worker)',
    workerSub: 'Ipakita ang kakayahan at natapos na trabaho',
    getStarted: 'Magsimula',
    tabBalay: 'Bahay',
    tabMapa: 'Mapa',
    tabPresyo: 'Presyo',
    tabRequests: 'Hiling',
    tabPanid: 'Panid',
    tabTrabaho: 'Trabaho',
    tabProfile: 'Profile',
    statusAvailable: 'Available ngayon',
    statusBusy: 'Abala (Busy)',
    statusOff: 'Hindi nagtatrabaho',
    filterAvailableOnly: 'Available lang',
    filterAllTrades: 'Lahat',
    filterFavoritesOnly: 'Naka-save',
    requestQuoteBtn: 'Humingi ng presyo',
    viewProfileBtn: 'Tingnan ang profile',
    shareFamilyBtn: 'Ibahagi sa pamilya',
    arrivedBtn: 'Nandito na ako',
    confirmArrivalBtn: 'Kumpirmahin ang pagdating',
    notificationsTitle: 'Mga abiso (Notifications)',
    estimatorTitle: 'Patas na presyo',
    estimatorLead: 'Piliin ang trabaho at dami para makita ang karaniwang pakyaw na presyo.',
    quotedLabel: 'Magkano ang binigay na presyo? (₱, opsyonal)',
    verdictTooLow: 'Masyadong mababa — siguraduhing malinaw ang sakop ng trabaho.',
    verdictFair: 'Patas na presyo — nasa karaniwang pakyaw range.',
    verdictTooHigh: 'Medyo mataas — magtanong ng detalye o magkumpara.',
    editProfileBtn: 'I-edit ang profile / kakayahan',
    saveProfileBtn: 'I-save ang profile',
    completedJobsLabel: 'Natapos at kumpirmado',
    estimatedEarningsLabel: 'Tinatayang kita (Pakyaw log)',
    ratingsLabel: 'Rating at komento',
    leaveReviewTitle: 'Magbigay ng rating',
    submitReviewBtn: 'Ipadala ang rating',
    reportUserBtn: 'I-report',
    settingsTitle: 'Mga Setting · Wika at Tema',
    languageLabel: 'Wika (Language)',
    themeLabel: 'Tema (Theme)',
    lightLabel: 'Maliwanag (Light)',
    darkLabel: 'Madilim (Dark)',
  },
  en: {
    tagline: 'ENGLISH · CEBU',
    back: 'Back',
    heroTitle: 'Good work starts\nwith a fair deal.',
    heroSub: 'Find a trusted neighborhood worker, or build a photo-confirmed record of your work.',
    chooseRoleTitle: 'How will you use the app?',
    homeownerTitle: 'Homeowner (Tag-iya sa balay)',
    homeownerSub: 'Find trusted help for your home',
    workerTitle: 'Worker (Trabahador)',
    workerSub: 'Show your skills and confirmed jobs',
    getStarted: 'Get started',
    tabBalay: 'Home',
    tabMapa: 'Map',
    tabPresyo: 'Price',
    tabRequests: 'Requests',
    tabPanid: 'Dashboard',
    tabTrabaho: 'Jobs',
    tabProfile: 'Profile',
    statusAvailable: 'Available now',
    statusBusy: 'Busy',
    statusOff: 'Not working',
    filterAvailableOnly: 'Available only',
    filterAllTrades: 'All trades',
    filterFavoritesOnly: 'Saved only',
    requestQuoteBtn: 'Request quote',
    viewProfileBtn: 'View profile',
    shareFamilyBtn: 'Share with family',
    arrivedBtn: 'I have arrived',
    confirmArrivalBtn: 'Confirm worker arrival',
    notificationsTitle: 'Notifications',
    estimatorTitle: 'Fair price estimator',
    estimatorLead: 'Choose a trade task and unit count to check typical pakyaw rates in Cebu.',
    quotedLabel: 'What price were you quoted? (₱, optional)',
    verdictTooLow: 'Too low — verify scope and materials before agreeing.',
    verdictFair: 'Fair price — within typical pakyaw range.',
    verdictTooHigh: 'Too high — ask for a breakdown or compare quotes.',
    editProfileBtn: 'Edit profile & skills',
    saveProfileBtn: 'Save profile',
    completedJobsLabel: 'Confirmed jobs',
    estimatedEarningsLabel: 'Logged pakyaw earnings',
    ratingsLabel: 'Ratings & reviews',
    leaveReviewTitle: 'Rate this confirmed job',
    submitReviewBtn: 'Submit rating',
    reportUserBtn: 'Report',
    settingsTitle: 'Settings · Language & Theme',
    languageLabel: 'Language',
    themeLabel: 'Theme',
    lightLabel: 'Light',
    darkLabel: 'Dark',
  },
};

export function tradeDisplayName(trade: string, lang: AppLanguage): string {
  const map: Record<string, Record<AppLanguage, string>> = {
    Plumber: { ceb: 'Tubero (Plumber)', tl: 'Tubero (Plumber)', en: 'Plumber' },
    Electrician: { ceb: 'Elektrisyan (Electrician)', tl: 'Elektrisyan (Electrician)', en: 'Electrician' },
    'Aircon cleaner': { ceb: 'Aircon cleaner', tl: 'Aircon cleaner', en: 'Aircon cleaner' },
    Carpenter: { ceb: 'Panday (Carpenter)', tl: 'Karpintero (Carpenter)', en: 'Carpenter' },
    Painter: { ceb: 'Pintor (Painter)', tl: 'Pintor (Painter)', en: 'Painter' },
    Mason: { ceb: 'Mason (Semento)', tl: 'Mason (Semento)', en: 'Mason' },
  };
  return map[trade]?.[lang] ?? trade;
}
