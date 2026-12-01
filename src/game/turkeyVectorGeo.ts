import turkeyProvincesRaw from '../data/turkeyProvincesGeo.json';
import turkeyDistrictsRaw from '../data/turkeyDistrictsGeo.json';
import { TURKEY_PROVINCES, getProvinceByPlate } from './provinces81';
import type { ProvinceInfo } from '../types/game';

/**
 * Official Geographic Vector SVG Engine for Turkey (81 Provinces + 973 Official Districts).
 *
 * Geometry is pre-projected from official geoBoundaries WGS84 ADM1 (81 provinces) and
 * ADM2 (973 districts) administrative boundaries into an aspect-accurate SVG coordinate
 * space (1000 x 460) so coastlines, provincial borders, and every single district polygon
 * align 1:1 with real GPS coordinates (lat/lng) with zero runtime network dependencies.
 */

export const SVG_MAP_WIDTH = 1000;
export const SVG_MAP_HEIGHT = 460;

const LON_MIN = 25.55;
const LON_MAX = 44.95;
const LAT_MIN = 35.72;
const LAT_MAX = 42.28;

export interface SvgPoint {
  x: number;
  y: number;
}

export type DistrictArchetype =
  | 'merkez'
  | 'metropol'
  | 'turizm'
  | 'sanayi'
  | 'ticaret'
  | 'gelisen';

export type InvestmentGrade = 'A+' | 'A' | 'B+' | 'B' | 'C+';

export interface ProvinceVectorShape {
  plate: number;
  code: string;
  name: string;
  region: ProvinceInfo['region'];
  pathD: string;
  polygon: SvgPoint[];
  labelX: number;
  labelY: number;
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  districtCount: number;
}

export interface DistrictVectorShape {
  id: string;
  name: string;
  provincePlate: number;
  pathD: string;
  polygon: SvgPoint[];
  centerX: number;
  centerY: number;
  lat: number;
  lng: number;
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  area: number;
  isCenter: boolean;
  districtType: DistrictArchetype;
  tierLabel: string;
  footTraffic: number;
  businessDemand: number;
  tourismPotential: number;
  landMultiplier: number;
  investmentScore: number;
  investmentGrade: InvestmentGrade;
  jobCount: number;
  avgDailyWage: number;
  recommendedSectors: string[];
  summaryNote: string;
}

interface RawProvinceGeo {
  plate: number;
  d: string;
  lx: number;
  ly: number;
  b: number[];
}

interface RawDistrictGeo {
  n: string;
  d: string;
  cx: number;
  cy: number;
  lat: number;
  lng: number;
  a: number;
  b: number[];
}

const RAW_PROVINCE_GEO = turkeyProvincesRaw as RawProvinceGeo[];
const RAW_DISTRICT_GEO = turkeyDistrictsRaw as Record<string, RawDistrictGeo[]>;

export function projectLatLngToSvg(lat: number, lng: number): SvgPoint {
  const padX = 24;
  const padY = 20;
  const usableW = SVG_MAP_WIDTH - padX * 2;
  const usableH = SVG_MAP_HEIGHT - padY * 2;
  const x = padX + ((lng - LON_MIN) / (LON_MAX - LON_MIN)) * usableW;
  const y = padY + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * usableH;
  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
  };
}

export function svgPointToLatLng(x: number, y: number): { lat: number; lng: number } {
  const padX = 24;
  const padY = 20;
  const usableW = SVG_MAP_WIDTH - padX * 2;
  const usableH = SVG_MAP_HEIGHT - padY * 2;
  const lng = LON_MIN + ((x - padX) / usableW) * (LON_MAX - LON_MIN);
  const lat = LAT_MAX - ((y - padY) / usableH) * (LAT_MAX - LAT_MIN);
  return {
    lat: Number(lat.toFixed(5)),
    lng: Number(lng.toFixed(5)),
  };
}

// Decorative inland lakes / Marmara Sea silhouettes for crisp cartographic context
export const MARMARA_SEA_POINTS: Array<[number, number]> = [
  [27.25, 40.82],
  [28.15, 40.96],
  [29.02, 40.92],
  [29.45, 40.72],
  [28.95, 40.46],
  [28.12, 40.38],
  [27.32, 40.42],
  [26.98, 40.62],
];

export const LAKE_VAN_POINTS: Array<[number, number]> = [
  [42.45, 38.82],
  [43.18, 38.94],
  [43.35, 38.68],
  [43.12, 38.38],
  [42.58, 38.34],
  [42.28, 38.55],
];

