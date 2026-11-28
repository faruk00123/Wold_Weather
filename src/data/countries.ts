import type { CountryConfig, CountryDot, Locale, ThemeTokens } from '@/types';

/** The default neutral observatory palette. Also used by the Global EN reset. */
export const NEUTRAL_THEME: ThemeTokens = {
  primary: '56 189 248',
  secondary: '129 140 248',
  accent: '56 189 248',
  accent2: '129 140 248',
  deep: '6 9 19',
  glow: '56 189 248',
  surface: '11 16 33',
  border: '148 176 214',
  chart: '56 189 248',
};

const DEFAULT_THEME = NEUTRAL_THEME;

interface PalettePreset {
  primary: string;
  secondary: string;
  accent: string;
  accent2: string;
  deep: string;
  glow: string;
  chart: string;
  surface?: string;
  border?: string;
}

/** Exact national-colour presets. Values are RGB triplets for Tailwind's rgb(var(--token) / α). */
const PALETTES: Record<string, PalettePreset> = {
  BD: {
    primary: '0 106 78', secondary: '5 150 105', accent: '244 42 65', accent2: '239 68 68',
    deep: '0 45 34', glow: '239 68 68', chart: '239 68 68', surface: '4 32 26', border: '5 150 105',
  },
  SA: {
    primary: '0 84 48', secondary: '212 175 55', accent: '251 191 36', accent2: '22 91 51',
    deep: '3 40 24', glow: '212 175 55', chart: '251 191 36', surface: '4 34 22', border: '212 175 55',
  },
  JP: {
    primary: '225 29 72', secondary: '188 0 45', accent: '225 29 72', accent2: '253 164 175',
    deep: '30 41 59', glow: '248 250 252', chart: '188 0 45', surface: '15 23 42', border: '148 163 184',
  },
  FR: {
    primary: '0 85 164', secondary: '239 65 53', accent: '37 99 235', accent2: '239 65 53',
    deep: '0 40 90', glow: '248 250 252', chart: '37 99 235', surface: '8 25 52', border: '96 165 250',
  },
  BR: {
    primary: '0 156 59', secondary: '250 204 21', accent: '16 185 129', accent2: '250 204 21',
    deep: '0 39 118', glow: '255 223 0', chart: '255 223 0', surface: '4 24 48', border: '16 185 129',
  },
  IT: {
    primary: '0 146 70', secondary: '206 43 55', accent: '0 146 70', accent2: '206 43 55',
    deep: '8 55 30', glow: '248 250 252', chart: '206 43 55', surface: '5 30 18', border: '74 222 128',
  },
  IN: {
    primary: '255 153 51', secondary: '29 78 216', accent: '249 115 22', accent2: '29 78 216',
    deep: '20 60 40', glow: '255 153 51', chart: '19 136 8', surface: '32 24 12', border: '255 153 51',
  },
  DE: {
    primary: '221 0 0', secondary: '234 179 8', accent: '239 68 68', accent2: '234 179 8',
    deep: '24 24 27', glow: '255 206 0', chart: '239 68 68', surface: '18 18 21', border: '113 113 122',
  },
  ES: {
    primary: '170 21 27', secondary: '250 204 21', accent: '220 38 38', accent2: '250 204 21',
    deep: '70 10 14', glow: '241 191 0', chart: '220 38 38', surface: '38 8 12', border: '250 204 21',
  },
  CN: {
    primary: '222 41 16', secondary: '255 222 0', accent: '239 68 68', accent2: '250 204 21',
    deep: '80 12 8', glow: '255 222 0', chart: '250 204 21', surface: '42 9 6', border: '255 222 0',
  },
};

function hslTriplet(hue: number, saturation: number, lightness: number): string {
  const h = ((hue % 360) + 360) % 360;
  const s = saturation / 100;
  const l = lightness / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const segment = Math.floor(h / 60) % 6;
  const rgb: Array<[number, number, number]> = [
    [c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x],
  ];
  return (rgb[segment] ?? [0, 0, 0])
    .map((channel) => Math.round((channel + m) * 255))
    .join(' ');
}

/** Stable hue from an ISO code so a country always receives the same fallback identity. */
function codeHue(code: string): number {
  let hash = 0;
  for (let i = 0; i < code.length; i += 1) hash = (hash * 31 + code.charCodeAt(i)) % 360;
  return hash;
}

function resolveTheme(country: CountryConfig): ThemeTokens {
  const preset = PALETTES[country.iso2];
  if (preset) return { ...country.theme, ...preset };

  const hue = codeHue(country.iso2 || country.slug);
  const primary = hslTriplet(hue, 68, 44);
  const secondary = hslTriplet(hue + 48, 82, 56);
  return {
    ...country.theme,
    primary,
    secondary,
    chart: secondary,
    surface: hslTriplet(hue, 34, 13),
    border: hslTriplet(hue, 46, 34),
  };
}

