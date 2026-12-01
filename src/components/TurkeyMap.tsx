import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Building2,
  Compass,
  Eye,
  Globe2,
  List,
  Lock,
  MapPin,
  Minus,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Store,
  TrendingUp,
  Unlock,
  X,
} from 'lucide-react';
import type {
  OwnedBusiness,
  PinLocationInfo,
  ProvinceInfo,
  RemoteBusinessRecord,
  ThemeMode,
} from '../types/game';
import { formatTL } from '../game/economy';
import { TURKEY_PROVINCES, getProvinceByPlate } from '../game/provinces81';
import {
  getProvinceUnlockRequirement,
  generateCityJobListings,
} from '../game/careerEngine';
import {
  SVG_MAP_HEIGHT,
  SVG_MAP_WIDTH,
  getAllProvinceVectorShapes,
  getProvinceDistrictShapes,
  getProvinceVectorShape,
  getTotalOfficialDistrictCount,
  getTurkeyOutlinePathD,
  projectLatLngToSvg,
  type DistrictArchetype,
  type DistrictVectorShape,
  type InvestmentGrade,
} from '../game/turkeyVectorGeo';
import {
  applyRealtimeBusinessDelete,
  applyRealtimeBusinessPatch,
  applyRealtimeBusinessUpsert,
  computeWorldDbStats,
  fetchAllWorldBusinesses,
  isRealPlayerBusiness,
  subscribeToGlobalBusinesses,
  syncPlayerBusinessesToWorld,
  WORLD_POLL_INTERVAL_MS,
  type RoomSyncStatus,
  type WorldDbSyncSnapshot,
} from '../services/cityRoom';
import { soundEngine } from '../services/soundEngine';

export type VectorMapViewMode = 'turkey' | 'city';

interface TurkeyMapProps {
  theme: ThemeMode;
  mapStyle: 'osm' | 'carto';
  activePlate: number;
  unlockedCityPlates: number[];
  playerLevel: number;
  playerCash: number;
  currentUserId?: string;
  ownBusinesses: OwnedBusiness[];
  localSyncRecords: RemoteBusinessRecord[];
  competitorBusinesses: RemoteBusinessRecord[];
  syncRefreshNonce?: number;
  selectedBusinessId: string | null;
  selectedCompetitorId: string | null;
  droppedPin: PinLocationInfo | null;
  droppedPinBlocked: boolean;
  pinDropMode: boolean;
  initialCenter?: { lat: number; lng: number; zoom: number };
  flyTarget: { lat: number; lng: number; zoom: number; nonce: number } | null;
  onMapClick: (lat: number, lng: number, districtName?: string) => void;
  onSelectProvince?: (prov: ProvinceInfo) => void;
  onUnlockProvince?: (plate: number) => void;
  onOpenDistrictJobs?: (plate: number, districtName: string) => void;
  onSelectOwnBusiness: (businessId: string) => void;
  onSelectCompetitor: (record: RemoteBusinessRecord) => void;
  onWorldSyncUpdate?: (snapshot: WorldDbSyncSnapshot) => void;
  onRemoteInsert?: (record: RemoteBusinessRecord) => void;
  onRemoteUpdate?: (record: RemoteBusinessRecord) => void;
  onRemoteDelete?: (id: string) => void;
  isVisible?: boolean;
}

function getDistrictColors(
  type: DistrictArchetype,
  isSelected: boolean,
  isHovered: boolean
): { fill: string; stroke: string } {
  if (isSelected) {
    return { fill: '#3B574C', stroke: '#C8AE7D' };
  }
  switch (type) {
    case 'merkez':
    case 'metropol':
      return {
        fill: isHovered ? '#365049' : '#2A3F3A',
        stroke: isHovered ? '#C8AE7D' : '#6A8E7A',
      };
    case 'turizm':
      return {
        fill: isHovered ? '#324B60' : '#253849',
        stroke: isHovered ? '#C8AE7D' : '#738FA8',
      };
    case 'sanayi':
      return {
        fill: isHovered ? '#3D4554' : '#2E3543',
        stroke: isHovered ? '#C8AE7D' : '#9E8D6C',
      };
    case 'ticaret':
      return {
        fill: isHovered ? '#324152' : '#263240',
        stroke: isHovered ? '#C8AE7D' : '#64748B',
      };
    default:
      return {
        fill: isHovered ? '#2B394A' : '#1F2A37',
        stroke: isHovered ? '#C8AE7D' : '#475569',
      };
  }
}

function getGradeBadgeClass(grade: InvestmentGrade): string {
  switch (grade) {
    case 'A+':
    case 'A':
      return 'border-[#7A9E7E]/55 bg-[#7A9E7E]/15 text-[#7A9E7E]';
    case 'B+':
      return 'border-[#C8AE7D]/55 bg-[#C8AE7D]/15 text-[#C8AE7D]';
    case 'B':
      return 'border-[#7E96B0]/55 bg-[#7E96B0]/15 text-[#7E96B0]';
    default:
      return 'border-[#334155] bg-[#181F29] text-slate-300';
  }
}