export const TUZ_GOLU_POINTS: Array<[number, number]> = [
  [33.18, 39.04],
  [33.52, 38.92],
  [33.68, 38.58],
  [33.42, 38.48],
  [33.14, 38.74],
];

function pointsToPathD(pts: SvgPoint[]): string {
  if (pts.length < 3) return '';
  return (
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ') + ' Z'
  );
}

function parsePrimaryRingFromPathD(pathD: string): SvgPoint[] {
  const firstSubPath = pathD.split('Z')[0] ?? '';
  const tokens = firstSubPath.replace(/[ML]/g, ' ').trim().split(/\s+/);
  const pts: SvgPoint[] = [];
  for (const tok of tokens) {
    if (!tok) continue;
    const [xs, ys] = tok.split(',');
    const x = Number(xs);
    const y = Number(ys);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      pts.push({ x, y });
    }
  }
  return pts;
}

function normalizeTrKey(name: string): string {
  return name
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/[ıîìí]/g, 'i')
    .replace(/[âàá]/g, 'a')
    .replace(/[ûùú]/g, 'u')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]/g, '');
}

// ============================================================================
// REAL TURKISH DISTRICT ECONOMIC ARCHETYPE CLASSIFICATION
// ============================================================================

// Metropolitan core & major central districts across Turkey's 30 metropolitan cities
const METROPOLITAN_CORES = new Set([
  'besiktas', 'kadikoy', 'sisli', 'beyoglu', 'uskudar', 'bakirkoy', 'atasehir', 'fatih', 'sariyer', 'maltepe', 'kartal', 'umraniye', 'zeytinburnu', 'kagithane', 'bahcelievler', 'eyupsultan',
  'cankaya', 'yenimahalle', 'kecioren', 'etimesgut', 'altindag', 'mamak', 'golbasi',
  'konak', 'karsiyaka', 'bornova', 'bayrakli', 'buca', 'gaziemir', 'balcova', 'cigli', 'narlidere',
  'muratpasa', 'konyaalti', 'kepez',
  'nilufer', 'osmangazi', 'yildirim',
  'seyhan', 'cukurova', 'yuregir',
  'selcuklu', 'meram', 'karatay',
  'sehitkamil', 'sahinbey',
  'kayapinar', 'yenisehir', 'baglar', 'sur',
  'mezitli', 'toroslar', 'akdeniz',
  'melikgazi', 'kocasinan', 'talas',
  'odunpazari', 'tepebasi',
  'izmit', 'basiskele',
  'ortahisar', 'ilkadim', 'atakum', 'canik',
  'efeler', 'pamukkale', 'merkezefendi',
  'karesi', 'altieylul',
  'yunusemre', 'sehzadeler',
  'onikisubat', 'dulkadiroglu',
  'artuklu', 'mentese', 'altinordu', 'adapazari', 'serdivan', 'suleymanpasa',
  'haliliye', 'karakopru', 'eyyubiye',
  'ipekyolu', 'tusba', 'edremit',
  'yakutiye', 'aziziye',
  'yesilyurt', 'battalgazi',
  'antakya', 'defne',
]);

// Prime Turkish tourism, coastal, thermal, lake & heritage districts
const TOURISM_DISTRICTS = new Set([
  'egirdir', 'yenisarbademli', // Isparta lake & nature gems
  'bodrum', 'fethiye', 'marmaris', 'datca', 'ortaca', 'dalaman', 'milas', 'ula', 'koycegiz', 'seydikemer',
  'alanya', 'kemer', 'kas', 'manavgat', 'serik', 'finike', 'demre', 'kumluca', 'gazipasa',
  'cesme', 'urla', 'seferihisar', 'foca', 'karaburun', 'dikili', 'selcuk', 'guzelbahce',
  'kusadasi', 'didim', 'soke',
  'ayvalik', 'burhaniye', 'erdek', 'gomec', 'marmara',
  'bozcaada', 'gokceada', 'eceabat', 'gelibolu', 'ayvacik',
  'urgup', 'avanos', 'nevsehir', 'uchisar', 'hacibektas',
  'safranbolu', 'amasra', 'akcakoca', 'sapanca', 'cinarcik', 'termal', 'mudanya', 'iznik', 'sile', 'adalar',
  'arsuz', 'samandag', 'silifke', 'anamur', 'erdemli', 'tasucu',
  'palandoken', 'sarikamis', 'camlihemsin', 'ardesen', 'caykara', 'macka', 'akcaabat', 'yomra',
  'midyat', 'hasankeyf', 'halfeti', 'ahlat', 'tatvan', 'sandikli', 'yesilova', 'mengen', 'mudurnu',
  'kizilcahamam', 'beypazari', 'cildir', 'kemaliye', 'divrigi', 'sinop', 'gerze', 'hopa', 'arhavi',
  'kartepe', 'kandira', 'karasu', 'igdir', 'dogubayazit', 'kale',
]);