const BASE_COUNTRIES: CountryConfig[] = [
  {
    slug: 'bangladesh', name: 'Bangladesh', nativeName: 'বাংলাদেশ', iso2: 'BD', locale: 'bn', region: 'Asia',
    center: { latitude: 23.685, longitude: 90.3563 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A lush delta nation shaped by the Ganges, Brahmaputra and the monsoon.',
    cities: [
      { name: 'Dhaka', nativeName: 'ঢাকা', latitude: 23.8103, longitude: 90.4125, admin1: 'Dhaka', population: 16441920 },
      { name: 'Chattogram', nativeName: 'চট্টগ্রাম', latitude: 22.3412, longitude: 91.8137, admin1: 'Chattogram' },
      { name: 'Sylhet', nativeName: 'সিলেট', latitude: 24.8949, longitude: 91.8687, admin1: 'Sylhet' },
      { name: 'Rajshahi', nativeName: 'রাজশাহী', latitude: 24.3745, longitude: 88.6042, admin1: 'Rajshahi' },
      { name: 'Khulna', nativeName: 'খুলনা', latitude: 22.8204, longitude: 89.5502, admin1: 'Khulna' },
      { name: 'Barishal', nativeName: 'বরিশাল', latitude: 22.701, longitude: 90.3535, admin1: 'Barishal' },
    ],
  },
  {
    slug: 'india', name: 'India', nativeName: 'भारत', iso2: 'IN', locale: 'en', region: 'Asia',
    center: { latitude: 20.5937, longitude: 78.9629 },
    theme: { accent: '249 115 22', accent2: '37 99 235', deep: '20 83 45', glow: '234 179 8' },
    summary: 'A vast subcontinent of monsoons, mountain snow and tropical heat.',
    cities: [
      { name: 'Delhi', nativeName: 'दिल्ली', latitude: 28.6139, longitude: 77.209, admin1: 'Delhi', population: 16787941 },
      { name: 'Mumbai', nativeName: 'मुंबई', latitude: 19.076, longitude: 72.8777, admin1: 'Maharashtra' },
      { name: 'Bengaluru', nativeName: 'ಬೆಂಗಳೂರು', latitude: 12.9716, longitude: 77.5946, admin1: 'Karnataka' },
      { name: 'Chennai', nativeName: 'சென்னை', latitude: 13.0827, longitude: 80.2707, admin1: 'Tamil Nadu' },
      { name: 'Kolkata', nativeName: 'কলকাতা', latitude: 22.5726, longitude: 88.3639, admin1: 'West Bengal' },
      { name: 'Hyderabad', nativeName: 'హైదరాబాద్', latitude: 17.385, longitude: 78.4867, admin1: 'Telangana' },
    ],
  },
  {
    slug: 'pakistan', name: 'Pakistan', nativeName: 'پاکستان', iso2: 'PK', locale: 'en', region: 'Asia',
    center: { latitude: 30.3753, longitude: 69.3451 },
    theme: { accent: '22 163 74', accent2: '15 118 110', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A country of high peaks, dry plains and a strong summer monsoon.',
    cities: [
      { name: 'Karachi', nativeName: 'کراچی', latitude: 24.8607, longitude: 67.0011, admin1: 'Sindh' },
      { name: 'Lahore', nativeName: 'لاہور', latitude: 31.5204, longitude: 74.3587, admin1: 'Punjab' },
      { name: 'Islamabad', nativeName: 'اسلام آباد', latitude: 33.6844, longitude: 73.0479, admin1: 'Capital Territory' },
      { name: 'Faisalabad', latitude: 31.4504, longitude: 73.135, admin1: 'Punjab' },
      { name: 'Rawalpindi', latitude: 33.5651, longitude: 73.0169, admin1: 'Punjab' },
      { name: 'Multan', latitude: 30.1575, longitude: 71.5249, admin1: 'Punjab' },
    ],
  },
  {
    slug: 'sri-lanka', name: 'Sri Lanka', nativeName: 'ශ්‍රී ලංකාව', iso2: 'LK', locale: 'en', region: 'Asia',
    center: { latitude: 7.8731, longitude: 80.7718 },
    theme: { accent: '153 27 27', accent2: '234 179 8', deep: '69 10 10', glow: '253 224 71' },
    summary: 'A tropical island with two monsoons and remarkable climate variety.',
    cities: [
      { name: 'Colombo', nativeName: 'කොළඹ', latitude: 6.9271, longitude: 79.8612, admin1: 'Western Province' },
      { name: 'Kandy', nativeName: 'මහනුවර', latitude: 7.2906, longitude: 80.6337, admin1: 'Central Province' },
      { name: 'Galle', latitude: 6.0329, longitude: 80.2168, admin1: 'Southern Province' },
      { name: 'Jaffna', latitude: 9.6615, longitude: 80.0813, admin1: 'Northern Province' },
      { name: 'Negombo', latitude: 7.2232, longitude: 79.8428, admin1: 'Western Province' },
    ],
  },
  {
    slug: 'nepal', name: 'Nepal', nativeName: 'नेपाल', iso2: 'NP', locale: 'en', region: 'Asia',
    center: { latitude: 28.3949, longitude: 84.124 },
    theme: { accent: '220 38 38', accent2: '30 64 175', deep: '69 10 10', glow: '250 204 21' },
    summary: 'A Himalayan kingdom with climates ranging from tropical plains to snow peaks.',
    cities: [
      { name: 'Kathmandu', nativeName: 'काठमाडौं', latitude: 27.7172, longitude: 85.324, admin1: 'Bagmati' },
      { name: 'Pokhara', nativeName: 'पोखरा', latitude: 28.2096, longitude: 83.9856, admin1: 'Gandaki' },
      { name: 'Lalitpur', latitude: 27.6648, longitude: 85.325, admin1: 'Bagmati' },
      { name: 'Biratnagar', latitude: 26.4525, longitude: 87.2718, admin1: 'Koshi' },
      { name: 'Birgunj', latitude: 27.0289, longitude: 84.8613, admin1: 'Madhesh' },
    ],
  },
  {
    slug: 'china', name: 'China', nativeName: '中国', iso2: 'CN', locale: 'zh', region: 'Asia',
    center: { latitude: 35.8617, longitude: 104.1954 },
    theme: { accent: '220 38 38', accent2: '234 179 8', deep: '69 10 10', glow: '253 224 71' },
    summary: 'A vast land of high plateaus, humid coasts and stark continental winters.',
    cities: [
      { name: 'Beijing', nativeName: '北京', latitude: 39.9042, longitude: 116.4074, admin1: 'Beijing', population: 21540000 },
      { name: 'Shanghai', nativeName: '上海', latitude: 31.2304, longitude: 121.4737, admin1: 'Shanghai' },
      { name: 'Guangzhou', nativeName: '广州', latitude: 23.1291, longitude: 113.2644, admin1: 'Guangdong' },
      { name: 'Shenzhen', nativeName: '深圳', latitude: 22.5431, longitude: 114.0579, admin1: 'Guangdong' },
      { name: 'Chengdu', nativeName: '成都', latitude: 30.5728, longitude: 104.0668, admin1: 'Sichuan' },
      { name: 'Chongqing', nativeName: '重庆', latitude: 29.563, longitude: 106.5516, admin1: 'Chongqing' },
      { name: 'Wuhan', nativeName: '武汉', latitude: 30.5928, longitude: 114.3055, admin1: 'Hubei' },
    ],
  },
  {
    slug: 'japan', name: 'Japan', nativeName: '日本', iso2: 'JP', locale: 'ja', region: 'Asia',
    center: { latitude: 36.2048, longitude: 138.2529 },
    theme: { accent: '220 38 38', accent2: '244 63 94', deep: '69 10 10', glow: '254 226 226' },
    summary: 'An island archipelago with humid summers, snowy north and typhoon seasons.',
    cities: [
      { name: 'Tokyo', nativeName: '東京', latitude: 35.6762, longitude: 139.6503, admin1: 'Tokyo', population: 13960000 },
      { name: 'Osaka', nativeName: '大阪', latitude: 34.6937, longitude: 135.5023, admin1: 'Osaka' },
      { name: 'Kyoto', nativeName: '京都', latitude: 35.0116, longitude: 135.7681, admin1: 'Kyoto' },
      { name: 'Sapporo', nativeName: '札幌', latitude: 43.0618, longitude: 141.3545, admin1: 'Hokkaido' },
      { name: 'Fukuoka', nativeName: '福岡', latitude: 33.5904, longitude: 130.4017, admin1: 'Fukuoka' },
      { name: 'Yokohama', nativeName: '横浜', latitude: 35.4437, longitude: 139.638, admin1: 'Kanagawa' },
      { name: 'Nagoya', nativeName: '名古屋', latitude: 35.1815, longitude: 136.9066, admin1: 'Aichi' },
    ],
  },
  {
    slug: 'south-korea', name: 'South Korea', nativeName: '대한민국', iso2: 'KR', locale: 'en', region: 'Asia',
    center: { latitude: 35.9078, longitude: 127.7669 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A peninsula of hot humid summers, cold winters and fast-changing fronts.',
    cities: [
      { name: 'Seoul', nativeName: '서울', latitude: 37.5665, longitude: 126.978, admin1: 'Seoul', population: 9776000 },
      { name: 'Busan', nativeName: '부산', latitude: 35.1796, longitude: 129.0756, admin1: 'Busan' },
      { name: 'Incheon', nativeName: '인천', latitude: 37.4563, longitude: 126.7052, admin1: 'Incheon' },
      { name: 'Daegu', nativeName: '대구', latitude: 35.8714, longitude: 128.6014, admin1: 'Daegu' },
      { name: 'Daejeon', nativeName: '대전', latitude: 36.3504, longitude: 127.3845, admin1: 'Daejeon' },
      { name: 'Gwangju', nativeName: '광주', latitude: 35.1595, longitude: 126.8526, admin1: 'Gwangju' },
    ],
  },
  {
    slug: 'saudi-arabia', name: 'Saudi Arabia', nativeName: 'المملكة العربية السعودية', iso2: 'SA', locale: 'ar', region: 'Asia',
    center: { latitude: 23.8859, longitude: 45.0792 },
    theme: { accent: '16 185 129', accent2: '234 179 8', deep: '6 78 59', glow: '253 230 138' },
    summary: 'A desert peninsula of scorching plains and cooler highland cities.',
    cities: [
      { name: 'Riyadh', nativeName: 'الرياض', latitude: 24.7136, longitude: 46.6753, admin1: 'Riyadh', population: 7676000 },
      { name: 'Jeddah', nativeName: 'جدة', latitude: 21.4858, longitude: 39.1925, admin1: 'Makkah' },
      { name: 'Mecca', nativeName: 'مكة', latitude: 21.3891, longitude: 39.8579, admin1: 'Makkah' },
      { name: 'Medina', nativeName: 'المدينة', latitude: 24.5247, longitude: 39.5692, admin1: 'Medina' },
      { name: 'Dammam', nativeName: 'الدمام', latitude: 26.4344, longitude: 50.1033, admin1: 'Eastern Province' },
      { name: 'Abha', nativeName: 'أبها', latitude: 18.2164, longitude: 42.5053, admin1: 'Asir' },
    ],
  },
  {
    slug: 'united-arab-emirates', name: 'United Arab Emirates', nativeName: 'الإمارات العربية المتحدة', iso2: 'AE', locale: 'ar', region: 'Asia',
    center: { latitude: 23.4241, longitude: 53.8478 },
    theme: { accent: '21 128 61', accent2: '234 179 8', deep: '6 78 59', glow: '253 224 71' },
    summary: 'A hot arid federation where coastal humidity meets inland desert heat.',
    cities: [
      { name: 'Dubai', nativeName: 'دبي', latitude: 25.2048, longitude: 55.2708, admin1: 'Dubai' },
      { name: 'Abu Dhabi', nativeName: 'أبو ظبي', latitude: 24.4539, longitude: 54.3773, admin1: 'Abu Dhabi' },
      { name: 'Sharjah', nativeName: 'الشارقة', latitude: 25.3463, longitude: 55.4209, admin1: 'Sharjah' },
      { name: 'Al Ain', nativeName: 'العين', latitude: 24.0995, longitude: 55.8366, admin1: 'Abu Dhabi' },
      { name: 'Ajman', nativeName: 'عجمان', latitude: 25.4052, longitude: 55.5136, admin1: 'Ajman' },
    ],
  },
  {
    slug: 'qatar', name: 'Qatar', nativeName: 'قطر', iso2: 'QA', locale: 'ar', region: 'Asia',
    center: { latitude: 25.3548, longitude: 51.1839 },
    theme: { accent: '190 18 60', accent2: '20 184 166', deep: '80 7 36', glow: '250 204 21' },
    summary: 'A small desert peninsula with long, intensely hot summers.',
    cities: [
      { name: 'Doha', nativeName: 'الدوحة', latitude: 25.2854, longitude: 51.531, admin1: 'Doha' },
      { name: 'Al Rayyan', nativeName: 'الريان', latitude: 25.2897, longitude: 51.425, admin1: 'Al Rayyan' },
      { name: 'Al Khor', nativeName: 'الخور', latitude: 25.6722, longitude: 51.5487, admin1: 'Al Khor' },
      { name: 'Umm Salal', nativeName: 'أم صلال', latitude: 25.5863, longitude: 51.509, admin1: 'Umm Salal' },
      { name: 'Dukhan', nativeName: 'دخان', latitude: 25.4173, longitude: 50.7833, admin1: 'Al Sheehaniya' },
    ],
  },
  {
    slug: 'kuwait', name: 'Kuwait', nativeName: 'الكويت', iso2: 'KW', locale: 'ar', region: 'Asia',
    center: { latitude: 29.3117, longitude: 47.4818 },
    theme: { accent: '22 163 74', accent2: '15 118 110', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A low-lying Gulf state with desert heat and dusty summer winds.',
    cities: [
      { name: 'Kuwait City', nativeName: 'مدينة الكويت', latitude: 29.3759, longitude: 47.9774, admin1: 'Capital' },
      { name: 'Salmiya', nativeName: 'السالمية', latitude: 29.3367, longitude: 48.0725, admin1: 'Hawalli' },
      { name: 'Hawalli', nativeName: 'حولي', latitude: 29.32, longitude: 47.97, admin1: 'Hawalli' },
      { name: 'Al Jahra', nativeName: 'الجهراء', latitude: 29.1861, longitude: 47.6553, admin1: 'Al Jahra' },
      { name: 'Sabhiya', nativeName: 'الصبية', latitude: 29.65, longitude: 48.0167, admin1: 'Capital' },
    ],
  },
  {
    slug: 'oman', name: 'Oman', nativeName: 'عُمان', iso2: 'OM', locale: 'ar', region: 'Asia',
    center: { latitude: 21.4735, longitude: 55.9754 },
    theme: { accent: '220 38 38', accent2: '22 163 74', deep: '69 10 10', glow: '250 204 21' },
    summary: 'A rugged Arabian country of deserts, mountains and monsoon-fed Dhofar.',
    cities: [
      { name: 'Muscat', nativeName: 'مسقط', latitude: 23.588, longitude: 58.3829, admin1: 'Muscat' },
      { name: 'Salalah', nativeName: 'صلالة', latitude: 17.0195, longitude: 54.058, admin1: 'Dhofar' },
      { name: 'Sohar', nativeName: 'صحار', latitude: 24.3616, longitude: 56.7061, admin1: 'Al Batinah North' },
      { name: 'Buraimi', nativeName: 'البريمي', latitude: 24.25, longitude: 55.7667, admin1: 'Al Buraimi' },
      { name: 'Nizwa', nativeName: 'نزوى', latitude: 22.9364, longitude: 57.532, admin1: 'Ad Dakhiliyah' },
    ],
  },
  {
    slug: 'iraq', name: 'Iraq', nativeName: 'العراق', iso2: 'IQ', locale: 'ar', region: 'Asia',
    center: { latitude: 33.2232, longitude: 43.6793 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A land of hot river plains, mountain winters and dusty summer winds.',
    cities: [
      { name: 'Baghdad', nativeName: 'بغداد', latitude: 33.3152, longitude: 44.3661, admin1: 'Baghdad', population: 7180000 },
      { name: 'Basra', nativeName: 'البصرة', latitude: 30.5085, longitude: 47.7804, admin1: 'Basra' },
      { name: 'Erbil', nativeName: 'أربيل', latitude: 36.1911, longitude: 44.0092, admin1: 'Erbil' },
      { name: 'Mosul', nativeName: 'الموصل', latitude: 36.4069, longitude: 43.1425, admin1: 'Nineveh' },
      { name: 'Najaf', nativeName: 'النجف', latitude: 31.9938, longitude: 44.3253, admin1: 'Najaf' },
      { name: 'Karbala', nativeName: 'كربلاء', latitude: 32.6106, longitude: 44.0349, admin1: 'Karbala' },
    ],
  },
  {
    slug: 'iran', name: 'Iran', nativeName: 'ایران', iso2: 'IR', locale: 'en', region: 'Asia',
    center: { latitude: 32.4279, longitude: 53.688 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A high plateau framed by mountains, deserts and humid Caspian shores.',
    cities: [
      { name: 'Tehran', nativeName: 'تهران', latitude: 35.6892, longitude: 51.389, admin1: 'Tehran', population: 8700000 },
      { name: 'Mashhad', nativeName: 'مشهد', latitude: 36.3001, longitude: 59.6062, admin1: 'Razavi Khorasan' },
      { name: 'Isfahan', nativeName: 'اصفهان', latitude: 32.6572, longitude: 51.6772, admin1: 'Isfahan' },
      { name: 'Shiraz', nativeName: 'شیراز', latitude: 29.5918, longitude: 52.5837, admin1: 'Fars' },
      { name: 'Tabriz', nativeName: 'تبریز', latitude: 38.08, longitude: 46.2919, admin1: 'East Azerbaijan' },
      { name: 'Ahvaz', nativeName: 'اهواز', latitude: 31.3183, longitude: 48.6706, admin1: 'Khuzestan' },
    ],
  },
  {
    slug: 'turkey', name: 'Turkey', nativeName: 'Türkiye', iso2: 'TR', locale: 'en', region: 'Europe / Asia',
    center: { latitude: 38.9637, longitude: 35.2433 },
    theme: { accent: '220 38 38', accent2: '244 63 94', deep: '69 10 10', glow: '254 226 226' },
    summary: 'A bridge between continents with Mediterranean, continental and mountain climates.',
    cities: [
      { name: 'Istanbul', latitude: 41.0082, longitude: 28.9784, admin1: 'Istanbul', population: 15460000 },
      { name: 'Ankara', latitude: 39.9334, longitude: 32.8597, admin1: 'Ankara' },
      { name: 'Izmir', latitude: 38.4237, longitude: 27.1428, admin1: 'Izmir' },
      { name: 'Antalya', latitude: 36.9082, longitude: 30.6956, admin1: 'Antalya' },
      { name: 'Bursa', latitude: 40.1885, longitude: 29.061, admin1: 'Bursa' },
      { name: 'Adana', latitude: 37, longitude: 35.3213, admin1: 'Adana' },
    ],
  },
  {
    slug: 'kazakhstan', name: 'Kazakhstan', nativeName: 'Қазақстан', iso2: 'KZ', locale: 'en', region: 'Asia',
    center: { latitude: 48.0196, longitude: 66.9237 },
    theme: { accent: '14 116 144', accent2: '234 179 8', deep: '12 74 110', glow: '253 224 71' },
    summary: 'The worlds largest landlocked country, with steppes and sharp continental seasons.',
    cities: [
      { name: 'Almaty', latitude: 43.222, longitude: 76.8512, admin1: 'Almaty' },
      { name: 'Astana', latitude: 51.1694, longitude: 71.4491, admin1: 'Akmola' },
      { name: 'Shymkent', latitude: 42.3417, longitude: 69.2401, admin1: 'Turkistan' },
      { name: 'Karaganda', latitude: 49.8047, longitude: 73.1037, admin1: 'Karaganda' },
      { name: 'Aktobe', latitude: 50.2964, longitude: 57.1631, admin1: 'Aktobe' },
      { name: 'Atyrau', latitude: 47.0945, longitude: 51.9234, admin1: 'Atyrau' },
    ],
  },
  {
    slug: 'uzbekistan', name: 'Uzbekistan', nativeName: 'Oʻzbekiston', iso2: 'UZ', locale: 'en', region: 'Asia',
    center: { latitude: 41.3775, longitude: 64.2642 },
    theme: { accent: '14 116 144', accent2: '22 163 74', deep: '12 74 110', glow: '253 224 71' },
    summary: 'A Central Asian crossroads of arid deserts and irrigated oasis cities.',
    cities: [
      { name: 'Tashkent', latitude: 41.2995, longitude: 69.2401, admin1: 'Tashkent' },
      { name: 'Samarkand', latitude: 39.627, longitude: 66.975, admin1: 'Samarkand' },
      { name: 'Bukhara', latitude: 39.7272, longitude: 64.4209, admin1: 'Bukhara' },
      { name: 'Namangan', latitude: 40.9364, longitude: 71.634, admin1: 'Namangan' },
      { name: 'Andijan', latitude: 40.8155, longitude: 72.106, admin1: 'Andijan' },
    ],
  },
  {
    slug: 'taiwan', name: 'Taiwan', nativeName: '台灣', iso2: 'TW', locale: 'zh', region: 'Asia',
    center: { latitude: 23.6978, longitude: 120.9605 },
    theme: { accent: '220 38 38', accent2: '37 99 235', deep: '69 10 10', glow: '250 204 21' },
    summary: 'A mountainous subtropical island prone to summer typhoons.',
    cities: [
      { name: 'Taipei', nativeName: '臺北', latitude: 25.033, longitude: 121.5654, admin1: 'Taipei' },
      { name: 'New Taipei', nativeName: '新北', latitude: 25.0116, longitude: 121.4208, admin1: 'New Taipei' },
      { name: 'Kaohsiung', nativeName: '高雄', latitude: 22.6273, longitude: 120.3014, admin1: 'Kaohsiung' },
      { name: 'Taichung', nativeName: '臺中', latitude: 24.1477, longitude: 120.6736, admin1: 'Taichung' },
      { name: 'Tainan', nativeName: '臺南', latitude: 23.0004, longitude: 120.2141, admin1: 'Tainan' },
      { name: 'Taoyuan', nativeName: '桃園', latitude: 24.9936, longitude: 121.301, admin1: 'Taoyuan' },
    ],
  },
  {
    slug: 'indonesia', name: 'Indonesia', nativeName: 'Indonesia', iso2: 'ID', locale: 'en', region: 'Asia',
    center: { latitude: -2.5489, longitude: 118.0149 },
    theme: { accent: '220 38 38', accent2: '234 179 8', deep: '69 10 10', glow: '255 255 255' },
    summary: 'A vast equatorial archipelago of tropical rain and humid island air.',
    cities: [
      { name: 'Jakarta', latitude: -6.2088, longitude: 106.8456, admin1: 'Jakarta', population: 10562000 },
      { name: 'Surabaya', latitude: -7.2575, longitude: 112.7521, admin1: 'East Java' },
      { name: 'Bandung', latitude: -6.9175, longitude: 107.6191, admin1: 'West Java' },
      { name: 'Denpasar', latitude: -8.65, longitude: 115.2167, admin1: 'Bali' },
      { name: 'Yogyakarta', latitude: -7.7956, longitude: 110.3695, admin1: 'Yogyakarta' },
      { name: 'Medan', latitude: 3.5952, longitude: 98.6722, admin1: 'North Sumatra' },
      { name: 'Makassar', latitude: -5.1404, longitude: 119.4328, admin1: 'South Sulawesi' },
    ],
  },
  {
    slug: 'malaysia', name: 'Malaysia', nativeName: 'Malaysia', iso2: 'MY', locale: 'en', region: 'Asia',
    center: { latitude: 4.2105, longitude: 101.9758 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A humid Southeast Asian nation shaped by two monsoon systems.',
    cities: [
      { name: 'Kuala Lumpur', latitude: 3.139, longitude: 101.6869, admin1: 'Federal Territory' },
      { name: 'George Town', latitude: 5.4141, longitude: 100.3288, admin1: 'Penang' },
      { name: 'Johor Bahru', latitude: 1.4927, longitude: 103.7414, admin1: 'Johor' },
      { name: 'Kota Kinabalu', latitude: 5.9804, longitude: 116.0735, admin1: 'Sabah' },
      { name: 'Kuching', latitude: 1.5533, longitude: 110.3592, admin1: 'Sarawak' },
      { name: 'Shah Alam', latitude: 3.0733, longitude: 101.5185, admin1: 'Selangor' },
    ],
  },
  {
    slug: 'singapore', name: 'Singapore', nativeName: 'Singapore', iso2: 'SG', locale: 'en', region: 'Asia',
    center: { latitude: 1.3521, longitude: 103.8198 },
    theme: { accent: '225 29 72', accent2: '59 130 246', deep: '69 10 10', glow: '255 255 255' },
    summary: 'A compact equatorial city-state with year-round warmth and frequent showers.',
    cities: [
      { name: 'Singapore', latitude: 1.3521, longitude: 103.8198, admin1: 'Central Region', population: 5920000 },
      { name: 'Jurong East', latitude: 1.3335, longitude: 103.7397, admin1: 'West Region' },
      { name: 'Woodlands', latitude: 1.4368, longitude: 103.7857, admin1: 'North Region' },
      { name: 'Tampines', latitude: 1.3496, longitude: 103.9568, admin1: 'East Region' },
      { name: 'Bedok', latitude: 1.3245, longitude: 103.9297, admin1: 'East Region' },
    ],
  },
  {
    slug: 'thailand', name: 'Thailand', nativeName: 'ไทย', iso2: 'TH', locale: 'en', region: 'Asia',
    center: { latitude: 15.87, longitude: 100.9925 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A tropical kingdom with a distinct rainy, cool and hot season.',
    cities: [
      { name: 'Bangkok', nativeName: 'กรุงเทพมหานคร', latitude: 13.7563, longitude: 100.5018, admin1: 'Bangkok' },
      { name: 'Chiang Mai', latitude: 18.7883, longitude: 98.9853, admin1: 'Chiang Mai' },
      { name: 'Phuket', latitude: 7.8804, longitude: 98.3923, admin1: 'Phuket' },
      { name: 'Pattaya', latitude: 12.9236, longitude: 100.8825, admin1: 'Chonburi' },
      { name: 'Chiang Rai', latitude: 19.9105, longitude: 99.8406, admin1: 'Chiang Rai' },
      { name: 'Nakhon Ratchasima', latitude: 15.022, longitude: 102.08, admin1: 'Nakhon Ratchasima' },
    ],
  },
  {
    slug: 'vietnam', name: 'Vietnam', nativeName: 'Việt Nam', iso2: 'VN', locale: 'en', region: 'Asia',
    center: { latitude: 14.0583, longitude: 108.2772 },
    theme: { accent: '220 38 38', accent2: '250 204 21', deep: '69 10 10', glow: '253 224 71' },
    summary: 'A long coastal country with tropical south, monsoon centre and cool north.',
    cities: [
      { name: 'Hanoi', nativeName: 'Hà Nội', latitude: 21.0278, longitude: 105.8342, admin1: 'Hanoi' },
      { name: 'Ho Chi Minh City', nativeName: 'Thành phố Hồ Chí Minh', latitude: 10.8231, longitude: 106.6297, admin1: 'Ho Chi Minh City' },
      { name: 'Da Nang', nativeName: 'Đà Nẵng', latitude: 16.0544, longitude: 108.2022, admin1: 'Da Nang' },
      { name: 'Hue', nativeName: 'Huế', latitude: 16.4637, longitude: 107.381, admin1: 'Thua Thien Hue' },
      { name: 'Hai Phong', nativeName: 'Hải Phòng', latitude: 20.8449, longitude: 106.6881, admin1: 'Hai Phong' },
      { name: 'Can Tho', nativeName: 'Cần Thơ', latitude: 10.0309, longitude: 105.7891, admin1: 'Can Tho' },
    ],
  },
  {
    slug: 'philippines', name: 'Philippines', nativeName: 'Pilipinas', iso2: 'PH', locale: 'en', region: 'Asia',
    center: { latitude: 12.8797, longitude: 121.774 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A tropical island nation of humid air, monsoon rains and typhoons.',
    cities: [
      { name: 'Manila', latitude: 14.5995, longitude: 120.9842, admin1: 'Metro Manila' },
      { name: 'Quezon City', latitude: 14.676, longitude: 121.0437, admin1: 'Metro Manila' },
      { name: 'Cebu City', latitude: 10.3157, longitude: 123.8854, admin1: 'Cebu' },
      { name: 'Davao City', latitude: 7.1907, longitude: 125.4553, admin1: 'Davao del Sur' },
      { name: 'Baguio', latitude: 16.4023, longitude: 120.596, admin1: 'Benguet' },
      { name: 'Iloilo City', latitude: 10.7202, longitude: 122.5621, admin1: 'Iloilo' },
    ],
  },
  {
    slug: 'myanmar', name: 'Myanmar', nativeName: 'မြန်မာ', iso2: 'MM', locale: 'en', region: 'Asia',
    center: { latitude: 21.9162, longitude: 95.956 },
    theme: { accent: '234 179 8', accent2: '22 163 74', deep: '120 53 15', glow: '253 224 71' },
    summary: 'A monsoon-driven country of river deltas, dry central plains and highlands.',
    cities: [
      { name: 'Yangon', latitude: 16.8409, longitude: 96.1735, admin1: 'Yangon' },
      { name: 'Mandalay', latitude: 21.9588, longitude: 96.0891, admin1: 'Mandalay' },
      { name: 'Naypyidaw', latitude: 19.7633, longitude: 96.0785, admin1: 'Naypyidaw' },
      { name: 'Mawlamyine', latitude: 16.4918, longitude: 97.6258, admin1: 'Mon' },
      { name: 'Bago', latitude: 17.13, longitude: 96.46, admin1: 'Bago' },
    ],
  },
  {
    slug: 'egypt', name: 'Egypt', nativeName: 'مصر', iso2: 'EG', locale: 'ar', region: 'Africa',
    center: { latitude: 26.8206, longitude: 30.8025 },
    theme: { accent: '220 38 38', accent2: '234 179 8', deep: '69 10 10', glow: '253 224 71' },
    summary: 'A desert country centered on the Nile, with hot dry days and mild nights.',
    cities: [
      { name: 'Cairo', nativeName: 'القاهرة', latitude: 30.0444, longitude: 31.2357, admin1: 'Cairo', population: 9846000 },
      { name: 'Alexandria', nativeName: 'الإسكندرية', latitude: 31.2001, longitude: 29.9187, admin1: 'Alexandria' },
      { name: 'Giza', nativeName: 'الجيزة', latitude: 30.0131, longitude: 31.2089, admin1: 'Giza' },
      { name: 'Luxor', nativeName: 'الأقصر', latitude: 25.6872, longitude: 32.6396, admin1: 'Luxor' },
      { name: 'Aswan', nativeName: 'أسوان', latitude: 24.0889, longitude: 32.8998, admin1: 'Aswan' },
      { name: 'Port Said', nativeName: 'بورسعيد', latitude: 31.2653, longitude: 32.3019, admin1: 'Port Said' },
    ],
  },
  {
    slug: 'morocco', name: 'Morocco', nativeName: 'المغرب', iso2: 'MA', locale: 'ar', region: 'Africa',
    center: { latitude: 31.7917, longitude: -7.0926 },
    theme: { accent: '220 38 38', accent2: '22 163 74', deep: '69 10 10', glow: '250 204 21' },
    summary: 'A country of Atlantic coast, Atlas snow and Saharan heat.',
    cities: [
      { name: 'Casablanca', nativeName: 'الدار البيضاء', latitude: 33.5731, longitude: -7.5898, admin1: 'Casablanca-Settat' },
      { name: 'Rabat', nativeName: 'الرباط', latitude: 34.0209, longitude: -6.8416, admin1: 'Rabat-Sale-Kenitra' },
      { name: 'Marrakesh', nativeName: 'مراكش', latitude: 31.6295, longitude: -7.9811, admin1: 'Marrakesh-Safi' },
      { name: 'Fez', nativeName: 'فاس', latitude: 34.0181, longitude: -5.0078, admin1: 'Fes-Meknes' },
      { name: 'Tangier', nativeName: 'طنجة', latitude: 35.7595, longitude: -5.834, admin1: 'Tanger-Tetouan-Al Hoceima' },
      { name: 'Agadir', nativeName: 'أكادير', latitude: 30.4278, longitude: -9.5981, admin1: 'Souss-Massa' },
    ],
  },
  {
    slug: 'algeria', name: 'Algeria', nativeName: 'الجزائر', iso2: 'DZ', locale: 'ar', region: 'Africa',
    center: { latitude: 28.0339, longitude: 1.6596 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'Africas largest country, stretching from Mediterranean coast to deep Sahara.',
    cities: [
      { name: 'Algiers', nativeName: 'الجزائر', latitude: 36.7538, longitude: 3.0588, admin1: 'Algiers' },
      { name: 'Oran', nativeName: 'وهران', latitude: 35.697, longitude: -0.6337, admin1: 'Oran' },
      { name: 'Constantine', nativeName: 'قسنطينة', latitude: 36.365, longitude: 6.6147, admin1: 'Constantine' },
      { name: 'Annaba', nativeName: 'عنابة', latitude: 36.8992, longitude: 7.7518, admin1: 'Annaba' },
      { name: 'Tamanrasset', nativeName: 'تمنراست', latitude: 22.785, longitude: 5.5228, admin1: 'Tamanrasset' },
    ],
  },
  {
    slug: 'nigeria', name: 'Nigeria', nativeName: 'Nigeria', iso2: 'NG', locale: 'en', region: 'Africa',
    center: { latitude: 9.082, longitude: 8.6753 },
    theme: { accent: '22 163 74', accent2: '250 204 21', deep: '6 78 59', glow: '253 224 71' },
    summary: 'A populous West African country with humid coast and dry northern Sahel.',
    cities: [
      { name: 'Lagos', latitude: 6.5244, longitude: 3.3792, admin1: 'Lagos', population: 14862000 },
      { name: 'Abuja', latitude: 9.0765, longitude: 7.3986, admin1: 'Federal Capital Territory' },
      { name: 'Kano', latitude: 12.0022, longitude: 8.592, admin1: 'Kano' },
      { name: 'Ibadan', latitude: 7.3775, longitude: 3.947, admin1: 'Oyo' },
      { name: 'Port Harcourt', latitude: 4.8156, longitude: 7.0498, admin1: 'Rivers' },
      { name: 'Kaduna', latitude: 10.5222, longitude: 7.4383, admin1: 'Kaduna' },
    ],
  },
  {
    slug: 'ghana', name: 'Ghana', nativeName: 'Ghana', iso2: 'GH', locale: 'en', region: 'Africa',
    center: { latitude: 7.9465, longitude: -1.0232 },
    theme: { accent: '234 179 8', accent2: '22 163 74', deep: '120 53 15', glow: '253 224 71' },
    summary: 'A warm West African country with humid coast and a drier north.',
    cities: [
      { name: 'Accra', latitude: 5.6037, longitude: -0.187, admin1: 'Greater Accra', population: 2536000 },
      { name: 'Kumasi', latitude: 6.6885, longitude: -1.6244, admin1: 'Ashanti' },
      { name: 'Tamale', latitude: 9.4273, longitude: -0.9474, admin1: 'Northern' },
      { name: 'Takoradi', latitude: 4.9122, longitude: -1.7728, admin1: 'Western' },
      { name: 'Cape Coast', latitude: 5.1056, longitude: -1.2466, admin1: 'Central' },
    ],
  },
  {
    slug: 'senegal', name: 'Senegal', nativeName: 'Sénégal', iso2: 'SN', locale: 'en', region: 'Africa',
    center: { latitude: 14.7167, longitude: -17.4677 },
    theme: { accent: '22 163 74', accent2: '234 179 8', deep: '6 78 59', glow: '253 224 71' },
    summary: 'A Sahelian Atlantic country with a short rainy season and dry harmattan winds.',
    cities: [
      { name: 'Dakar', latitude: 14.7167, longitude: -17.4677, admin1: 'Dakar', population: 3080000 },
      { name: 'Thies', latitude: 14.7897, longitude: -16.9356, admin1: 'Thies' },
      { name: 'Saint-Louis', latitude: 16.0172, longitude: -16.5014, admin1: 'Saint-Louis' },
      { name: 'Kaolack', latitude: 14.1477, longitude: -16.0738, admin1: 'Kaolack' },
      { name: 'Ziguinchor', latitude: 12.5833, longitude: -16.27, admin1: 'Ziguinchor' },
    ],
  },
  {
    slug: 'cameroon', name: 'Cameroon', nativeName: 'Cameroun', iso2: 'CM', locale: 'en', region: 'Africa',
    center: { latitude: 5.6839, longitude: 9.3911 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A country of rainforest, savanna and the cool slopes of Mount Cameroon.',
    cities: [
      { name: 'Yaounde', nativeName: 'Yaoundé', latitude: 3.848, longitude: 11.5021, admin1: 'Centre' },
      { name: 'Douala', latitude: 4.0511, longitude: 9.7679, admin1: 'Littoral' },
      { name: 'Garoua', latitude: 9.303, longitude: 13.3983, admin1: 'North' },
      { name: 'Bamenda', latitude: 5.9598, longitude: 10.1489, admin1: 'Northwest' },
      { name: 'Maroua', latitude: 10.6042, longitude: 14.357, admin1: 'Far North' },
    ],
  },
  {
    slug: 'ethiopia', name: 'Ethiopia', nativeName: 'ኢትዮጵያ', iso2: 'ET', locale: 'en', region: 'Africa',
    center: { latitude: 8.9806, longitude: 38.7578 },
    theme: { accent: '22 163 74', accent2: '234 179 8', deep: '6 78 59', glow: '253 224 71' },
    summary: 'A highland nation with cool mountains, hot lowlands and seasonal rains.',
    cities: [
      { name: 'Addis Ababa', nativeName: 'አዲስ አበባ', latitude: 9.032, longitude: 38.7469, admin1: 'Addis Ababa', population: 3386000 },
      { name: 'Dire Dawa', latitude: 9.5949, longitude: 41.866, admin1: 'Dire Dawa' },
      { name: 'Hawassa', latitude: 7.0626, longitude: 38.4786, admin1: 'Sidama' },
      { name: 'Bahir Dar', latitude: 11.5996, longitude: 37.3761, admin1: 'Amhara' },
      { name: 'Mekelle', latitude: 13.4967, longitude: 39.4753, admin1: 'Tigray' },
      { name: 'Gondar', latitude: 12.6052, longitude: 37.4606, admin1: 'Amhara' },
    ],
  },
  {
    slug: 'kenya', name: 'Kenya', nativeName: 'Kenya', iso2: 'KE', locale: 'en', region: 'Africa',
    center: { latitude: -0.0236, longitude: 37.9062 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'An equatorial country of humid coast, cool highlands and dry northern plains.',
    cities: [
      { name: 'Nairobi', latitude: -1.2921, longitude: 36.8219, admin1: 'Nairobi', population: 4397000 },
      { name: 'Mombasa', latitude: -4.0435, longitude: 39.6682, admin1: 'Mombasa' },
      { name: 'Kisumu', latitude: -0.0917, longitude: 34.768, admin1: 'Kisumu' },
      { name: 'Nakuru', latitude: -0.3031, longitude: 36.08, admin1: 'Nakuru' },
      { name: 'Eldoret', latitude: 0.5143, longitude: 35.2698, admin1: 'Uasin Gishu' },
      { name: 'Thika', latitude: -1.0429, longitude: 37.069, admin1: 'Kiambu' },
    ],
  },
  {
    slug: 'uganda', name: 'Uganda', nativeName: 'Uganda', iso2: 'UG', locale: 'en', region: 'Africa',
    center: { latitude: 1.3733, longitude: 32.2903 },
    theme: { accent: '234 179 8', accent2: '220 38 38', deep: '120 53 15', glow: '253 224 71' },
    summary: 'A Great Lakes country with mild highland temperatures and two wet seasons.',
    cities: [
      { name: 'Kampala', latitude: 0.3476, longitude: 32.5825, admin1: 'Central', population: 1656000 },
      { name: 'Entebbe', latitude: 0.0484, longitude: 32.4634, admin1: 'Central' },
      { name: 'Jinja', latitude: 0.4244, longitude: 33.2042, admin1: 'Eastern' },
      { name: 'Mbale', latitude: 1.0653, longitude: 34.1755, admin1: 'Eastern' },
      { name: 'Mbarara', latitude: 0.6077, longitude: 30.6598, admin1: 'Western' },
    ],
  },
  {
    slug: 'tanzania', name: 'Tanzania', nativeName: 'Tanzania', iso2: 'TZ', locale: 'en', region: 'Africa',
    center: { latitude: -6.369, longitude: 34.8888 },
    theme: { accent: '30 64 175', accent2: '234 179 8', deep: '30 58 138', glow: '253 224 71' },
    summary: 'An East African country of humid coast, savanna and cool mountain slopes.',
    cities: [
      { name: 'Dar es Salaam', latitude: -6.7924, longitude: 39.2083, admin1: 'Dar es Salaam', population: 7159000 },
      { name: 'Dodoma', latitude: -6.163, longitude: 35.7516, admin1: 'Dodoma' },
      { name: 'Arusha', latitude: -3.3869, longitude: 36.683, admin1: 'Arusha' },
      { name: 'Mwanza', latitude: -2.5164, longitude: 32.9206, admin1: 'Mwanza' },
      { name: 'Zanzibar City', latitude: -6.1659, longitude: 39.2026, admin1: 'Zanzibar Urban' },
      { name: 'Mbeya', latitude: -8.9092, longitude: 33.4642, admin1: 'Mbeya' },
    ],
  },
  {
    slug: 'angola', name: 'Angola', nativeName: 'Angola', iso2: 'AO', locale: 'en', region: 'Africa',
    center: { latitude: -11.201, longitude: 17.8739 },
    theme: { accent: '220 38 38', accent2: '249 115 22', deep: '69 10 10', glow: '250 204 21' },
    summary: 'A southern African country with a cool coastal desert and warm interior.',
    cities: [
      { name: 'Luanda', latitude: -8.839, longitude: 13.2894, admin1: 'Luanda', population: 8676000 },
      { name: 'Huambo', latitude: -12.7767, longitude: 15.7431, admin1: 'Huambo' },
      { name: 'Lobito', latitude: -12.3486, longitude: 13.5899, admin1: 'Benguela' },
      { name: 'Benguela', latitude: -12.5833, longitude: 13.5417, admin1: 'Benguela' },
      { name: 'Namibe', latitude: -15.1979, longitude: 12.1532, admin1: 'Namibe' },
    ],
  },
  {
    slug: 'zambia', name: 'Zambia', nativeName: 'Zambia', iso2: 'ZM', locale: 'en', region: 'Africa',
    center: { latitude: -13.1339, longitude: 27.8493 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A landlocked country of plateaus, river valleys and a clear dry season.',
    cities: [
      { name: 'Lusaka', latitude: -15.3875, longitude: 28.3228, admin1: 'Lusaka', population: 1742000 },
      { name: 'Ndola', latitude: -12.972, longitude: 28.6376, admin1: 'Copperbelt' },
      { name: 'Kitwe', latitude: -12.8021, longitude: 28.2124, admin1: 'Copperbelt' },
      { name: 'Livingstone', latitude: -17.9554, longitude: 25.8582, admin1: 'Southern' },
      { name: 'Kabwe', latitude: -14.4526, longitude: 28.45, admin1: 'Central' },
    ],
  },
  {
    slug: 'zimbabwe', name: 'Zimbabwe', nativeName: 'Zimbabwe', iso2: 'ZW', locale: 'en', region: 'Africa',
    center: { latitude: -19.0154, longitude: 29.1499 },
    theme: { accent: '22 163 74', accent2: '234 179 8', deep: '6 78 59', glow: '253 224 71' },
    summary: 'A highveld country with warm summers, cool dry winters and thunderstorms.',
    cities: [
      { name: 'Harare', latitude: -17.8252, longitude: 31.0335, admin1: 'Harare', population: 1606000 },
      { name: 'Bulawayo', latitude: -20.2908, longitude: 28.5528, admin1: 'Bulawayo' },
      { name: 'Gweru', latitude: -19.4531, longitude: 29.8213, admin1: 'Midlands' },
      { name: 'Mutare', latitude: -18.9708, longitude: 32.674, admin1: 'Manicaland' },
      { name: 'Masvingo', latitude: -20.0687, longitude: 30.8172, admin1: 'Masvingo' },
    ],
  },
  {
    slug: 'mozambique', name: 'Mozambique', nativeName: 'Moçambique', iso2: 'MZ', locale: 'en', region: 'Africa',
    center: { latitude: -17.2694, longitude: 35.1229 },
    theme: { accent: '220 38 38', accent2: '22 163 74', deep: '69 10 10', glow: '250 204 21' },
    summary: 'A long Indian Ocean coast exposed to tropical cyclones and humid summers.',
    cities: [
      { name: 'Maputo', latitude: -25.9692, longitude: 32.5732, admin1: 'Maputo', population: 1134000 },
      { name: 'Matola', latitude: -25.9357, longitude: 32.4607, admin1: 'Maputo Province' },
      { name: 'Nampula', latitude: -15.1165, longitude: 39.2681, admin1: 'Nampula' },
      { name: 'Beira', latitude: -19.835, longitude: 34.8448, admin1: 'Sofala' },
      { name: 'Quelimane', latitude: -17.8794, longitude: 36.8892, admin1: 'Zambezia' },
    ],
  },
  {
    slug: 'south-africa', name: 'South Africa', nativeName: 'South Africa', iso2: 'ZA', locale: 'en', region: 'Africa',
    center: { latitude: -30.5595, longitude: 22.9375 },
    theme: { accent: '22 163 74', accent2: '234 179 8', deep: '6 78 59', glow: '56 189 248' },
    summary: 'A country of dramatic coasts, dry interiors and mountain winter snow.',
    cities: [
      { name: 'Johannesburg', latitude: -26.2041, longitude: 28.0473, admin1: 'Gauteng', population: 5635000 },
      { name: 'Cape Town', latitude: -33.9249, longitude: 18.4241, admin1: 'Western Cape' },
      { name: 'Durban', latitude: -29.8587, longitude: 31.0218, admin1: 'KwaZulu-Natal' },
      { name: 'Pretoria', latitude: -25.7479, longitude: 28.2293, admin1: 'Gauteng' },
      { name: 'Gqeberha', latitude: -33.9608, longitude: 25.6022, admin1: 'Eastern Cape' },
      { name: 'Bloemfontein', latitude: -29.0852, longitude: 26.1596, admin1: 'Free State' },
      { name: 'Nelspruit', latitude: -25.4754, longitude: 30.9694, admin1: 'Mpumalanga' },
    ],
  },
  {
    slug: 'united-kingdom', name: 'United Kingdom', nativeName: 'United Kingdom', iso2: 'GB', locale: 'en', region: 'Europe',
    center: { latitude: 55.3781, longitude: -3.436 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A maritime island nation of changeable skies, mild coasts and upland chill.',
    cities: [
      { name: 'London', latitude: 51.5072, longitude: -0.1276, admin1: 'England', population: 8799800 },
      { name: 'Manchester', latitude: 53.4808, longitude: -2.2426, admin1: 'England' },
      { name: 'Edinburgh', latitude: 55.9533, longitude: -3.1883, admin1: 'Scotland' },
      { name: 'Birmingham', latitude: 52.4862, longitude: -1.8904, admin1: 'England' },
      { name: 'Glasgow', latitude: 55.8642, longitude: -4.2518, admin1: 'Scotland' },
      { name: 'Bristol', latitude: 51.4545, longitude: -2.5879, admin1: 'England' },
      { name: 'Leeds', latitude: 53.8008, longitude: -1.5491, admin1: 'England' },
    ],
  },
  {
    slug: 'ireland', name: 'Ireland', nativeName: 'Éire', iso2: 'IE', locale: 'en', region: 'Europe',
    center: { latitude: 53.4129, longitude: -8.2439 },
    theme: { accent: '22 163 74', accent2: '234 179 8', deep: '6 78 59', glow: '253 224 71' },
    summary: 'A green Atlantic island with mild, wet and frequently changing weather.',
    cities: [
      { name: 'Dublin', nativeName: 'Baile Átha Cliath', latitude: 53.3498, longitude: -6.2603, admin1: 'Leinster' },
      { name: 'Cork', nativeName: 'Corcaigh', latitude: 51.8985, longitude: -8.4756, admin1: 'Munster' },
      { name: 'Galway', nativeName: 'Gaillimh', latitude: 53.2707, longitude: -9.0568, admin1: 'Connacht' },
      { name: 'Limerick', nativeName: 'Luimneach', latitude: 52.6638, longitude: -8.6267, admin1: 'Munster' },
      { name: 'Waterford', nativeName: 'Port Láirge', latitude: 52.2619, longitude: -7.1146, admin1: 'Munster' },
    ],
  },
  {
    slug: 'france', name: 'France', nativeName: 'France', iso2: 'FR', locale: 'fr', region: 'Europe',
    center: { latitude: 46.2276, longitude: 2.2137 },
    theme: { accent: '59 130 246', accent2: '220 38 38', deep: '30 58 138', glow: '255 255 255' },
    summary: 'A country of Atlantic rain, Mediterranean sun and crisp alpine winters.',
    cities: [
      { name: 'Paris', latitude: 48.8566, longitude: 2.3522, admin1: 'Île-de-France', population: 2103000 },
      { name: 'Lyon', latitude: 45.764, longitude: 4.8357, admin1: 'Auvergne-Rhone-Alpes' },
      { name: 'Marseille', latitude: 43.2965, longitude: 5.3698, admin1: 'Provence-Alpes-Cote dAzur' },
      { name: 'Nice', latitude: 43.7102, longitude: 7.262, admin1: 'Provence-Alpes-Cote dAzur' },
      { name: 'Toulouse', latitude: 43.6047, longitude: 1.4442, admin1: 'Occitanie' },
      { name: 'Bordeaux', latitude: 44.8378, longitude: -0.5792, admin1: 'Nouvelle-Aquitaine' },
      { name: 'Lille', latitude: 50.6292, longitude: 3.0573, admin1: 'Hauts-de-France' },
    ],
  },
  {
    slug: 'germany', name: 'Germany', nativeName: 'Deutschland', iso2: 'DE', locale: 'de', region: 'Europe',
    center: { latitude: 51.1657, longitude: 10.4515 },
    theme: { accent: '234 179 8', accent2: '220 38 38', deep: '120 53 15', glow: '253 224 71' },
    summary: 'A temperate central European country with distinct seasons and coastal wind.',
    cities: [
      { name: 'Berlin', latitude: 52.52, longitude: 13.405, admin1: 'Berlin', population: 3677000 },
      { name: 'Munich', nativeName: 'München', latitude: 48.1351, longitude: 11.582, admin1: 'Bavaria' },
      { name: 'Hamburg', latitude: 53.5511, longitude: 9.9937, admin1: 'Hamburg' },
      { name: 'Frankfurt', latitude: 50.1109, longitude: 8.6821, admin1: 'Hesse' },
      { name: 'Cologne', nativeName: 'Köln', latitude: 50.9375, longitude: 6.9603, admin1: 'North Rhine-Westphalia' },
      { name: 'Stuttgart', latitude: 48.7758, longitude: 9.1829, admin1: 'Baden-Wurttemberg' },
    ],
  },
  {
    slug: 'spain', name: 'Spain', nativeName: 'España', iso2: 'ES', locale: 'es', region: 'Europe',
    center: { latitude: 40.4637, longitude: -3.7492 },
    theme: { accent: '220 38 38', accent2: '234 179 8', deep: '69 10 10', glow: '253 224 71' },
    summary: 'A sunny peninsula with dry plateaus, wet north and warm island coasts.',
    cities: [
      { name: 'Madrid', latitude: 40.4168, longitude: -3.7038, admin1: 'Madrid', population: 3223000 },
      { name: 'Barcelona', latitude: 41.3874, longitude: 2.1686, admin1: 'Catalonia' },
      { name: 'Valencia', latitude: 39.4699, longitude: -0.3763, admin1: 'Valencia' },
      { name: 'Seville', nativeName: 'Sevilla', latitude: 37.3891, longitude: -5.9845, admin1: 'Andalusia' },
      { name: 'Malaga', nativeName: 'Málaga', latitude: 36.7213, longitude: -4.4214, admin1: 'Andalusia' },
      { name: 'Zaragoza', latitude: 41.6488, longitude: -0.8891, admin1: 'Aragon' },
      { name: 'Bilbao', latitude: 43.263, longitude: -2.935, admin1: 'Basque Country' },
    ],
  },
  {
    slug: 'portugal', name: 'Portugal', nativeName: 'Portugal', iso2: 'PT', locale: 'pt', region: 'Europe',
    center: { latitude: 39.3999, longitude: -8.2245 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'An Atlantic country of mild wet winters, warm summers and ocean winds.',
    cities: [
      { name: 'Lisbon', nativeName: 'Lisboa', latitude: 38.7223, longitude: -9.1393, admin1: 'Lisbon', population: 545000 },
      { name: 'Porto', latitude: 41.1579, longitude: -8.6291, admin1: 'Porto' },
      { name: 'Braga', latitude: 41.5454, longitude: -8.4265, admin1: 'Braga' },
      { name: 'Coimbra', latitude: 40.2033, longitude: -8.4103, admin1: 'Coimbra' },
      { name: 'Faro', latitude: 37.0194, longitude: -7.9304, admin1: 'Algarve' },
      { name: 'Setubal', nativeName: 'Setúbal', latitude: 38.5244, longitude: -8.8882, admin1: 'Setubal' },
    ],
  },
  {
    slug: 'italy', name: 'Italy', nativeName: 'Italia', iso2: 'IT', locale: 'en', region: 'Europe',
    center: { latitude: 41.8719, longitude: 12.5674 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A Mediterranean peninsula with hot south, alpine north and changeable spring.',
    cities: [
      { name: 'Rome', nativeName: 'Roma', latitude: 41.9028, longitude: 12.4964, admin1: 'Lazio', population: 2748000 },
      { name: 'Milan', nativeName: 'Milano', latitude: 45.4642, longitude: 9.19, admin1: 'Lombardy' },
      { name: 'Naples', nativeName: 'Napoli', latitude: 40.8518, longitude: 14.2681, admin1: 'Campania' },
      { name: 'Florence', nativeName: 'Firenze', latitude: 43.7696, longitude: 11.2558, admin1: 'Tuscany' },
      { name: 'Venice', nativeName: 'Venezia', latitude: 45.4408, longitude: 12.3155, admin1: 'Veneto' },
      { name: 'Turin', nativeName: 'Torino', latitude: 45.0703, longitude: 7.6869, admin1: 'Piedmont' },
      { name: 'Palermo', latitude: 38.1157, longitude: 13.3615, admin1: 'Sicily' },
    ],
  },
  {
    slug: 'netherlands', name: 'Netherlands', nativeName: 'Nederland', iso2: 'NL', locale: 'en', region: 'Europe',
    center: { latitude: 52.1326, longitude: 5.2913 },
    theme: { accent: '249 115 22', accent2: '37 99 235', deep: '154 52 18', glow: '250 204 21' },
    summary: 'A low-lying delta country with maritime winds and frequent rain.',
    cities: [
      { name: 'Amsterdam', latitude: 52.3676, longitude: 4.9041, admin1: 'North Holland', population: 872000 },
      { name: 'Rotterdam', latitude: 51.9244, longitude: 4.4777, admin1: 'South Holland' },
      { name: 'The Hague', nativeName: 'Den Haag', latitude: 52.0705, longitude: 4.3007, admin1: 'South Holland' },
      { name: 'Utrecht', latitude: 52.0907, longitude: 5.1214, admin1: 'Utrecht' },
      { name: 'Eindhoven', latitude: 51.4416, longitude: 5.4697, admin1: 'North Brabant' },
      { name: 'Groningen', latitude: 53.2194, longitude: 6.5665, admin1: 'Groningen' },
    ],
  },
  {
    slug: 'belgium', name: 'Belgium', nativeName: 'België', iso2: 'BE', locale: 'en', region: 'Europe',
    center: { latitude: 50.8503, longitude: 4.3517 },
    theme: { accent: '249 115 22', accent2: '37 99 235', deep: '15 23 42', glow: '250 204 21' },
    summary: 'A compact maritime country with mild, damp and often cloudy weather.',
    cities: [
      { name: 'Brussels', nativeName: 'Brussel', latitude: 50.8503, longitude: 4.3517, admin1: 'Brussels-Capital' },
      { name: 'Antwerp', nativeName: 'Antwerpen', latitude: 51.2194, longitude: 4.4025, admin1: 'Antwerp' },
      { name: 'Ghent', nativeName: 'Gent', latitude: 51.0543, longitude: 3.7174, admin1: 'East Flanders' },
      { name: 'Liege', nativeName: 'Liège', latitude: 50.6292, longitude: 5.5797, admin1: 'Liege' },
      { name: 'Bruges', nativeName: 'Brugge', latitude: 51.2093, longitude: 3.2247, admin1: 'West Flanders' },
    ],
  },
  {
    slug: 'switzerland', name: 'Switzerland', nativeName: 'Schweiz', iso2: 'CH', locale: 'en', region: 'Europe',
    center: { latitude: 46.8182, longitude: 8.2275 },
    theme: { accent: '220 38 38', accent2: '244 63 94', deep: '69 10 10', glow: '254 226 226' },
    summary: 'An alpine country with sharp elevation contrasts and snowy winters.',
    cities: [
      { name: 'Zurich', nativeName: 'Zürich', latitude: 47.3769, longitude: 8.5417, admin1: 'Zurich' },
      { name: 'Geneva', nativeName: 'Genève', latitude: 46.2044, longitude: 6.1432, admin1: 'Geneva' },
      { name: 'Basel', latitude: 47.5596, longitude: 7.5886, admin1: 'Basel-Stadt' },
      { name: 'Bern', latitude: 46.948, longitude: 7.4474, admin1: 'Bern' },
      { name: 'Lausanne', latitude: 46.5197, longitude: 6.6323, admin1: 'Vaud' },
      { name: 'Lucerne', nativeName: 'Luzern', latitude: 47.0502, longitude: 8.3093, admin1: 'Lucerne' },
    ],
  },
  {
    slug: 'austria', name: 'Austria', nativeName: 'Österreich', iso2: 'AT', locale: 'en', region: 'Europe',
    center: { latitude: 47.5162, longitude: 14.5501 },
    theme: { accent: '225 29 72', accent2: '250 204 21', deep: '69 10 10', glow: '255 255 255' },
    summary: 'A mountainous central European country with cold winters and mild summers.',
    cities: [
      { name: 'Vienna', nativeName: 'Wien', latitude: 48.2082, longitude: 16.3738, admin1: 'Vienna', population: 1897000 },
      { name: 'Salzburg', latitude: 47.8095, longitude: 13.055, admin1: 'Salzburg' },
      { name: 'Graz', latitude: 47.0707, longitude: 15.4395, admin1: 'Styria' },
      { name: 'Innsbruck', latitude: 47.2692, longitude: 11.4041, admin1: 'Tyrol' },
      { name: 'Linz', latitude: 48.3069, longitude: 14.2858, admin1: 'Upper Austria' },
    ],
  },
  {
    slug: 'poland', name: 'Poland', nativeName: 'Polska', iso2: 'PL', locale: 'en', region: 'Europe',
    center: { latitude: 51.9194, longitude: 19.1451 },
    theme: { accent: '225 29 72', accent2: '59 130 246', deep: '69 10 10', glow: '255 255 255' },
    summary: 'A central European plain with warm summers, frosty winters and coastal wind.',
    cities: [
      { name: 'Warsaw', nativeName: 'Warszawa', latitude: 52.2297, longitude: 21.0122, admin1: 'Masovia', population: 1790000 },
      { name: 'Krakow', nativeName: 'Kraków', latitude: 50.0647, longitude: 19.945, admin1: 'Lesser Poland' },
      { name: 'Gdansk', nativeName: 'Gdańsk', latitude: 54.352, longitude: 18.6466, admin1: 'Pomerania' },
      { name: 'Wroclaw', nativeName: 'Wrocław', latitude: 51.1079, longitude: 17.0385, admin1: 'Lower Silesia' },
      { name: 'Poznan', nativeName: 'Poznań', latitude: 52.4064, longitude: 16.9252, admin1: 'Greater Poland' },
      { name: 'Lodz', nativeName: 'Łódź', latitude: 51.7727, longitude: 19.3798, admin1: 'Lodz' },
    ],
  },
  {
    slug: 'ukraine', name: 'Ukraine', nativeName: 'Україна', iso2: 'UA', locale: 'en', region: 'Europe',
    center: { latitude: 48.3794, longitude: 31.1656 },
    theme: { accent: '37 99 235', accent2: '234 179 8', deep: '30 58 138', glow: '253 224 71' },
    summary: 'A broad East European plain with continental seasons and a mild south.',
    cities: [
      { name: 'Kyiv', nativeName: 'Київ', latitude: 50.4501, longitude: 30.5234, admin1: 'Kyiv', population: 2884000 },
      { name: 'Kharkiv', nativeName: 'Харків', latitude: 49.9935, longitude: 36.2304, admin1: 'Kharkiv' },
      { name: 'Odesa', nativeName: 'Одеса', latitude: 46.4825, longitude: 30.7233, admin1: 'Odesa' },
      { name: 'Dnipro', nativeName: 'Дніпро', latitude: 48.4647, longitude: 35.0462, admin1: 'Dnipropetrovsk' },
      { name: 'Lviv', nativeName: 'Львів', latitude: 49.8397, longitude: 24.0297, admin1: 'Lviv' },
      { name: 'Zaporizhzhia', nativeName: 'Запоріжжя', latitude: 47.8388, longitude: 35.1396, admin1: 'Zaporizhzhia' },
    ],
  },
  {
    slug: 'russia', name: 'Russia', nativeName: 'Россия', iso2: 'RU', locale: 'en', region: 'Europe / Asia',
    center: { latitude: 61.524, longitude: 105.3188 },
    theme: { accent: '220 38 38', accent2: '37 99 235', deep: '69 10 10', glow: '250 204 21' },
    summary: 'The largest country on Earth, spanning frozen north and warm southern steppes.',
    cities: [
      { name: 'Moscow', nativeName: 'Москва', latitude: 55.7558, longitude: 37.6173, admin1: 'Moscow', population: 12500000 },
      { name: 'Saint Petersburg', nativeName: 'Санкт-Петербург', latitude: 59.9311, longitude: 30.3609, admin1: 'Leningrad' },
      { name: 'Novosibirsk', nativeName: 'Новосибирск', latitude: 55.0084, longitude: 82.9357, admin1: 'Novosibirsk' },
      { name: 'Yekaterinburg', nativeName: 'Екатеринбург', latitude: 56.8389, longitude: 60.6057, admin1: 'Sverdlovsk' },
      { name: 'Kazan', nativeName: 'Казань', latitude: 55.7963, longitude: 49.1064, admin1: 'Tatarstan' },
      { name: 'Sochi', nativeName: 'Сочи', latitude: 43.6028, longitude: 39.7342, admin1: 'Krasnodar' },
      { name: 'Vladivostok', nativeName: 'Владивосток', latitude: 43.1155, longitude: 131.8855, admin1: 'Primorsky' },
    ],
  },
  {
    slug: 'sweden', name: 'Sweden', nativeName: 'Sverige', iso2: 'SE', locale: 'en', region: 'Europe',
    center: { latitude: 60.1282, longitude: 18.6435 },
    theme: { accent: '37 99 235', accent2: '234 179 8', deep: '30 58 138', glow: '253 224 71' },
    summary: 'A Nordic country of long cold winters, mild summers and coastal snow.',
    cities: [
      { name: 'Stockholm', latitude: 59.3293, longitude: 18.0686, admin1: 'Stockholm', population: 975000 },
      { name: 'Gothenburg', nativeName: 'Göteborg', latitude: 57.7089, longitude: 11.9746, admin1: 'Vastra Gotaland' },
      { name: 'Malmo', nativeName: 'Malmö', latitude: 55.605, longitude: 13.0038, admin1: 'Skane' },
      { name: 'Uppsala', latitude: 59.8586, longitude: 17.6389, admin1: 'Uppsala' },
      { name: 'Vasteras', nativeName: 'Västerås', latitude: 59.6099, longitude: 16.5448, admin1: 'Vastmanland' },
      { name: 'Orebro', nativeName: 'Örebro', latitude: 59.2741, longitude: 15.2066, admin1: 'Orebro' },
    ],
  },
  {
    slug: 'norway', name: 'Norway', nativeName: 'Norge', iso2: 'NO', locale: 'en', region: 'Europe',
    center: { latitude: 61.524, longitude: 9.1054 },
    theme: { accent: '220 38 38', accent2: '37 99 235', deep: '69 10 10', glow: '250 204 21' },
    summary: 'A rugged Nordic coast with mild Atlantic west and cold Arctic north.',
    cities: [
      { name: 'Oslo', latitude: 59.9139, longitude: 10.7522, admin1: 'Oslo', population: 697000 },
      { name: 'Bergen', latitude: 60.3913, longitude: 5.3221, admin1: 'Vestland' },
      { name: 'Trondheim', latitude: 63.4305, longitude: 10.3951, admin1: 'Trondelag' },
      { name: 'Stavanger', latitude: 58.97, longitude: 5.7331, admin1: 'Rogaland' },
      { name: 'Tromso', nativeName: 'Tromsø', latitude: 69.6492, longitude: 18.9553, admin1: 'Troms' },
      { name: 'Kristiansand', latitude: 58.1467, longitude: 7.9956, admin1: 'Agder' },
    ],
  },
  {
    slug: 'denmark', name: 'Denmark', nativeName: 'Danmark', iso2: 'DK', locale: 'en', region: 'Europe',
    center: { latitude: 56.2639, longitude: 9.5018 },
    theme: { accent: '225 29 72', accent2: '250 204 21', deep: '69 10 10', glow: '255 255 255' },
    summary: 'A low-lying Nordic country of wind, rain and mild maritime seasons.',
    cities: [
      { name: 'Copenhagen', nativeName: 'København', latitude: 55.6761, longitude: 12.5683, admin1: 'Capital', population: 644000 },
      { name: 'Aarhus', latitude: 56.1629, longitude: 10.2039, admin1: 'Central Denmark' },
      { name: 'Odense', latitude: 55.4038, longitude: 10.4024, admin1: 'South Denmark' },
      { name: 'Aalborg', latitude: 57.0488, longitude: 9.9217, admin1: 'North Denmark' },
      { name: 'Esbjerg', latitude: 55.476, longitude: 8.4581, admin1: 'South Denmark' },
    ],
  },
  {
    slug: 'finland', name: 'Finland', nativeName: 'Suomi', iso2: 'FI', locale: 'en', region: 'Europe',
    center: { latitude: 61.9241, longitude: 25.7482 },
    theme: { accent: '59 130 246', accent2: '250 204 21', deep: '30 58 138', glow: '255 255 255' },
    summary: 'A northern land of forests, lakes, long winters and brief warm summers.',
    cities: [
      { name: 'Helsinki', latitude: 60.1699, longitude: 24.9384, admin1: 'Uusimaa', population: 656000 },
      { name: 'Tampere', latitude: 61.4978, longitude: 23.761, admin1: 'Pirkanmaa' },
      { name: 'Turku', latitude: 60.4518, longitude: 22.2666, admin1: 'Southwest Finland' },
      { name: 'Oulu', latitude: 65.0121, longitude: 25.4651, admin1: 'North Ostrobothnia' },
      { name: 'Espoo', latitude: 60.2055, longitude: 24.6559, admin1: 'Uusimaa' },
      { name: 'Vantaa', latitude: 60.2934, longitude: 25.0378, admin1: 'Uusimaa' },
    ],
  },
  {
    slug: 'greece', name: 'Greece', nativeName: 'Ελλάδα', iso2: 'GR', locale: 'en', region: 'Europe',
    center: { latitude: 39.0742, longitude: 21.8243 },
    theme: { accent: '59 130 246', accent2: '250 204 21', deep: '30 58 138', glow: '255 255 255' },
    summary: 'A sunlit Mediterranean country with hot dry summers and wetter hills.',
    cities: [
      { name: 'Athens', nativeName: 'Αθήνα', latitude: 37.9838, longitude: 23.7275, admin1: 'Attica', population: 664000 },
      { name: 'Thessaloniki', nativeName: 'Θεσσαλονίκη', latitude: 40.6401, longitude: 22.9444, admin1: 'Central Macedonia' },
      { name: 'Patras', nativeName: 'Πάτρα', latitude: 38.2466, longitude: 21.7346, admin1: 'Western Greece' },
      { name: 'Heraklion', nativeName: 'Ηράκλειο', latitude: 35.3387, longitude: 25.1442, admin1: 'Crete' },
      { name: 'Larissa', nativeName: 'Λάρισα', latitude: 39.6391, longitude: 22.418, admin1: 'Thessaly' },
      { name: 'Rhodes', nativeName: 'Ρόδος', latitude: 36.434, longitude: 28.2178, admin1: 'South Aegean' },
    ],
  },
  {
    slug: 'united-states', name: 'United States', nativeName: 'United States', iso2: 'US', locale: 'en', region: 'North America',
    center: { latitude: 37.0902, longitude: -95.7129 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A continental country spanning arctic cold, desert heat and hurricane coasts.',
    cities: [
      { name: 'New York', latitude: 40.7128, longitude: -74.006, admin1: 'New York', population: 8336000 },
      { name: 'Los Angeles', latitude: 34.0522, longitude: -118.2437, admin1: 'California' },
      { name: 'Chicago', latitude: 41.8781, longitude: -87.6298, admin1: 'Illinois' },
      { name: 'Houston', latitude: 29.7604, longitude: -95.3698, admin1: 'Texas' },
      { name: 'Miami', latitude: 25.7617, longitude: -80.1918, admin1: 'Florida' },
      { name: 'San Francisco', latitude: 37.7749, longitude: -122.4194, admin1: 'California' },
      { name: 'Seattle', latitude: 47.6062, longitude: -122.3321, admin1: 'Washington' },
      { name: 'Washington, D.C.', latitude: 38.9072, longitude: -77.0369, admin1: 'District of Columbia' },
    ],
  },
  {
    slug: 'canada', name: 'Canada', nativeName: 'Canada', iso2: 'CA', locale: 'en', region: 'North America',
    center: { latitude: 56.1304, longitude: -106.3468 },
    theme: { accent: '225 29 72', accent2: '37 99 235', deep: '69 10 10', glow: '255 255 255' },
    summary: 'A vast northern country of long winters, mild coasts and prairie extremes.',
    cities: [
      { name: 'Toronto', latitude: 43.6532, longitude: -79.3832, admin1: 'Ontario', population: 2794000 },
      { name: 'Vancouver', latitude: 49.2827, longitude: -123.1207, admin1: 'British Columbia' },
      { name: 'Montreal', nativeName: 'Montréal', latitude: 45.5019, longitude: -73.5674, admin1: 'Quebec' },
      { name: 'Calgary', latitude: 51.0447, longitude: -114.0719, admin1: 'Alberta' },
      { name: 'Ottawa', latitude: 45.4215, longitude: -75.6972, admin1: 'Ontario' },
      { name: 'Edmonton', latitude: 53.5461, longitude: -113.4938, admin1: 'Alberta' },
      { name: 'Winnipeg', latitude: 49.8951, longitude: -97.1384, admin1: 'Manitoba' },
    ],
  },
  {
    slug: 'mexico', name: 'Mexico', nativeName: 'México', iso2: 'MX', locale: 'es', region: 'North America',
    center: { latitude: 23.6345, longitude: -102.5528 },
    theme: { accent: '22 163 74', accent2: '220 38 38', deep: '6 78 59', glow: '250 204 21' },
    summary: 'A country of high plateau mildness, tropical south and dry northern deserts.',
    cities: [
      { name: 'Mexico City', nativeName: 'Ciudad de México', latitude: 19.4326, longitude: -99.1332, admin1: 'Mexico City', population: 9209000 },
      { name: 'Guadalajara', latitude: 20.6597, longitude: -103.3496, admin1: 'Jalisco' },
      { name: 'Monterrey', latitude: 25.6866, longitude: -100.3161, admin1: 'Nuevo Leon' },
      { name: 'Puebla', latitude: 19.0414, longitude: -98.2063, admin1: 'Puebla' },
      { name: 'Tijuana', latitude: 32.5149, longitude: -117.0382, admin1: 'Baja California' },
      { name: 'Leon', nativeName: 'León', latitude: 21.1619, longitude: -101.8515, admin1: 'Guanajuato' },
    ],
  },
  {
    slug: 'cuba', name: 'Cuba', nativeName: 'Cuba', iso2: 'CU', locale: 'en', region: 'North America',
    center: { latitude: 21.5218, longitude: -77.7812 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A Caribbean island of warm trade winds, wet summers and hurricane risk.',
    cities: [
      { name: 'Havana', nativeName: 'La Habana', latitude: 23.1136, longitude: -82.3666, admin1: 'Havana', population: 2130000 },
      { name: 'Santiago de Cuba', latitude: 20.0217, longitude: -75.8425, admin1: 'Santiago de Cuba' },
      { name: 'Camaguey', nativeName: 'Camagüey', latitude: 21.3802, longitude: -77.8964, admin1: 'Camaguey' },
      { name: 'Holguin', nativeName: 'Holguín', latitude: 20.8859, longitude: -78.0456, admin1: 'Holguin' },
      { name: 'Santa Clara', latitude: 22.3966, longitude: -79.9803, admin1: 'Villa Clara' },
      { name: 'Matanzas', latitude: 23.0342, longitude: -81.5766, admin1: 'Matanzas' },
    ],
  },
  {
    slug: 'dominican-republic', name: 'Dominican Republic', nativeName: 'República Dominicana', iso2: 'DO', locale: 'en', region: 'North America',
    center: { latitude: 18.7357, longitude: -70.1627 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A Caribbean nation of tropical heat, mountain cool and Atlantic storms.',
    cities: [
      { name: 'Santo Domingo', latitude: 18.4861, longitude: -69.9312, admin1: 'Distrito Nacional', population: 2214000 },
      { name: 'Santiago de los Caballeros', latitude: 19.4514, longitude: -70.697, admin1: 'Santiago' },
      { name: 'La Vega', latitude: 19.2203, longitude: -70.5301, admin1: 'La Vega' },
      { name: 'Puerto Plata', latitude: 19.8014, longitude: -70.6991, admin1: 'Puerto Plata' },
      { name: 'San Pedro de Macoris', nativeName: 'San Pedro de Macorís', latitude: 18.466, longitude: -69.309, admin1: 'San Pedro de Macoris' },
    ],
  },
  {
    slug: 'brazil', name: 'Brazil', nativeName: 'Brasil', iso2: 'BR', locale: 'pt', region: 'South America',
    center: { latitude: -14.235, longitude: -51.9253 },
    theme: { accent: '22 163 74', accent2: '234 179 8', deep: '6 78 59', glow: '59 130 246' },
    summary: 'A continental tropical country of Amazon rain, dry sertao and southern chill.',
    cities: [
      { name: 'Sao Paulo', nativeName: 'São Paulo', latitude: -23.5505, longitude: -46.6333, admin1: 'Sao Paulo', population: 12325000 },
      { name: 'Rio de Janeiro', latitude: -22.9068, longitude: -43.1729, admin1: 'Rio de Janeiro' },
      { name: 'Brasilia', nativeName: 'Brasília', latitude: -15.7939, longitude: -47.8828, admin1: 'Federal District' },
      { name: 'Salvador', latitude: -12.9777, longitude: -38.5016, admin1: 'Bahia' },
      { name: 'Recife', latitude: -8.0476, longitude: -34.877, admin1: 'Pernambuco' },
      { name: 'Fortaleza', latitude: -3.7319, longitude: -38.5267, admin1: 'Ceara' },
      { name: 'Belo Horizonte', latitude: -19.9167, longitude: -43.9345, admin1: 'Minas Gerais' },
      { name: 'Porto Alegre', latitude: -30.0346, longitude: -51.2177, admin1: 'Rio Grande do Sul' },
    ],
  },
  {
    slug: 'argentina', name: 'Argentina', nativeName: 'Argentina', iso2: 'AR', locale: 'es', region: 'South America',
    center: { latitude: -38.4161, longitude: -63.6167 },
    theme: { accent: '59 130 246', accent2: '234 179 8', deep: '30 58 138', glow: '253 224 71' },
    summary: 'A country of subtropical north, temperate pampas and cold Patagonian south.',
    cities: [
      { name: 'Buenos Aires', latitude: -34.6037, longitude: -58.3816, admin1: 'Buenos Aires', population: 3080000 },
      { name: 'Cordoba', nativeName: 'Córdoba', latitude: -31.4201, longitude: -64.1888, admin1: 'Cordoba' },
      { name: 'Rosario', latitude: -32.9442, longitude: -60.6505, admin1: 'Santa Fe' },
      { name: 'Mendoza', latitude: -32.8895, longitude: -68.8458, admin1: 'Mendoza' },
      { name: 'La Plata', latitude: -34.9205, longitude: -57.9536, admin1: 'Buenos Aires' },
      { name: 'Tucuman', nativeName: 'Tucumán', latitude: -26.8083, longitude: -65.2176, admin1: 'Tucuman' },
    ],
  },
  {
    slug: 'chile', name: 'Chile', nativeName: 'Chile', iso2: 'CL', locale: 'es', region: 'South America',
    center: { latitude: -35.6751, longitude: -71.543 },
    theme: { accent: '37 99 235', accent2: '220 38 38', deep: '30 58 138', glow: '250 204 21' },
    summary: 'A long narrow country of desert north, Mediterranean centre and wet south.',
    cities: [
      { name: 'Santiago', latitude: -33.4489, longitude: -70.6693, admin1: 'Santiago', population: 6160000 },
      { name: 'Valparaiso', nativeName: 'Valparaíso', latitude: -33.0472, longitude: -71.6127, admin1: 'Valparaiso' },
      { name: 'Concepcion', nativeName: 'Concepción', latitude: -36.827, longitude: -73.0509, admin1: 'Biobio' },
      { name: 'La Serena', latitude: -29.9027, longitude: -71.2519, admin1: 'Coquimbo' },
      { name: 'Antofagasta', latitude: -23.6509, longitude: -70.4006, admin1: 'Antofagasta' },
      { name: 'Temuco', latitude: -38.7359, longitude: -72.5904, admin1: 'Araucania' },
    ],
  },
  {
    slug: 'colombia', name: 'Colombia', nativeName: 'Colombia', iso2: 'CO', locale: 'es', region: 'South America',
    center: { latitude: 4.5709, longitude: -74.2973 },
    theme: { accent: '234 179 8', accent2: '37 99 235', deep: '120 53 15', glow: '250 204 21' },
    summary: 'An equatorial country of humid lowlands, cool mountains and Pacific rain.',
    cities: [
      { name: 'Bogota', nativeName: 'Bogotá', latitude: 4.711, longitude: -74.0721, admin1: 'Bogota', population: 7181000 },
      { name: 'Medellin', nativeName: 'Medellín', latitude: 6.2442, longitude: -75.5812, admin1: 'Antioquia' },
      { name: 'Cali', latitude: 3.4516, longitude: -76.532, admin1: 'Valle del Cauca' },
      { name: 'Barranquilla', latitude: 10.9685, longitude: -74.7813, admin1: 'Atlantico' },
      { name: 'Cartagena', latitude: 10.391, longitude: -75.4794, admin1: 'Bolivar' },
      { name: 'Bucaramanga', latitude: 7.1193, longitude: -73.1227, admin1: 'Santander' },
    ],
  },
  {
    slug: 'peru', name: 'Peru', nativeName: 'Perú', iso2: 'PE', locale: 'es', region: 'South America',
    center: { latitude: -9.19, longitude: -75.0152 },
    theme: { accent: '225 29 72', accent2: '234 179 8', deep: '69 10 10', glow: '255 255 255' },
    summary: 'A country of foggy desert coast, high Andes and humid Amazon east.',
    cities: [
      { name: 'Lima', latitude: -12.0464, longitude: -77.0428, admin1: 'Lima', population: 10750000 },
      { name: 'Arequipa', latitude: -16.409, longitude: -71.5375, admin1: 'Arequipa' },
      { name: 'Cusco', latitude: -13.532, longitude: -71.9675, admin1: 'Cusco' },
      { name: 'Trujillo', latitude: -8.109, longitude: -79.0215, admin1: 'La Libertad' },
      { name: 'Piura', latitude: -5.1945, longitude: -80.6328, admin1: 'Piura' },
      { name: 'Chiclayo', latitude: -6.7911, longitude: -79.8876, admin1: 'Lambayeque' },
    ],
  },
  {
    slug: 'ecuador', name: 'Ecuador', nativeName: 'Ecuador', iso2: 'EC', locale: 'en', region: 'South America',
    center: { latitude: -1.8312, longitude: -78.1834 },
    theme: { accent: '234 179 8', accent2: '37 99 235', deep: '120 53 15', glow: '250 204 21' },
    summary: 'An equatorial country of humid coast, cool highlands and Amazon rain.',
    cities: [
      { name: 'Quito', latitude: -0.1807, longitude: -78.4678, admin1: 'Pichincha', population: 2000000 },
      { name: 'Guayaquil', latitude: -2.1709, longitude: -79.9224, admin1: 'Guayas' },
      { name: 'Cuenca', latitude: -2.9008, longitude: -79.0059, admin1: 'Azuay' },
      { name: 'Ambato', latitude: -1.2336, longitude: -78.6616, admin1: 'Tungurahua' },
      { name: 'Manta', latitude: -0.9673, longitude: -80.7075, admin1: 'Manabi' },
      { name: 'Quevedo', latitude: -1.0228, longitude: -79.5, admin1: 'Los Rios' },
    ],
  },
  {
    slug: 'venezuela', name: 'Venezuela', nativeName: 'Venezuela', iso2: 'VE', locale: 'en', region: 'South America',
    center: { latitude: 6.4238, longitude: -66.5897 },
    theme: { accent: '234 179 8', accent2: '37 99 235', deep: '120 53 15', glow: '250 204 21' },
    summary: 'A tropical country of Caribbean coast, llanos heat and cool mountain air.',
    cities: [
      { name: 'Caracas', latitude: 10.4806, longitude: -66.9036, admin1: 'Capital', population: 2290000 },
      { name: 'Maracaibo', latitude: 10.6464, longitude: -71.6369, admin1: 'Zulia' },
      { name: 'Valencia', latitude: 10.1835, longitude: -68.0121, admin1: 'Carabobo' },
      { name: 'Barquisimeto', latitude: 10.0601, longitude: -69.325, admin1: 'Lara' },
      { name: 'Merida', nativeName: 'Mérida', latitude: 8.5955, longitude: -71.1444, admin1: 'Merida' },
      { name: 'Ciudad Guayana', latitude: 8.375, longitude: -62.645, admin1: 'Bolivar' },
    ],
  },
  {
    slug: 'uruguay', name: 'Uruguay', nativeName: 'Uruguay', iso2: 'UY', locale: 'en', region: 'South America',
    center: { latitude: -32.5228, longitude: -55.7658 },
    theme: { accent: '59 130 246', accent2: '234 179 8', deep: '30 58 138', glow: '255 255 255' },
    summary: 'A temperate River Plate country with mild seasons and frequent Atlantic wind.',
    cities: [
      { name: 'Montevideo', latitude: -34.9011, longitude: -56.1645, admin1: 'Montevideo', population: 1740000 },
      { name: 'Salto', latitude: -31.3836, longitude: -57.986, admin1: 'Salto' },
      { name: 'Paysandu', nativeName: 'Paysandú', latitude: -32.3185, longitude: -58.0991, admin1: 'Paysandu' },
      { name: 'Las Piedras', latitude: -34.7506, longitude: -56.2078, admin1: 'Canelones' },
      { name: 'Rivera', latitude: -30.9026, longitude: -55.55, admin1: 'Rivera' },
    ],
  },
  {
    slug: 'australia', name: 'Australia', nativeName: 'Australia', iso2: 'AU', locale: 'en', region: 'Oceania',
    center: { latitude: -25.2744, longitude: 133.7751 },
    theme: { accent: '22 163 74', accent2: '250 204 21', deep: '6 78 59', glow: '56 189 248' },
    summary: 'A vast continent of dry inland heat, temperate coasts and tropical north.',
    cities: [
      { name: 'Sydney', latitude: -33.8688, longitude: 151.2093, admin1: 'New South Wales', population: 5312000 },
      { name: 'Melbourne', latitude: -37.8136, longitude: 144.9631, admin1: 'Victoria' },
      { name: 'Brisbane', latitude: -27.4698, longitude: 153.0251, admin1: 'Queensland' },
      { name: 'Perth', latitude: -31.9505, longitude: 115.8605, admin1: 'Western Australia' },
      { name: 'Adelaide', latitude: -34.9285, longitude: 138.6007, admin1: 'South Australia' },
      { name: 'Canberra', latitude: -35.2809, longitude: 149.13, admin1: 'Australian Capital Territory' },
      { name: 'Hobart', latitude: -42.8821, longitude: 147.3272, admin1: 'Tasmania' },
      { name: 'Darwin', latitude: -12.4634, longitude: 130.8456, admin1: 'Northern Territory' },
    ],
  },
  {
    slug: 'new-zealand', name: 'New Zealand', nativeName: 'Aotearoa New Zealand', iso2: 'NZ', locale: 'en', region: 'Oceania',
    center: { latitude: -40.9006, longitude: 174.886 },
    theme: { accent: '225 29 72', accent2: '59 130 246', deep: '69 10 10', glow: '255 255 255' },
    summary: 'A windy island nation of warm north, cool south and changeable fronts.',
    cities: [
      { name: 'Auckland', nativeName: 'Tāmaki Makaurau', latitude: -36.8485, longitude: 174.7633, admin1: 'Auckland', population: 1657000 },
      { name: 'Wellington', nativeName: 'Te Whanganui-a-Tara', latitude: -41.2865, longitude: 174.7762, admin1: 'Wellington' },
      { name: 'Christchurch', nativeName: 'Ōtautahi', latitude: -43.5321, longitude: 172.6362, admin1: 'Canterbury' },
      { name: 'Dunedin', nativeName: 'Ōtepoti', latitude: -45.8788, longitude: 170.5028, admin1: 'Otago' },
      { name: 'Hamilton', nativeName: 'Kirikiriroa', latitude: -37.787, longitude: 175.283, admin1: 'Waikato' },
      { name: 'Tauranga', latitude: -37.6878, longitude: 176.1651, admin1: 'Bay of Plenty' },
    ],
  },
  {
    slug: 'fiji', name: 'Fiji', nativeName: 'Fiji', iso2: 'FJ', locale: 'en', region: 'Oceania',
    center: { latitude: -18.1248, longitude: 178.4501 },
    theme: { accent: '59 130 246', accent2: '220 38 38', deep: '30 58 138', glow: '255 255 255' },
    summary: 'A South Pacific archipelago with warm humid seasons and cyclone risk.',
    cities: [
      { name: 'Suva', latitude: -18.1248, longitude: 178.4501, admin1: 'Central', population: 223000 },
      { name: 'Lautoka', latitude: -17.7833, longitude: 177.3667, admin1: 'Western' },
      { name: 'Nadi', latitude: -17.776, longitude: 177.43, admin1: 'Western' },
      { name: 'Labasa', latitude: -16.4167, longitude: 179.3833, admin1: 'Northern' },
      { name: 'Nausori', latitude: -18.0333, longitude: 178.55, admin1: 'Central' },
      { name: 'Ba', latitude: -17.5333, longitude: 177.6833, admin1: 'Western' },
    ],
  },
];

/** Curated presets first; every other country gets a stable ISO-derived palette. */
export const COUNTRIES: CountryConfig[] = BASE_COUNTRIES.map((country) => ({
  ...country,
  theme: resolveTheme(country),
}));

/** Find a country by its canonical slug, falling back to a slugified English name. */
export function getCountryBySlug(slug: string): CountryConfig | undefined {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return undefined;
  return COUNTRIES.find(
    (country) => country.slug === normalized || slugifyCountry(country.name) === normalized,
  );
}

/** Find a country by ISO 3166-1 alpha-2 code, case-insensitively. */
export function getCountryByIso2(iso2: string): CountryConfig | undefined {
  const code = iso2.trim().toUpperCase();
  if (!code) return undefined;
  return COUNTRIES.find((country) => country.iso2 === code);
}

/** Convert a display name into a lowercase kebab-case slug. */
export function slugifyCountry(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Return the theme for a country slug or ISO code. Countries without a curated
 * entry receive a stable, high-contrast accent pair derived from their code.
 */
export function getCountryTheme(slug: string): ThemeTokens {
  const country = getCountryBySlug(slug) ?? getCountryByIso2(slug);
  if (country) return country.theme;

  const code = slug.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return DEFAULT_THEME;

  const hue = codeHue(code);
  const primary = hslTriplet(hue, 72, 46);
  const secondary = hslTriplet(hue + 52, 86, 58);
  return {
    ...NEUTRAL_THEME,
    primary,
    secondary,
    accent: secondary,
    accent2: hslTriplet(hue + 24, 78, 62),
    chart: secondary,
    glow: primary,
    surface: hslTriplet(hue, 38, 12),
    border: hslTriplet(hue, 44, 38),
  };
}

function countryDot(iso2: string, name: string, locale: Locale, latitude: number, longitude: number): CountryDot {
  return { slug: slugifyCountry(name), name, iso2, locale, latitude, longitude };
}

/**
 * Countries beyond the curated weather directories. They only add a globe marker
 * and a country-level search result, so no weather content is invented for them.
 * Where a national language matches a supported interface locale, it is used by default.
 */
export const EXTRA_COUNTRY_DOTS: CountryDot[] = [
  // Europe
  countryDot('AL', 'Albania', 'en', 41.15, 20.17),
  countryDot('AD', 'Andorra', 'fr', 42.55, 1.58),
  countryDot('AM', 'Armenia', 'en', 40.07, 45.04),
  countryDot('AZ', 'Azerbaijan', 'en', 40.14, 47.58),
  countryDot('BY', 'Belarus', 'en', 53.71, 27.95),
  countryDot('BA', 'Bosnia and Herzegovina', 'en', 43.92, 17.68),
  countryDot('BG', 'Bulgaria', 'en', 42.73, 25.49),
  countryDot('HR', 'Croatia', 'en', 45.1, 15.2),
  countryDot('CZ', 'Czechia', 'en', 49.82, 15.47),
  countryDot('EE', 'Estonia', 'en', 59.44, 25.01),
  countryDot('GE', 'Georgia', 'en', 42.32, 43.36),
  countryDot('HU', 'Hungary', 'en', 47.16, 19.5),
  countryDot('IS', 'Iceland', 'en', 64.96, -19.02),
  countryDot('LV', 'Latvia', 'en', 56.95, 24.11),
  countryDot('LI', 'Liechtenstein', 'de', 47.17, 9.53),
  countryDot('LT', 'Lithuania', 'en', 55.17, 23.88),
  countryDot('LU', 'Luxembourg', 'fr', 49.82, 6.13),
  countryDot('MT', 'Malta', 'en', 35.94, 14.38),
  countryDot('MD', 'Moldova', 'en', 47.41, 28.37),
  countryDot('MC', 'Monaco', 'fr', 43.73, 7.42),
  countryDot('ME', 'Montenegro', 'en', 42.71, 19.37),
  countryDot('MK', 'North Macedonia', 'en', 41.61, 21.75),
  countryDot('RO', 'Romania', 'en', 45.94, 24.97),
  countryDot('SM', 'San Marino', 'en', 43.94, 12.45),
  countryDot('RS', 'Serbia', 'en', 44.79, 20.45),
  countryDot('SK', 'Slovakia', 'en', 48.67, 19.7),
  countryDot('SI', 'Slovenia', 'en', 46.15, 14.99),
  countryDot('VA', 'Vatican City', 'en', 41.9, 12.45),

  // Asia and the Middle East
  countryDot('AF', 'Afghanistan', 'en', 33.94, 67.71),
  countryDot('BH', 'Bahrain', 'ar', 26.07, 50.55),
  countryDot('BT', 'Bhutan', 'en', 27.51, 90.47),
  countryDot('BN', 'Brunei', 'en', 4.5, 114.67),
  countryDot('KH', 'Cambodia', 'en', 12.57, 104.99),
  countryDot('TL', 'Timor-Leste', 'pt', -8.87, 125.73),
  countryDot('HK', 'Hong Kong', 'zh', 22.32, 114.17),
  countryDot('IL', 'Israel', 'en', 31.05, 34.85),
  countryDot('JO', 'Jordan', 'ar', 30.59, 36.24),
  countryDot('KP', 'North Korea', 'en', 40.34, 127.51),
  countryDot('KG', 'Kyrgyzstan', 'en', 41.2, 74.77),
  countryDot('LA', 'Laos', 'en', 17.83, 102.5),
  countryDot('LB', 'Lebanon', 'ar', 33.85, 35.86),
  countryDot('MO', 'Macao', 'zh', 22.2, 113.54),
  countryDot('MV', 'Maldives', 'en', 3.2, 73.22),
  countryDot('MN', 'Mongolia', 'en', 46.86, 103.85),
  countryDot('PS', 'Palestine', 'ar', 31.9, 35.2),
  countryDot('SY', 'Syria', 'ar', 34.8, 39.0),
  countryDot('TJ', 'Tajikistan', 'en', 38.56, 71.97),
  countryDot('TM', 'Turkmenistan', 'en', 38.96, 59.39),
  countryDot('YE', 'Yemen', 'ar', 15.35, 44.21),

  // Africa
  countryDot('BJ', 'Benin', 'fr', 9.3, 2.32),
  countryDot('BW', 'Botswana', 'en', -22.33, 23.82),
  countryDot('BF', 'Burkina Faso', 'fr', 12.27, -1.53),
  countryDot('BI', 'Burundi', 'fr', -3.38, 29.71),
  countryDot('CV', 'Cape Verde', 'pt', 15.96, -23.95),
  countryDot('CF', 'Central African Republic', 'fr', 6.57, 20.48),
  countryDot('TD', 'Chad', 'fr', 15.45, 18.73),
  countryDot('KM', 'Comoros', 'ar', -11.88, 43.68),
  countryDot('CG', 'Congo', 'fr', -0.84, 15.24),
  countryDot('CD', 'DR Congo', 'fr', -2.88, 23.66),
  countryDot('CI', "Côte d'Ivoire", 'fr', 7.98, -5.35),
  countryDot('DJ', 'Djibouti', 'ar', 11.83, 42.59),
  countryDot('GQ', 'Equatorial Guinea', 'es', 1.65, 10.34),
  countryDot('ER', 'Eritrea', 'ar', 15.33, 38.93),
  countryDot('SZ', 'Eswatini', 'en', -26.52, 31.48),
  countryDot('GA', 'Gabon', 'fr', -0.53, 11.73),
  countryDot('GM', 'Gambia', 'en', 13.45, -16.58),
  countryDot('GN', 'Guinea', 'fr', 9.95, -10.94),
  countryDot('GW', 'Guinea-Bissau', 'pt', 11.86, -15.18),
  countryDot('LS', 'Lesotho', 'en', -29.61, 28.23),
  countryDot('LR', 'Liberia', 'en', 6.08, -9.43),
  countryDot('LY', 'Libya', 'ar', 27.03, 17.04),
  countryDot('MG', 'Madagascar', 'fr', -18.77, 46.87),
  countryDot('MW', 'Malawi', 'en', -13.96, 33.79),
  countryDot('ML', 'Mali', 'fr', 17.29, -3.7),
  countryDot('MR', 'Mauritania', 'ar', 20.02, -10.98),
  countryDot('MU', 'Mauritius', 'en', -20.35, 57.55),
  countryDot('NA', 'Namibia', 'en', -22.96, 18.49),
  countryDot('NE', 'Niger', 'fr', 17.6, 8.08),
  countryDot('RW', 'Rwanda', 'en', -1.94, 29.87),
  countryDot('ST', 'São Tomé and Príncipe', 'pt', 0.34, 6.73),
  countryDot('SC', 'Seychelles', 'en', -4.68, 55.49),
  countryDot('SL', 'Sierra Leone', 'en', 8.56, -11.79),
  countryDot('SO', 'Somalia', 'ar', 5.15, 45.34),
  countryDot('SS', 'South Sudan', 'en', 7.88, 30.58),
  countryDot('SD', 'Sudan', 'ar', 12.86, 30.22),
  countryDot('TG', 'Togo', 'fr', 8.62, 0.82),
  countryDot('TN', 'Tunisia', 'ar', 33.89, 9.54),

  // Americas and the Caribbean
  countryDot('AG', 'Antigua and Barbuda', 'en', 17.05, -61.8),
  countryDot('BS', 'Bahamas', 'en', 25.04, -77.35),
  countryDot('BB', 'Barbados', 'en', 13.19, -59.54),
  countryDot('BZ', 'Belize', 'en', 17.2, -88.73),
  countryDot('BO', 'Bolivia', 'es', -16.29, -63.59),
  countryDot('CR', 'Costa Rica', 'es', 9.93, -84.09),
  countryDot('DM', 'Dominica', 'en', 15.42, -61.37),
  countryDot('SV', 'El Salvador', 'es', 13.79, -89.22),
  countryDot('GD', 'Grenada', 'en', 12.26, -61.62),
  countryDot('GT', 'Guatemala', 'es', 15.78, -90.23),
  countryDot('HT', 'Haiti', 'fr', 18.54, -72.34),
  countryDot('HN', 'Honduras', 'es', 15.2, -86.62),
  countryDot('JM', 'Jamaica', 'en', 18.11, -77.3),
  countryDot('NI', 'Nicaragua', 'es', 12.85, -85.02),
  countryDot('PA', 'Panama', 'es', 8.54, -80.78),
  countryDot('PY', 'Paraguay', 'es', -23.44, -58.44),
  countryDot('LC', 'Saint Lucia', 'en', 13.9, -60.98),
  countryDot('VC', 'Saint Vincent and the Grenadines', 'en', 13.25, -61.2),
  countryDot('TT', 'Trinidad and Tobago', 'en', 10.45, -61.4),

  // Oceania
  countryDot('KI', 'Kiribati', 'en', 1.87, -157.36),
  countryDot('MH', 'Marshall Islands', 'en', 7.13, 171.38),
  countryDot('FM', 'Micronesia', 'en', 6.92, 158.16),
  countryDot('NR', 'Nauru', 'en', -0.52, 166.94),
  countryDot('PW', 'Palau', 'en', 7.5, 134.5),
  countryDot('PG', 'Papua New Guinea', 'en', -6.47, 145.22),
  countryDot('WS', 'Samoa', 'en', -13.76, -172.1),
  countryDot('SB', 'Solomon Islands', 'en', -9.43, 159.95),
  countryDot('TO', 'Tonga', 'en', -21.14, -175.2),
  countryDot('TV', 'Tuvalu', 'en', -7.48, 178.98),
  countryDot('VU', 'Vanuatu', 'en', -16.33, 167.96),
];

/** All countries that can receive a globe dot, curated directories first. */
export const COUNTRY_DOTS: CountryDot[] = [
  ...COUNTRIES.map((country) => ({
    slug: country.slug,
    name: country.name,
    iso2: country.iso2,
    locale: country.locale,
    latitude: country.center.latitude,
    longitude: country.center.longitude,
  })),
  ...EXTRA_COUNTRY_DOTS.filter((dot) => !getCountryByIso2(dot.iso2)),
];

/** Default interface locale for a country ISO code, including dot-only countries. */
export const ISO2_LOCALE: Record<string, Locale> = Object.fromEntries(
  COUNTRY_DOTS.map((country) => [country.iso2, country.locale]),
);