export function TurkeyMap({
  activePlate,
  unlockedCityPlates,
  playerLevel,
  playerCash,
  currentUserId,
  ownBusinesses,
  localSyncRecords,
  competitorBusinesses,
  syncRefreshNonce = 0,
  selectedBusinessId,
  selectedCompetitorId,
  droppedPin,
  onMapClick,
  onSelectProvince,
  onUnlockProvince,
  onOpenDistrictJobs,
  onSelectOwnBusiness,
  onSelectCompetitor,
  onWorldSyncUpdate,
  onRemoteInsert,
  onRemoteUpdate,
  onRemoteDelete,
}: TurkeyMapProps) {
  const [viewMode, setViewMode] = useState<VectorMapViewMode>('turkey');
  const [inspectPlate, setInspectPlate] = useState<number>(activePlate);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredPlate, setHoveredPlate] = useState<number | null>(null);
  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictVectorShape | null>(null);
  const [lockedInspectPlate, setLockedInspectPlate] = useState<number | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictVectorShape | null>(null);
  const [showDistrictList, setShowDistrictList] = useState<boolean>(false);
  const [districtSearch, setDistrictSearch] = useState<string>('');
  const [roomStatus, setRoomStatus] = useState<RoomSyncStatus>('connecting');

  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, originPanX: 0, originPanY: 0 });

  const svgRef = useRef<SVGSVGElement | null>(null);

  const onWorldSyncUpdateRef = useRef(onWorldSyncUpdate);
  const onRemoteInsertRef = useRef(onRemoteInsert);
  const onRemoteUpdateRef = useRef(onRemoteUpdate);
  const onRemoteDeleteRef = useRef(onRemoteDelete);
  const localSyncRecordsRef = useRef(localSyncRecords);
  const currentUserIdRef = useRef(currentUserId);
  const dbRecordsRef = useRef<RemoteBusinessRecord[]>([]);
  const roomStatusRef = useRef<RoomSyncStatus>('connecting');
  const syncErrorRef = useRef<string | null>(null);

  onWorldSyncUpdateRef.current = onWorldSyncUpdate;
  onRemoteInsertRef.current = onRemoteInsert;
  onRemoteUpdateRef.current = onRemoteUpdate;
  onRemoteDeleteRef.current = onRemoteDelete;
  localSyncRecordsRef.current = localSyncRecords;
  currentUserIdRef.current = currentUserId;

  // Sync inspected city whenever player switches active province externally
  useEffect(() => {
    setInspectPlate(activePlate);
    setSelectedDistrict(null);
    setHoveredDistrict(null);
    setPanOffset({ x: 0, y: 0 });
    setZoomScale(1);
  }, [activePlate]);

  // ============================================================================
  // CENTRALIZED MULTIPLAYER SYNC (SUPABASE public.businesses REALTIME + 10s POLL)
  // ============================================================================
  const emitSnapshot = (loading = false) => {
    const ownIds = new Set(localSyncRecordsRef.current.map((r) => r.id));
    const stats = computeWorldDbStats(dbRecordsRef.current, currentUserIdRef.current, ownIds);
    setRoomStatus(roomStatusRef.current);
    onWorldSyncUpdateRef.current?.({
      records: dbRecordsRef.current,
      dbTotal: stats.dbTotal,
      rivalCount: stats.rivalCount,
      status: roomStatusRef.current,
      error: syncErrorRef.current,
      loading,
      lastSyncedAt: Date.now(),
    });
  };

  const pollWorldCompetitorsNowRef = useRef<(() => Promise<void>) | null>(null);
  pollWorldCompetitorsNowRef.current = async () => {
    const fetchRes = await fetchAllWorldBusinesses();
    if (fetchRes.error) {
      syncErrorRef.current = fetchRes.error;
      roomStatusRef.current = 'offline';
    } else if (fetchRes.connected) {
      dbRecordsRef.current = fetchRes.records;
      syncErrorRef.current = null;
      if (roomStatusRef.current !== 'live') {
        roomStatusRef.current = 'live';
      }
    }
    emitSnapshot(false);
  };

  const syncWorldNowRef = useRef<(() => Promise<void>) | null>(null);
  syncWorldNowRef.current = async () => {
    let latestError: string | null = null;
    const ownLocal = localSyncRecordsRef.current;

    if (ownLocal.length > 0) {
      const upsertRes = await syncPlayerBusinessesToWorld(ownLocal);
      if (!upsertRes.ok && upsertRes.error) {
        latestError = upsertRes.error;
      }
    }

    const fetchRes = await fetchAllWorldBusinesses();
    if (fetchRes.error) {
      latestError = fetchRes.error;
      roomStatusRef.current = 'offline';
    } else {
      dbRecordsRef.current = fetchRes.records;
      if (roomStatusRef.current !== 'live') {
        roomStatusRef.current = fetchRes.connected ? 'live' : 'offline';
      }
    }

    syncErrorRef.current = latestError;
    emitSnapshot(false);
  };

  useEffect(() => {
    let active = true;
    emitSnapshot(true);

    const runFullSync = async () => {
      if (!active) return;
      await syncWorldNowRef.current?.();
    };

    const runSilentPoll = async () => {
      if (!active) return;
      await pollWorldCompetitorsNowRef.current?.();
    };

    runFullSync();

    const unsubscribe = subscribeToGlobalBusinesses({
      onUpsert: (rec) => {
        if (!active) return;
        dbRecordsRef.current = applyRealtimeBusinessUpsert(dbRecordsRef.current, rec);
        syncErrorRef.current = null;
        emitSnapshot(false);
      },
      onPatch: (id, patch) => {
        if (!active) return;
        dbRecordsRef.current = applyRealtimeBusinessPatch(dbRecordsRef.current, id, patch);
        emitSnapshot(false);
      },
      onDelete: (id) => {
        if (!active) return;
        dbRecordsRef.current = applyRealtimeBusinessDelete(dbRecordsRef.current, id);
        emitSnapshot(false);
        onRemoteDeleteRef.current?.(id);
      },
      onInsert: (rec) => {
        if (!active) return;
        onRemoteInsertRef.current?.(rec);
      },
      onUpdate: (rec) => {
        if (!active) return;
        onRemoteUpdateRef.current?.(rec);
      },
      onStatus: (status) => {
        if (!active) return;
        roomStatusRef.current = status;
        emitSnapshot(false);
      },
      onReconnect: () => {
        if (!active) return;
        runSilentPoll();
      },
    });

    const fallbackInterval = window.setInterval(runSilentPoll, WORLD_POLL_INTERVAL_MS);
    const onOnline = () => runFullSync();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        runSilentPoll();
      }
    };
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(fallbackInterval);
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      unsubscribe();
    };
  }, []);

  const localSyncSignature = localSyncRecords
    .map((r) => `${r.id}:${r.level}:${Math.round(r.hourly_income)}:${r.business_name}`)
    .join('|');

  useEffect(() => {
    if (!localSyncSignature && syncRefreshNonce === 0) return;
    const t = window.setTimeout(() => {
      syncWorldNowRef.current?.();
    }, 350);
    return () => window.clearTimeout(t);
  }, [localSyncSignature, syncRefreshNonce]);

  // ============================================================================
  // OFFICIAL VECTOR GEOMETRY (81 PROVINCES + 973 OFFICIAL DISTRICTS)
  // ============================================================================
  const provinceShapes = useMemo(() => getAllProvinceVectorShapes(), []);
  const turkeyOutlineD = useMemo(() => getTurkeyOutlinePathD(), []);
  const totalNationwideDistricts = useMemo(() => getTotalOfficialDistrictCount(), []);

  const unlockedSet = useMemo(() => new Set(unlockedCityPlates), [unlockedCityPlates]);
  const inspectedProvShape = useMemo(() => getProvinceVectorShape(inspectPlate), [inspectPlate]);
  const inspectedProvInfo = useMemo(() => getProvinceByPlate(inspectPlate), [inspectPlate]);
  const inspectedDistricts = useMemo(() => getProvinceDistrictShapes(inspectPlate), [inspectPlate]);
  const isInspectedProvinceUnlocked = unlockedSet.has(inspectPlate);

  // Tight geographic bounds computed from all official districts of the inspected province
  const cityBounds = useMemo(() => {
    if (inspectedDistricts.length === 0) {
      return inspectedProvShape.bounds;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const d of inspectedDistricts) {
      if (d.bounds.minX < minX) minX = d.bounds.minX;
      if (d.bounds.minY < minY) minY = d.bounds.minY;
      if (d.bounds.maxX > maxX) maxX = d.bounds.maxX;
      if (d.bounds.maxY > maxY) maxY = d.bounds.maxY;
    }
    return { minX, minY, maxX, maxY };
  }, [inspectedDistricts, inspectedProvShape]);

  // Compute dynamic SVG viewBox for "Tüm Türkiye (81 İl)" vs "Sadece Seçili Şehir"
  const viewBoxMetrics = useMemo(() => {
    if (viewMode === 'city') {
      const bw = Math.max(12, cityBounds.maxX - cityBounds.minX);
      const bh = Math.max(10, cityBounds.maxY - cityBounds.minY);
      const padX = bw * 0.22;
      const padY = bh * 0.22;
      const baseW = bw + padX * 2;
      const baseH = bh + padY * 2;
      const rawW = baseW / zoomScale;
      const rawH = baseH / zoomScale;
      const cx = (cityBounds.minX + cityBounds.maxX) * 0.5 + panOffset.x;
      const cy = (cityBounds.minY + cityBounds.maxY) * 0.5 + panOffset.y;
      return {
        x: cx - rawW / 2,
        y: cy - rawH / 2,
        w: rawW,
        h: rawH,
        baseSpan: Math.max(baseW, baseH),
      };
    }
    const vw = SVG_MAP_WIDTH / zoomScale;
    const vh = SVG_MAP_HEIGHT / zoomScale;
    const vx = (SVG_MAP_WIDTH - vw) * 0.5 + panOffset.x;
    const vy = (SVG_MAP_HEIGHT - vh) * 0.5 + panOffset.y;
    return {
      x: vx,
      y: vy,
      w: vw,
      h: vh,
      baseSpan: SVG_MAP_WIDTH,
    };
  }, [viewMode, cityBounds, zoomScale, panOffset]);

  const svgViewBox = `${viewBoxMetrics.x.toFixed(2)} ${viewBoxMetrics.y.toFixed(2)} ${viewBoxMetrics.w.toFixed(2)} ${viewBoxMetrics.h.toFixed(2)}`;

  const filteredDistrictList = useMemo(() => {
    const q = districtSearch.trim().toLocaleLowerCase('tr-TR');
    const sorted = inspectedDistricts.slice().sort((a, b) => {
      if (a.isCenter !== b.isCenter) return a.isCenter ? -1 : 1;
      return b.investmentScore - a.investmentScore;
    });
    if (!q) return sorted;
    return sorted.filter(
      (d) =>
        d.name.toLocaleLowerCase('tr-TR').includes(q) ||
        d.tierLabel.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [inspectedDistricts, districtSearch]);

  const ownBusinessCountByPlate = useMemo(() => {
    const map = new Map<number, number>();
    for (const b of ownBusinesses) {
      map.set(b.cityPlate, (map.get(b.cityPlate) ?? 0) + 1);
    }
    return map;
  }, [ownBusinesses]);

  const rivalBusinessCountByPlate = useMemo(() => {
    const map = new Map<number, number>();
    for (const c of competitorBusinesses) {
      if (isRealPlayerBusiness(c)) {
        map.set(c.city_plate, (map.get(c.city_plate) ?? 0) + 1);
      }
    }
    return map;
  }, [competitorBusinesses]);

  const visibleOwnPins = useMemo(() => {
    if (viewMode === 'city') {
      return ownBusinesses.filter((b) => b.cityPlate === inspectPlate);
    }
    return ownBusinesses;
  }, [ownBusinesses, viewMode, inspectPlate]);

  const visibleCompetitorPins = useMemo(() => {
    const realRivals = competitorBusinesses.filter(
      (c) => isRealPlayerBusiness(c) && (!currentUserId || c.owner_id !== currentUserId)
    );
    if (viewMode === 'city') {
      return realRivals.filter((c) => c.city_plate === inspectPlate);
    }
    return realRivals;
  }, [competitorBusinesses, currentUserId, viewMode, inspectPlate]);

  const lockedInspectReq = useMemo(() => {
    if (!lockedInspectPlate) return null;
    return getProvinceUnlockRequirement(lockedInspectPlate, unlockedCityPlates);
  }, [lockedInspectPlate, unlockedCityPlates]);

  const districtJobs = useMemo(() => {
    if (!selectedDistrict) return [];
    return generateCityJobListings(inspectPlate, selectedDistrict.name).slice(0, 3);
  }, [inspectPlate, selectedDistrict]);

  const enterCityView = (plate: number, shouldActivateIfUnlocked = true) => {
    const prov = getProvinceByPlate(plate);
    if (shouldActivateIfUnlocked && unlockedSet.has(plate)) {
      onSelectProvince?.(prov);
    }
    setInspectPlate(plate);
    setSelectedDistrict(null);
    setHoveredDistrict(null);
    setDistrictSearch('');
    setViewMode('city');
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleProvinceClick = (plate: number) => {
    if (dragStateRef.current.moved) return;
    soundEngine.playClick();
    if (!unlockedSet.has(plate)) {
      setLockedInspectPlate(plate);
      return;
    }
    setLockedInspectPlate(null);
    enterCityView(plate, true);
  };

  const handleDistrictClick = (district: DistrictVectorShape) => {
    if (dragStateRef.current.moved) return;
    soundEngine.playClick();
    setSelectedDistrict(district);
  };

  const handleInvestInDistrict = (district: DistrictVectorShape) => {
    soundEngine.playClick();
    if (!isInspectedProvinceUnlocked) {
      setLockedInspectPlate(inspectPlate);
      return;
    }
    setSelectedDistrict(null);
    const jitter = ((ownBusinesses.length % 5) - 2) * 0.003;
    onMapClick(district.lat + jitter, district.lng + jitter, district.name);
  };

  // Interactive wheel zoom & click-drag pan inside SVG viewport
  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoomScale((prev) => {
      const next = Math.max(1, Math.min(4.5, Number((prev + delta).toFixed(2))));
      if (next === 1) {
        setPanOffset({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: panOffset.x,
      originPanY: panOffset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    const dxPx = e.clientX - drag.startX;
    const dyPx = e.clientY - drag.startY;
    if (Math.hypot(dxPx, dyPx) > 4) {
      drag.moved = true;
    }
    if (!drag.moved || zoomScale <= 1.01) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const scaleX = viewBoxMetrics.w / rect.width;
    const scaleY = viewBoxMetrics.h / rect.height;
    const maxPanX = viewBoxMetrics.baseSpan * 0.42;
    const maxPanY = viewBoxMetrics.baseSpan * 0.42;
    const nextX = Math.max(-maxPanX, Math.min(maxPanX, drag.originPanX - dxPx * scaleX));
    const nextY = Math.max(-maxPanY, Math.min(maxPanY, drag.originPanY - dyPx * scaleY));
    setPanOffset({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 0);
  };

  const markerScale =
    viewMode === 'city'
      ? Math.max(0.08, (viewBoxMetrics.w / 1000) * 0.95)
      : 1 / Math.sqrt(zoomScale);

  const cityStrokeBase = Math.max(0.06, viewBoxMetrics.w * 0.0024);
  const cityLabelSize = Math.max(0.55, viewBoxMetrics.w * 0.0145);

  return (
    <div
      data-testid="vector-turkey-map"
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#181F29] select-none"
    >
      {/* Top Centered View Mode Switcher: [ Tüm Türkiye (81 İl) ] | [ Sadece Seçili Şehir ] */}
      <div className="pointer-events-none absolute inset-x-0 top-12 z-[510] flex justify-center px-3 sm:top-2.5">
        <div
          role="tablist"
          aria-label="Harita Görünüm Modu"
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-[#334155] bg-[#222B38]/95 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'turkey'}
            data-testid="map-mode-turkey-btn"
            onClick={() => {
              soundEngine.playClick();
              setViewMode('turkey');
              setZoomScale(1);
              setPanOffset({ x: 0, y: 0 });
              setSelectedDistrict(null);
              setHoveredDistrict(null);
              setShowDistrictList(false);
            }}
            className={`flex min-h-[30px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'turkey'
                ? 'bg-[#C8AE7D] text-[#181F29]'
                : 'text-slate-300 hover:text-slate-100'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Tüm Türkiye (81 İl)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'city'}
            data-testid="map-mode-city-btn"
            onClick={() => {
              soundEngine.playClick();
              setViewMode('city');
              setZoomScale(1);
              setPanOffset({ x: 0, y: 0 });
              setLockedInspectPlate(null);
            }}
            className={`flex min-h-[30px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'city'
                ? 'bg-[#7A9E7E] text-[#181F29]'
                : 'text-slate-300 hover:text-slate-100'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>
              Sadece Seçili Şehir ({inspectedProvInfo.name} · {inspectedDistricts.length} İlçe)
            </span>
          </button>
        </div>
      </div>

      {/* CITY MODE TOP-LEFT TOOLBAR: 81-PROVINCE SELECTOR + DISTRICT DIRECTORY TOGGLE */}
      {viewMode === 'city' && (
        <div
          data-testid="city-district-toolbar"
          className="absolute left-3 top-24 z-[505] flex flex-wrap items-center gap-1.5 sm:top-14"
        >
          <div className="flex items-center gap-1.5 rounded-full border border-[#334155] bg-[#222B38]/95 px-2.5 py-1 text-xs text-slate-200">
            <Compass className="h-3.5 w-3.5 text-[#C8AE7D]" strokeWidth={1.5} />
            <select
              aria-label="İl Seç (81 İl)"
              data-testid="city-mode-province-select"
              value={inspectPlate}
              onChange={(e) => {
                soundEngine.playClick();
                enterCityView(Number(e.target.value), true);
              }}
              className="bg-transparent pr-1 text-xs font-semibold text-slate-100 outline-none cursor-pointer"
            >
              {TURKEY_PROVINCES.map((p) => (
                <option key={p.plate} value={p.plate} className="bg-[#181F29] text-slate-100">
                  {p.code} {p.name} ({p.districts.length} ilçe)
                  {unlockedSet.has(p.plate) ? '' : ' 🔒'}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            data-testid="toggle-district-list-btn"
            onClick={() => {
              soundEngine.playClick();
              setShowDistrictList((v) => !v);
            }}
            className={`flex min-h-[30px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
              showDistrictList
                ? 'border-[#C8AE7D]/70 bg-[#C8AE7D]/15 text-[#C8AE7D]'
                : 'border-[#334155] bg-[#222B38]/95 text-slate-200 hover:bg-[#2A3444]'
            }`}
          >
            <List className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>İlçeler ({inspectedDistricts.length})</span>
          </button>

          {!isInspectedProvinceUnlocked && (
            <button
              type="button"
              data-testid="city-mode-unlock-btn"
              onClick={() => {
                soundEngine.playClick();
                setLockedInspectPlate(inspectPlate);
              }}
              className="flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#C8AE7D]/60 bg-[#222B38]/95 px-3 text-[11px] font-semibold text-[#C8AE7D] hover:bg-[#2A3444]"
            >
              <Lock className="h-3 w-3" strokeWidth={1.5} />
              <span>Keşif Modu · Lisans Aç</span>
            </button>
          )}
        </div>
      )}

      {/* COLLAPSIBLE DISTRICT DIRECTORY DRAWER (IN "Sadece Seçili Şehir" MODE) */}
      {viewMode === 'city' && showDistrictList && (
        <aside
          data-testid="district-directory-drawer"
          className="absolute bottom-14 left-3 top-36 z-[515] flex w-[240px] flex-col rounded-[18px] border border-[#334155] bg-[#222B38]/95 p-3 text-slate-100 sm:top-24"
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#C8AE7D]">
                {inspectedProvInfo.code} {inspectedProvInfo.name}
              </div>
              <div className="text-xs font-bold text-slate-100">
                Tüm İlçeler ({inspectedDistricts.length})
              </div>
            </div>
            <button
              type="button"
              aria-label="İlçe Listesini Kapat"
              onClick={() => setShowDistrictList(false)}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#334155] bg-[#181F29] text-slate-300"
            >
              <X className="h-3 w-3" strokeWidth={1.5} />
            </button>
          </div>

          <div className="relative mb-2">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={districtSearch}
              onChange={(e) => setDistrictSearch(e.target.value)}
              placeholder="İlçe ara..."
              className="w-full rounded-[10px] border border-[#334155] bg-[#181F29] py-1.5 pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-[#C8AE7D]"
            />
          </div>

          <div className="panel-scroll flex-1 space-y-1 overflow-y-auto pr-0.5">
            {filteredDistrictList.map((dist) => {
              const isSel = selectedDistrict?.id === dist.id;
              return (
                <button
                  key={dist.id}
                  type="button"
                  data-testid={`district-list-item-${dist.name}`}
                  onClick={() => handleDistrictClick(dist)}
                  onMouseEnter={() => setHoveredDistrict(dist)}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  className={`flex w-full items-center justify-between gap-2 rounded-[10px] border px-2.5 py-1.5 text-left transition-colors ${
                    isSel
                      ? 'border-[#C8AE7D]/70 bg-[#3B574C]/60 text-slate-50'
                      : 'border-[#334155] bg-[#181F29] text-slate-200 hover:border-slate-500 hover:bg-[#1E2734]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] font-semibold">{dist.name}</div>
                    <div className="truncate text-[9.5px] text-slate-400">
                      {dist.tierLabel} · {dist.jobCount} ilan
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono-num text-[10px] font-bold ${getGradeBadgeClass(
                      dist.investmentGrade
                    )}`}
                  >
                    {dist.investmentGrade}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* HOVER FLOATING DISTRICT TOOLTIP PILL */}
      {viewMode === 'city' &&
        hoveredDistrict &&
        hoveredDistrict.id !== selectedDistrict?.id && (
          <div
            data-testid="district-hover-pill"
            className="pointer-events-none absolute bottom-12 left-1/2 z-[500] -translate-x-1/2 rounded-full border border-[#334155] bg-[#222B38]/95 px-3.5 py-1 text-xs text-slate-100 whitespace-nowrap"
          >
            <span className="font-bold text-slate-100">{hoveredDistrict.name}</span>
            <span className="mx-1.5 text-[#334155]">·</span>
            <span className="text-slate-300">{hoveredDistrict.tierLabel}</span>
            <span className="mx-1.5 text-[#334155]">·</span>
            <span className="font-mono-num font-semibold text-[#C8AE7D]">
              {hoveredDistrict.investmentGrade} ({hoveredDistrict.investmentScore}/100)
            </span>
            <span className="mx-1.5 text-[#334155]">·</span>
            <span className="font-mono-num text-[#7A9E7E]">{hoveredDistrict.jobCount} ilan</span>
          </div>
        )}

      {/* Main Responsive Vector SVG Viewport */}
      <div
        onWheel={handleWheelZoom}
        className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#151C25]"
      >
        {/* Subtle cartographic grid lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #2A3647 1px, transparent 1px), linear-gradient(to bottom, #2A3647 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <svg
          ref={svgRef}
          viewBox={svgViewBox}
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`h-full w-full ${zoomScale > 1.01 ? 'cursor-grab active:cursor-grabbing' : ''}`}
          role="img"
          aria-label={
            viewMode === 'turkey'
              ? 'Türkiye 81 İl Resmi Vektörel Haritası'
              : `${inspectedProvInfo.name} Resmi İlçe Sınırları Haritası (${inspectedDistricts.length} İlçe)`
          }
        >
          {/* MODE A: ALL TURKEY (81 OFFICIAL PROVINCES) */}
          {viewMode === 'turkey' && (
            <g>
              {/* Soft Base Land Silhouette */}
              <path
                d={turkeyOutlineD}
                fill="#1D2633"
                stroke="#334155"
                strokeWidth="1.4"
              />

              {/* All 81 Official Province Polygons */}
              {provinceShapes.map((prov) => {
                const isUnlocked = unlockedSet.has(prov.plate);
                const isActive = prov.plate === activePlate;
                const isHovered = prov.plate === hoveredPlate;
                const ownCnt = ownBusinessCountByPlate.get(prov.plate) ?? 0;
                const rivalCnt = rivalBusinessCountByPlate.get(prov.plate) ?? 0;

                const fill = isActive
                  ? '#3A534B'
                  : isUnlocked
                  ? isHovered
                    ? '#435F55'
                    : '#2F4640'
                  : isHovered
                  ? '#263242'
                  : '#1E2733';

                const stroke = isActive
                  ? '#C8AE7D'
                  : isUnlocked
                  ? '#7A9E7E'
                  : isHovered
                  ? '#64748B'
                  : '#334155';

                return (
                  <g
                    key={prov.plate}
                    data-testid={`province-poly-${prov.plate}`}
                    onClick={() => handleProvinceClick(prov.plate)}
                    onMouseEnter={() => setHoveredPlate(prov.plate)}
                    onMouseLeave={() => setHoveredPlate(null)}
                    className="cursor-pointer transition-colors duration-150"
                  >
                    <path
                      d={prov.pathD}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isActive ? 1.5 / zoomScale : isUnlocked ? 1.0 / zoomScale : 0.6 / zoomScale}
                      strokeLinejoin="round"
                    />
                    <title>
                      {prov.code} {prov.name} · {prov.districtCount} İlçe (
                      {isUnlocked ? 'Açık İl' : 'Kilitli İl'})
                      {ownCnt > 0 ? ` · ${ownCnt} Şuben` : ''}
                      {rivalCnt > 0 ? ` · ${rivalCnt} Rakip` : ''}
                    </title>

                    {isUnlocked ? (
                      <g pointerEvents="none">
                        <text
                          x={prov.labelX}
                          y={prov.labelY - 1}
                          textAnchor="middle"
                          fill="#F1F5F9"
                          fontSize={(isActive ? 8.2 : 7.2) / Math.sqrt(zoomScale)}
                          fontWeight="700"
                        >
                          {prov.name}
                        </text>
                        <text
                          x={prov.labelX}
                          y={prov.labelY + 7 / Math.sqrt(zoomScale)}
                          textAnchor="middle"
                          fill="#C8AE7D"
                          fontSize={5.8 / Math.sqrt(zoomScale)}
                          fontWeight="600"
                        >
                          {prov.code} · {prov.districtCount} ilçe
                        </text>
                      </g>
                    ) : (
                      <g
                        transform={`translate(${prov.labelX}, ${prov.labelY}) scale(${1 / Math.sqrt(zoomScale)})`}
                        pointerEvents="none"
                        opacity={isHovered ? 0.98 : 0.55}
                      >
                        {isHovered ? (
                          <text
                            y="2.5"
                            textAnchor="middle"
                            fill="#E2E8F0"
                            fontSize="7"
                            fontWeight="600"
                          >
                            {prov.name} ({prov.districtCount})
                          </text>
                        ) : (
                          <>
                            <rect
                              x="-3.2"
                              y="-0.8"
                              width="6.4"
                              height="4.8"
                              rx="1.1"
                              fill="#181F29"
                              stroke="#64748B"
                              strokeWidth="0.85"
                            />
                            <path
                              d="M -1.8 -0.8 L -1.8 -2.6 A 1.8 1.8 0 0 1 1.8 -2.6 L 1.8 -0.8"
                              fill="none"
                              stroke="#64748B"
                              strokeWidth="0.85"
                            />
                          </>
                        )}
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* MODE B: ONLY SELECTED CITY (OFFICIAL DETAILED DISTRICT BOUNDARIES) */}
          {viewMode === 'city' && (
            <g>
              {/* Subtle neighboring context backdrop */}
              <path
                d={inspectedProvShape.pathD}
                fill="#1A2330"
                stroke="#C8AE7D"
                strokeWidth={cityStrokeBase * 1.9}
                strokeLinejoin="round"
                opacity="0.55"
              />

              {/* All Official District Polygons for Selected Province */}
              {inspectedDistricts.map((dist) => {
                const isSelected = selectedDistrict?.id === dist.id;
                const isHovered = hoveredDistrict?.id === dist.id;
                const { fill, stroke } = getDistrictColors(dist.districtType, isSelected, isHovered);

                const distW = dist.bounds.maxX - dist.bounds.minX;
                const distH = dist.bounds.maxY - dist.bounds.minY;
                const minDim = Math.min(distW, distH);
                // Show full label when district polygon can hold text cleanly (or selected/hovered)
                const showLabel =
                  isSelected ||
                  isHovered ||
                  (distW >= viewBoxMetrics.w * 0.055 && minDim >= viewBoxMetrics.h * 0.042);
                const showSubLabel =
                  isSelected ||
                  (distW >= viewBoxMetrics.w * 0.095 && minDim >= viewBoxMetrics.h * 0.075);

                const adaptiveFontSize = Math.min(
                  cityLabelSize * (dist.isCenter ? 1.08 : 0.94),
                  Math.max(cityLabelSize * 0.56, (distW / Math.max(5, dist.name.length)) * 1.45)
                );

                return (
                  <g
                    key={dist.id}
                    data-testid={`district-poly-${dist.name}`}
                    onClick={() => handleDistrictClick(dist)}
                    onMouseEnter={() => setHoveredDistrict(dist)}
                    onMouseLeave={() => setHoveredDistrict((prev) => (prev?.id === dist.id ? null : prev))}
                    className="cursor-pointer"
                  >
                    <path
                      d={dist.pathD}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={
                        isSelected
                          ? cityStrokeBase * 1.8
                          : isHovered
                            ? cityStrokeBase * 1.4
                            : cityStrokeBase * 0.85
                      }
                      strokeLinejoin="round"
                    />
                    <title>
                      {dist.name} ({dist.tierLabel}) · Yatırım {dist.investmentGrade} (
                      {dist.investmentScore}/100) · {dist.jobCount} İş İlanı
                    </title>

                    {showLabel ? (
                      <g pointerEvents="none">
                        <text
                          x={dist.centerX}
                          y={dist.centerY}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={isSelected || isHovered ? '#F8FAFC' : '#E2E8F0'}
                          fontSize={adaptiveFontSize}
                          fontWeight={dist.isCenter || isSelected ? '700' : '600'}
                        >
                          {dist.name}
                        </text>
                        {showSubLabel && (
                          <text
                            x={dist.centerX}
                            y={dist.centerY + adaptiveFontSize * 1.18}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#C8AE7D"
                            fontSize={adaptiveFontSize * 0.7}
                            fontWeight="600"
                          >
                            {dist.investmentGrade} · {dist.jobCount} ilan
                          </text>
                        )}
                      </g>
                    ) : (
                      <circle
                        cx={dist.centerX}
                        cy={dist.centerY}
                        r={Math.max(0.18, viewBoxMetrics.w * 0.004)}
                        fill={dist.isCenter ? '#C8AE7D' : '#94A3B8'}
                        opacity="0.7"
                        pointerEvents="none"
                      />
                    )}
                  </g>
                );
              })}

              {/* Crisp Outer Province Perimeter */}
              <path
                d={inspectedProvShape.pathD}
                fill="none"
                stroke="#C8AE7D"
                strokeWidth={cityStrokeBase * 1.35}
                strokeLinejoin="round"
                pointerEvents="none"
                opacity="0.75"
              />
            </g>
          )}

          {/* LIVE MULTIPLAYER COMPETITOR PINS (FROM SUPABASE public.businesses) */}
          {visibleCompetitorPins.map((rec) => {
            const pt = projectLatLngToSvg(rec.lat, rec.lng);
            const isSel = rec.id === selectedCompetitorId;
            const blockClickForLockedOverview =
              viewMode === 'turkey' && !unlockedSet.has(rec.city_plate);
            return (
              <g
                key={rec.id}
                transform={`translate(${pt.x}, ${pt.y}) scale(${markerScale})`}
                pointerEvents={blockClickForLockedOverview ? 'none' : 'auto'}
                onClick={(e) => {
                  if (blockClickForLockedOverview) return;
                  e.stopPropagation();
                  soundEngine.playClick();
                  onSelectCompetitor(rec);
                }}
                className={blockClickForLockedOverview ? '' : 'cursor-pointer'}
              >
                <circle
                  r={isSel ? 8.5 : 6.5}
                  fill="#B86B5E"
                  stroke="#F8FAFC"
                  strokeWidth={isSel ? 2.2 : 1.3}
                />
                <text
                  y="2.5"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="6.5"
                  fontWeight="800"
                  pointerEvents="none"
                >
                  S{rec.level}
                </text>
                <title>
                  {rec.business_name} ({rec.owner_name}) · {rec.city_name}/{rec.district}
                </title>
              </g>
            );
          })}

          {/* OWN BUSINESS PINS */}
          {visibleOwnPins.map((biz) => {
            const pt = projectLatLngToSvg(biz.lat, biz.lng);
            const isSel = biz.id === selectedBusinessId;
            return (
              <g
                key={biz.id}
                transform={`translate(${pt.x}, ${pt.y}) scale(${markerScale})`}
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playClick();
                  onSelectOwnBusiness(biz.id);
                }}
                className="cursor-pointer"
              >
                <circle
                  r={isSel ? 10 : 7.8}
                  fill="#7A9E7E"
                  stroke="#C8AE7D"
                  strokeWidth={isSel ? 2.4 : 1.6}
                />
                <text
                  y="2.6"
                  textAnchor="middle"
                  fill="#181F29"
                  fontSize="6.8"
                  fontWeight="800"
                  pointerEvents="none"
                >
                  ★
                </text>
                <title>
                  {biz.customName} (S{biz.level}) · {biz.cityName}/{biz.districtName}
                </title>
              </g>
            );
          })}

          {/* DROPPED PIN INDICATOR */}
          {droppedPin && (
            <g
              transform={`translate(${projectLatLngToSvg(droppedPin.lat, droppedPin.lng).x}, ${
                projectLatLngToSvg(droppedPin.lat, droppedPin.lng).y
              }) scale(${markerScale})`}
            >
              <circle r="11" fill="#C8AE7D" opacity="0.25" />
              <circle r="6" fill="#C8AE7D" stroke="#181F29" strokeWidth="1.8" />
            </g>
          )}
        </svg>
      </div>

      {/* Bottom-Left Compact Legend + Nationwide Counter */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[480] flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#334155] bg-[#222B38]/95 px-3 py-1.5 text-[11px] text-slate-300">
          <span className="font-semibold text-[#C8AE7D]">
            İl: {unlockedCityPlates.length}/81
          </span>
          <span aria-hidden="true" className="text-[#334155]">·</span>
          <span className="hidden text-slate-400 lg:inline">
            {totalNationwideDistricts} İlçe
          </span>
          <span aria-hidden="true" className="hidden text-[#334155] lg:inline">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-[#7A9E7E]" />
            {ownBusinesses.length}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-[#B86B5E]" />
            {competitorBusinesses.filter((c) => isRealPlayerBusiness(c)).length}
          </span>
          <span className="hidden items-center gap-1 text-[#7A9E7E] xl:inline-flex">
            <Radio className="h-3 w-3" strokeWidth={1.5} />
            {roomStatus === 'live' ? 'Canlı' : '...'}
          </span>
        </div>
      </div>

      {/* Bottom-Right District Archetype Legend in City Mode */}
      {viewMode === 'city' && (
        <div className="pointer-events-none absolute bottom-3 right-3 z-[480] hidden items-center gap-2.5 rounded-full border border-[#334155] bg-[#222B38]/95 px-3 py-1.5 text-[10.5px] text-slate-300 lg:flex">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#6A8E7A] bg-[#2A3F3A]" />
            Merkez
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#738FA8] bg-[#253849]" />
            Turizm
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#9E8D6C] bg-[#2E3543]" />
            Sanayi & Ticaret
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#475569] bg-[#1F2A37]" />
            Gelişen
          </span>
        </div>
      )}

      {/* Left Vertical Zoom Controls (hidden while district directory drawer is open to avoid overlap) */}
      {!showDistrictList && (
        <div className="absolute left-3 top-1/2 z-[480] flex -translate-y-1/2 flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setZoomScale((z) => Math.min(4.5, Number((z + 0.4).toFixed(2))))}
            aria-label="Haritayı Yakınlaştır"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#334155] bg-[#222B38] text-slate-200 hover:bg-[#2A3444]"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() =>
              setZoomScale((z) => {
                const next = Math.max(1, Number((z - 0.4).toFixed(2)));
                if (next === 1) setPanOffset({ x: 0, y: 0 });
                return next;
              })
            }
            aria-label="Haritayı Uzaklaştır"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#334155] bg-[#222B38] text-slate-200 hover:bg-[#2A3444]"
          >
            <Minus className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoomScale(1);
              setPanOffset({ x: 0, y: 0 });
            }}
            aria-label="Görünümü Sıfırla"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#334155] bg-[#222B38] text-slate-200 hover:bg-[#2A3444]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* LOCKED PROVINCE UNLOCK REQUIREMENTS MODAL (WITH DISTRICT MAP INSPECTION OPTION) */}
      {lockedInspectReq && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="locked-province-modal"
          className="absolute inset-0 z-[540] flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-sm rounded-[20px] border border-[#334155] bg-[#222B38] p-5 text-slate-100">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#334155] bg-[#181F29] text-[#C8AE7D]">
                  <Lock className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">
                    {String(lockedInspectReq.plate).padStart(2, '0')} {lockedInspectReq.cityName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lockedInspectReq.region} · {getProvinceDistrictShapes(lockedInspectReq.plate).length} Resmi İlçe
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setLockedInspectPlate(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#334155] bg-[#181F29] text-slate-300"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-[14px] border border-[#334155] bg-[#181F29] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Gereken Seviye</span>
                <span
                  className={`font-mono-num font-bold ${
                    playerLevel >= lockedInspectReq.requiredLevel
                      ? 'text-[#7A9E7E]'
                      : 'text-[#B86B5E]'
                  }`}
                >
                  Seviye {lockedInspectReq.requiredLevel} (Mevcut: {playerLevel})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">İl Ticaret Lisansı Bedeli</span>
                <span
                  className={`font-mono-num font-bold ${
                    playerCash >= lockedInspectReq.licenseCost
                      ? 'text-[#C8AE7D]'
                      : 'text-[#B86B5E]'
                  }`}
                >
                  {formatTL(lockedInspectReq.licenseCost)}
                </span>
              </div>
            </div>

            <div className="mt-3.5 flex flex-col gap-2">
              <button
                type="button"
                data-testid="inspect-locked-province-districts-btn"
                onClick={() => {
                  soundEngine.playClick();
                  const targetPlate = lockedInspectReq.plate;
                  setLockedInspectPlate(null);
                  enterCityView(targetPlate, false);
                }}
                className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-[12px] border border-[#7E96B0]/60 bg-[#181F29] px-4 text-xs font-semibold text-slate-100 hover:bg-[#2A3444]"
              >
                <Eye className="h-4 w-4 text-[#7E96B0]" strokeWidth={1.5} />
                <span>İlçe Haritasını & Fırsatları İncele</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLockedInspectPlate(null)}
                  className="min-h-[40px] rounded-[12px] border border-[#334155] bg-[#181F29] px-4 text-xs font-semibold text-slate-300"
                >
                  Kapat
                </button>
                <button
                  type="button"
                  data-testid="unlock-province-confirm-btn"
                  disabled={
                    playerLevel < lockedInspectReq.requiredLevel ||
                    playerCash < lockedInspectReq.licenseCost
                  }
                  onClick={() => {
                    const targetPlate = lockedInspectReq.plate;
                    onUnlockProvince?.(targetPlate);
                    setLockedInspectPlate(null);
                    enterCityView(targetPlate, true);
                  }}
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-[#C8AE7D] px-4 text-xs font-bold text-[#181F29] hover:bg-[#D2BB8E] disabled:opacity-45"
                >
                  <Unlock className="h-4 w-4" strokeWidth={1.75} />
                  <span>İl Lisansını Aç</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SELECTED DISTRICT OPPORTUNITIES & INVESTMENT PANEL */}
      {viewMode === 'city' && selectedDistrict && (
        <aside
          data-testid="district-opportunities-panel"
          className="panel-scroll absolute right-3 top-14 z-[530] max-h-[calc(100%-72px)] w-[min(370px,calc(100%-24px))] overflow-y-auto rounded-[20px] border border-[#334155] bg-[#222B38] p-4 text-slate-100"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#C8AE7D]">
                  {inspectedProvInfo.name} · {selectedDistrict.tierLabel}
                </span>
                <span
                  data-testid="district-investment-grade"
                  className={`rounded-md border px-1.5 py-0.5 font-mono-num text-[10px] font-bold ${getGradeBadgeClass(
                    selectedDistrict.investmentGrade
                  )}`}
                >
                  Yatırım {selectedDistrict.investmentGrade} · {selectedDistrict.investmentScore}/100
                </span>
              </div>
              <h3 className="mt-0.5 text-base font-bold text-slate-100">{selectedDistrict.name}</h3>
            </div>
            <button
              type="button"
              aria-label="İlçe Panelini Kapat"
              onClick={() => setSelectedDistrict(null)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#334155] bg-[#181F29] text-slate-300"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
            {selectedDistrict.summaryNote}
          </p>

          {/* 4 Investment Potential Metrics */}
          <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs">
            <div className="rounded-[12px] border border-[#334155] bg-[#181F29] px-2.5 py-2">
              <div className="text-[10px] text-slate-400">Yaya Trafiği</div>
              <div className="mt-0.5 font-mono-num font-bold text-[#7A9E7E]">
                {selectedDistrict.footTraffic.toFixed(2)}x
              </div>
            </div>
            <div className="rounded-[12px] border border-[#334155] bg-[#181F29] px-2.5 py-2">
              <div className="text-[10px] text-slate-400">Ticari Talep</div>
              <div className="mt-0.5 font-mono-num font-bold text-[#C8AE7D]">
                {selectedDistrict.businessDemand.toFixed(2)}x
              </div>
            </div>
            <div className="rounded-[12px] border border-[#334155] bg-[#181F29] px-2.5 py-2">
              <div className="text-[10px] text-slate-400">Turizm Potansiyeli</div>
              <div className="mt-0.5 font-mono-num font-bold text-[#7E96B0]">
                {selectedDistrict.tourismPotential.toFixed(2)}x
              </div>
            </div>
            <div className="rounded-[12px] border border-[#334155] bg-[#181F29] px-2.5 py-2">
              <div className="text-[10px] text-slate-400">Arsa / Kira Endeksi</div>
              <div className="mt-0.5 font-mono-num font-bold text-slate-200">
                {selectedDistrict.landMultiplier.toFixed(2)}x
              </div>
            </div>
          </div>

          {/* Recommended Investment Sectors */}
          <div className="mt-2.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-300">
              <TrendingUp className="h-3.5 w-3.5 text-[#7A9E7E]" strokeWidth={1.5} />
              <span>Önerilen Yatırım Sektörleri</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {selectedDistrict.recommendedSectors.map((sector) => (
                <span
                  key={sector}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#334155] bg-[#181F29] px-2 py-0.5 text-[10.5px] font-medium text-slate-200"
                >
                  <Building2 className="h-3 w-3 text-[#C8AE7D]" strokeWidth={1.5} />
                  {sector}
                </span>
              ))}
            </div>
          </div>

          {/* District Job Listings Preview */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-[#7E96B0]" strokeWidth={1.5} />
                <span>İlçe İş İlanları ({selectedDistrict.jobCount} Aktif)</span>
              </span>
              <span className="font-mono-num text-[10px] text-slate-400">
                Ort. {formatTL(selectedDistrict.avgDailyWage)}/gün
              </span>
            </div>
            {districtJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between rounded-[10px] border border-[#334155] bg-[#181F29] px-2.5 py-1.5 text-[11px]"
              >
                <span className="truncate text-slate-200">{job.title}</span>
                <span className="shrink-0 font-mono-num font-bold text-[#7A9E7E]">
                  {formatTL(job.dailyWage)}/gün
                </span>
              </div>
            ))}
          </div>

          {isInspectedProvinceUnlocked ? (
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="district-open-jobs-btn"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenDistrictJobs?.(inspectPlate, selectedDistrict.name);
                }}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-[12px] border border-[#7E96B0]/60 bg-[#181F29] px-3 text-xs font-semibold text-slate-100 hover:bg-[#2A3444]"
              >
                <Briefcase className="h-3.5 w-3.5 text-[#C8AE7D]" strokeWidth={1.5} />
                <span>İş İlanları</span>
              </button>

              <button
                type="button"
                data-testid="district-invest-branch-btn"
                onClick={() => handleInvestInDistrict(selectedDistrict)}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-[12px] bg-[#C8AE7D] px-3 text-xs font-bold text-[#181F29] hover:bg-[#D2BB8E]"
              >
                <Store className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Şube Kur</span>
              </button>
            </div>
          ) : (
            <div className="mt-3.5 space-y-2">
              <div className="rounded-[10px] border border-[#334155] bg-[#181F29] px-3 py-2 text-[11px] text-slate-400">
                Bu ilde şube açmak veya vardiya almak için önce{' '}
                <strong className="text-slate-200">{inspectedProvInfo.name}</strong> ticaret lisansını açın.
              </div>
              <button
                type="button"
                data-testid="district-unlock-province-cta"
                onClick={() => {
                  soundEngine.playClick();
                  setLockedInspectPlate(inspectPlate);
                }}
                className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-[12px] bg-[#C8AE7D] px-3 text-xs font-bold text-[#181F29] hover:bg-[#D2BB8E]"
              >
                <Unlock className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{inspectedProvInfo.name} Lisansını İncele & Aç</span>
              </button>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