// Major industrial, port, logistics, agricultural-trade & organized industrial zone districts
const INDUSTRIAL_DISTRICTS = new Set([
  'gebze', 'dilovasi', 'korfez', 'cayirova', 'darica', 'golcuk', 'derince',
  'corlu', 'cerkezkoy', 'kapakli', 'ergene',
  'tuzla', 'pendik', 'basaksehir', 'arnavutkoy', 'beylikduzu', 'esenyurt', 'avcilar', 'bagcilar', 'gungoren', 'esenler', 'sultangazi', 'sancaktepe', 'cekmekoy', 'silivri', 'buyukcekmece',
  'sincan', 'kahramankazan', 'polatli', 'akyurt', 'pursaklar', 'cubuk',
  'aliaga', 'torbali', 'kemalpasa', 'menemen', 'bergama', 'odemis', 'tire',
  'inegol', 'gemlik', 'orhangazi', 'karacabey', 'mustafakemalpasa',
  'bandirma', 'gonen', 'bigadic',
  'iskenderun', 'dortyol', 'payas', 'erzin', 'kirikhan', 'reyhanli',
  'tarsus', 'ceyhan', 'kozan', 'imamoglu',
  'eregli', 'caycuma', 'devrek', 'alapli',
  'bozuyuk', 'akhisar', 'turgutlu', 'salihli', 'soma', 'alasehir',
  'nazilli', 'civril', 'saraykoy', 'honaz',
  'nizip', 'islahiye', 'kadirli', 'duzici', 'elbistan', 'afsin',
  'biga', 'can', 'luleburgaz', 'babaeski', 'kesan', 'uzunkopru',
  'merzifon', 'suluova', 'sungurlu', 'osmancik', 'bafra', 'carsamba', 'terme', 'unye', 'fatsa', 'bulancak', 'gorele',
  'erbaa', 'turhal', 'niksar', 'zile', 'boyabat', 'tosya', 'gerede', 'hendek', 'akyazi', 'arifiye', 'erenler',
  'altinova', 'ciftlikkoy', 'tavsanli', 'simav', 'gediz', 'banaz', 'esme', 'bucak',
  'yalvac', 'keciborlu', 'sarkikaraagac', // Isparta regional commercial/trade centers
  'akşehir', 'aksehir', 'beysehir', 'seydisehir', 'cumra', 'ilgin', 'karapinar', 'kulu', 'cihanbeyli',
  'bor', 'develi', 'yahyali', 'sorgun', 'yerkoy', 'sarkisla', 'ermenek', 'yahsihan',
  'kiziltepe', 'nusaybin', 'cizre', 'silopi', 'siverek', 'viransehir', 'suruc', 'birecik', 'akcakale', 'ceylanpinar',
  'kahta', 'besni', 'dogansehir', 'kovancilar', 'ercis', 'patnos', 'yuksekova', 'bulanik', 'malazgirt', 'kurtalan', 'kozluk',
  'dinar', 'bolvadin', 'emirdag', 'cay', 'suhut', 'ortakoy',
]);

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function classifyDistrict(
  plate: number,
  raw: RawDistrictGeo,
  prov: ProvinceInfo,
  provCenterSvg: SvgPoint,
  provSpan: number
): Omit<
  DistrictVectorShape,
  'id' | 'name' | 'provincePlate' | 'pathD' | 'polygon' | 'centerX' | 'centerY' | 'lat' | 'lng' | 'bounds' | 'area'
> {
  const norm = normalizeTrKey(raw.n);
  const hash = deterministicHash(`${plate}:${norm}`);
  const jitterA = ((hash % 17) - 8) * 0.01; // -0.08 .. +0.08
  const jitterB = (((hash >> 5) % 15) - 7) * 0.01; // -0.07 .. +0.07

  const distFromCenter = Math.hypot(raw.cx - provCenterSvg.x, raw.cy - provCenterSvg.y);
  const relDist = Math.min(1.5, distFromCenter / Math.max(8, provSpan * 0.55));
  const proximityBoost = Math.max(0.82, 1.12 - relDist * 0.24);

  const isMerkez = norm === 'merkez';
  const isMetroCore = METROPOLITAN_CORES.has(norm);
  const isTourism = TOURISM_DISTRICTS.has(norm);
  const isIndustrial = INDUSTRIAL_DISTRICTS.has(norm);

  let districtType: DistrictArchetype;
  let tierLabel: string;
  let footTraffic: number;
  let businessDemand: number;
  let tourismPotential: number;
  let landMultiplier: number;
  let recommendedSectors: string[];
  let summaryNote: string;

  if (isMerkez) {
    districtType = 'merkez';
    tierLabel = 'Merkez İlçe';
    footTraffic = prov.footTraffic * (1.14 + jitterA * 0.4);
    businessDemand = prov.business * (1.16 + jitterB * 0.4);
    tourismPotential = prov.tourism * (1.02 + jitterA * 0.3);
    landMultiplier = prov.landMultiplier * (1.08 + jitterB * 0.3);
    recommendedSectors = ['Kafe & Restoran', 'Perakende & Mağaza', 'Ofis & Finans'];
    summaryNote = `${prov.name} il merkezinin ticaret odağı; yüksek yaya trafiği ve geniş iş ilanı hacmi.`;
  } else if (isMetroCore) {
    districtType = 'metropol';
    tierLabel = 'Metropol Çekirdek';
    footTraffic = prov.footTraffic * (1.12 + jitterA * 0.6);
    businessDemand = prov.business * (1.15 + jitterB * 0.6);
    tourismPotential = prov.tourism * (1.05 + jitterA * 0.5);
    landMultiplier = prov.landMultiplier * (1.12 + jitterB * 0.5);
    recommendedSectors = ['Kafe & Restoran', 'Teknoloji & Ofis', 'Perakende'];
    summaryNote = `${prov.name} metropol hattında yoğun müşteri akışı ve yüksek kurumsal yatırım getirisi.`;
  } else if (isTourism) {
    districtType = 'turizm';
    tierLabel = 'Turizm & Sahil';
    footTraffic = prov.footTraffic * (1.02 + jitterA * 0.5);
    businessDemand = prov.business * (0.98 + jitterB * 0.5);
    tourismPotential = prov.tourism * (1.28 + Math.abs(jitterA) * 0.7);
    landMultiplier = prov.landMultiplier * (1.04 + jitterB * 0.5);
    recommendedSectors = ['Otel & Turizm', 'Kafe & Restoran', 'Butik Mağaza'];
    summaryNote = `Turizm ve ziyaretçi cazibesi güçlü; konaklama, kafe ve yüksek bahşişli servis işleri öne çıkar.`;
  } else if (isIndustrial) {
    districtType = 'sanayi';
    tierLabel = 'Sanayi & Ticaret';
    footTraffic = prov.footTraffic * (0.98 + jitterA * 0.5);
    businessDemand = prov.business * (1.1 + jitterB * 0.5);
    tourismPotential = prov.tourism * (0.86 + jitterA * 0.3);
    landMultiplier = prov.landMultiplier * (0.96 + jitterB * 0.4);
    recommendedSectors = ['Üretim & Lojistik', 'Süpermarket', 'Oto & Servis'];
    summaryNote = `Üretim, lojistik ve bölgesel ticaret yoğun; dengeli kira maliyetleri ve istikrarlı işgücü talebi.`;
  } else if (relDist < 0.42) {
    districtType = 'ticaret';
    tierLabel = 'Ticaret Merkezi';
    footTraffic = prov.footTraffic * (0.94 * proximityBoost + jitterA * 0.4);
    businessDemand = prov.business * (0.96 * proximityBoost + jitterB * 0.4);
    tourismPotential = prov.tourism * (0.92 + jitterA * 0.3);
    landMultiplier = prov.landMultiplier * (0.9 + jitterB * 0.4);
    recommendedSectors = ['Süpermarket', 'Kafe & Lokanta', 'Perakende'];
    summaryNote = `Merkeze yakın gelişen yerleşim aksı; ulaşılabilir dükkan kiralarıyla ilk şube için verimli.`;
  } else {
    districtType = 'gelisen';
    tierLabel = 'Gelişen İlçe';
    footTraffic = prov.footTraffic * (0.84 * proximityBoost + jitterA * 0.35);
    businessDemand = prov.business * (0.85 * proximityBoost + jitterB * 0.35);
    tourismPotential = prov.tourism * (0.88 + jitterA * 0.4);
    landMultiplier = prov.landMultiplier * (0.82 + jitterB * 0.35);
    recommendedSectors = ['Yerel Market', 'Kafe & Lokanta', 'Tarım & Gıda'];
    summaryNote = `Düşük başlangıç kirası ve az rekabet; düşük maliyetli ilk yatırım ve yerel hizmetler için uygun.`;
  }

  const clamp = (v: number, min: number, max: number) =>
    Number(Math.max(min, Math.min(max, v)).toFixed(2));

  footTraffic = clamp(footTraffic, 0.72, 1.85);
  businessDemand = clamp(businessDemand, 0.72, 1.88);
  tourismPotential = clamp(tourismPotential, 0.7, 1.95);
  landMultiplier = clamp(landMultiplier, 0.68, 1.85);

  // Investment score 38..99 weighted by traffic, commercial demand, tourism, and rent efficiency
  const rawScore =
    footTraffic * 26 +
    businessDemand * 28 +
    tourismPotential * 16 -
    (landMultiplier - 1.0) * 6;
  const investmentScore = Math.max(38, Math.min(99, Math.round(rawScore)));

  const investmentGrade: InvestmentGrade =
    investmentScore >= 86
      ? 'A+'
      : investmentScore >= 76
        ? 'A'
        : investmentScore >= 66
          ? 'B+'
          : investmentScore >= 56
            ? 'B'
            : 'C+';

  // Active job listing volume in this district (3..12)
  const baseJobs =
    districtType === 'merkez' || districtType === 'metropol'
      ? 8
      : districtType === 'turizm' || districtType === 'sanayi'
        ? 6
        : districtType === 'ticaret'
          ? 5
          : 4;
  const jobCount = Math.max(
    3,
    Math.min(12, baseJobs + Math.round((footTraffic - 1.05) * 4) + (hash % 2))
  );

  // Realistic average daily shift wage in TL reflecting province + district commercial strength
  const avgDailyWage =
    Math.round(
      ((2_550 + (businessDemand - 0.8) * 1_150 + (footTraffic - 0.8) * 650) *
        (0.92 + Math.max(0.85, prov.landMultiplier) * 0.1)) /
        50
    ) * 50;

  return {
    isCenter: isMerkez || isMetroCore,
    districtType,
    tierLabel,
    footTraffic,
    businessDemand,
    tourismPotential,
    landMultiplier,
    investmentScore,
    investmentGrade,
    jobCount,
    avgDailyWage,
    recommendedSectors,
    summaryNote,
  };
}

let cachedTurkeyOutlinePath: string | null = null;
let cachedProvinceShapes: ProvinceVectorShape[] | null = null;
const districtCache = new Map<number, DistrictVectorShape[]>();

export function getTotalOfficialDistrictCount(): number {
  let count = 0;
  for (const list of Object.values(RAW_DISTRICT_GEO)) {
    count += list.length;
  }
  return count;
}

export function getOfficialDistrictNamesForProvince(plate: number): string[] {
  const list = RAW_DISTRICT_GEO[String(plate)];
  if (!list || list.length === 0) return ['Merkez'];
  return list.map((d) => d.n);
}

/**
 * Returns a combined Turkey silhouette path (all 81 official province polygons merged)
 * for subtle backdrop stroke/fill beneath the interactive province layer.
 */
export function getTurkeyOutlinePathD(): string {
  if (!cachedTurkeyOutlinePath) {
    cachedTurkeyOutlinePath = RAW_PROVINCE_GEO.map((p) => p.d).join(' ');
  }
  return cachedTurkeyOutlinePath;
}

export function getWaterFeaturePathD(coords: Array<[number, number]>): string {
  return pointsToPathD(coords.map(([lng, lat]) => projectLatLngToSvg(lat, lng)));
}

/**
 * Returns official WGS84-derived SVG polygons for all 81 Turkish provinces.
 */
export function getAllProvinceVectorShapes(): ProvinceVectorShape[] {
  if (cachedProvinceShapes) return cachedProvinceShapes;

  const byPlate = new Map<number, RawProvinceGeo>(RAW_PROVINCE_GEO.map((p) => [p.plate, p]));

  cachedProvinceShapes = TURKEY_PROVINCES.map((prov) => {
    const raw = byPlate.get(prov.plate);
    const distList = RAW_DISTRICT_GEO[String(prov.plate)] ?? [];
    if (!raw) {
      const pt = projectLatLngToSvg(prov.lat, prov.lng);
      const fallbackPoly = [
        { x: pt.x - 8, y: pt.y },
        { x: pt.x, y: pt.y - 8 },
        { x: pt.x + 8, y: pt.y },
        { x: pt.x, y: pt.y + 8 },
      ];
      return {
        plate: prov.plate,
        code: prov.code,
        name: prov.name,
        region: prov.region,
        pathD: pointsToPathD(fallbackPoly),
        polygon: fallbackPoly,
        labelX: pt.x,
        labelY: pt.y,
        bounds: { minX: pt.x - 8, minY: pt.y - 8, maxX: pt.x + 8, maxY: pt.y + 8 },
        districtCount: distList.length,
      };
    }

    const [minX, minY, maxX, maxY] = raw.b;
    return {
      plate: prov.plate,
      code: prov.code,
      name: prov.name,
      region: prov.region,
      pathD: raw.d,
      polygon: parsePrimaryRingFromPathD(raw.d),
      labelX: raw.lx,
      labelY: raw.ly,
      bounds: { minX, minY, maxX, maxY },
      districtCount: distList.length,
    };
  });

  return cachedProvinceShapes;
}

export function getProvinceVectorShape(plate: number): ProvinceVectorShape {
  const all = getAllProvinceVectorShapes();
  return all.find((p) => p.plate === plate) ?? all.find((p) => p.plate === 34) ?? all[0];
}

/**
 * Returns ALL official geographic district polygons and economic/job profiles
 * for any of Turkey's 81 provinces (973 official districts nationwide).
 */
export function getProvinceDistrictShapes(plate: number): DistrictVectorShape[] {
  const existing = districtCache.get(plate);
  if (existing) return existing;

  const prov = getProvinceByPlate(plate);
  const provShape = getProvinceVectorShape(plate);
  const rawList = RAW_DISTRICT_GEO[String(plate)] ?? [];

  const provCenterSvg = projectLatLngToSvg(prov.lat, prov.lng);
  const provSpan = Math.max(
    10,
    provShape.bounds.maxX - provShape.bounds.minX,
    provShape.bounds.maxY - provShape.bounds.minY
  );

  const result: DistrictVectorShape[] = rawList.map((raw, idx) => {
    const profile = classifyDistrict(plate, raw, prov, provCenterSvg, provSpan);
    const [minX, minY, maxX, maxY] = raw.b;
    return {
      id: `dist-${plate}-${idx}`,
      name: raw.n,
      provincePlate: plate,
      pathD: raw.d,
      polygon: parsePrimaryRingFromPathD(raw.d),
      centerX: raw.cx,
      centerY: raw.cy,
      lat: raw.lat,
      lng: raw.lng,
      bounds: { minX, minY, maxX, maxY },
      area: raw.a,
      ...profile,
    };
  });

  districtCache.set(plate, result);
  return result;
}

/**
 * Looks up a specific district's full economic & geographic profile within a province.
 */
export function getDistrictProfile(
  plate: number,
  districtName?: string
): DistrictVectorShape | null {
  const list = getProvinceDistrictShapes(plate);
  if (list.length === 0) return null;
  if (!districtName || !districtName.trim()) {
    return list.find((d) => d.isCenter) ?? list[0];
  }
  const target = normalizeTrKey(districtName);
  return (
    list.find((d) => normalizeTrKey(d.name) === target) ??
    list.find((d) => normalizeTrKey(d.name).includes(target) || target.includes(normalizeTrKey(d.name))) ??
    null
  );
}

/**
 * Finds the nearest official district within a province for a given GPS lat/lng coordinate.
 */
export function findNearestDistrictInProvince(
  plate: number,
  lat: number,
  lng: number
): DistrictVectorShape | null {
  const list = getProvinceDistrictShapes(plate);
  if (list.length === 0) return null;
  let best = list[0];
  let bestDistSq = Infinity;
  for (const dist of list) {
    const dLat = dist.lat - lat;
    const dLng = (dist.lng - lng) * 0.78;
    const sq = dLat * dLat + dLng * dLng;
    if (sq < bestDistSq) {
      bestDistSq = sq;
      best = dist;
    }
  }
  return best;
}
