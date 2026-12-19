import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, MapPin, Building2, Search, Navigation, Loader2 } from 'lucide-react';
import { type EvCity, type EvStation, getEvCities, getEvStations } from '../services/indiaApis';
import { CopyButton, ErrorBanner, LoadingGrid, PageHeader } from '../components/ui';

export function EvChargingTool() {
  const [cities, setCities] = useState<EvCity[]>([]);
  const [cityFilter, setCityFilter] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('Bengaluru');
  const [stations, setStations] = useState<EvStation[]>([]);
  const [totalStations, setTotalStations] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeStationId, setActiveStationId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdRef = useRef<Map<string, L.CircleMarker>>(new Map());

  useEffect(() => {
    getEvCities()
      .then((list) => {
        const sorted = [...list].sort((a, b) => b.stations - a.stations);
        setCities(sorted);
      })
      .catch(() => {
        // non-fatal
      });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setPage(1);
    setActiveStationId(null);

    getEvStations(selectedCity, undefined, 100, 1)
      .then((res) => {
        if (!active) return;
        setStations(res.stations);
        setTotalStations(res.total);
        setTotalPages(res.totalPages);
      })
      .catch(() => {
        if (active) setError('Could not load EV charging stations for this city.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCity]);

  const loadMore = async () => {
    if (loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await getEvStations(selectedCity, undefined, 100, nextPage);
      setStations((prev) => [...prev, ...res.stations]);
      setPage(nextPage);
    } catch {
      setError('Could not load additional stations.');
    } finally {
      setLoadingMore(false);
    }
  };

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [12.9716, 77.5946],
      zoom: 12,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Update map markers whenever stations change
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerByIdRef.current.clear();

    const coords: Array<[number, number]> = [];

    for (const st of stations) {
      if (typeof st.latitude !== 'number' || typeof st.longitude !== 'number') continue;
      const latlng: [number, number] = [st.latitude, st.longitude];
      coords.push(latlng);

      const marker = L.circleMarker(latlng, {
        radius: 7,
        color: '#0F766E',
        weight: 2,
        fillColor: '#14B8A6',
        fillOpacity: 0.85,
      });

      const powerBadge = st.max_power_kw ? `${st.max_power_kw} kW` : '';
      const stds = st.standards?.join(', ') || '';
      const popupHtml = `
        <div style="font-family: system-ui, sans-serif; min-width: 190px; max-width: 250px;">
          <div style="font-weight: 700; color: #0F766E; font-size: 13px; margin-bottom: 4px;">
            ${st.operator || 'Public Charger'} ${powerBadge ? `· ${powerBadge}` : ''}
          </div>
          <div style="font-size: 12px; color: #18181B; line-height: 1.4; margin-bottom: 4px;">
            ${st.address}
          </div>
          ${stds ? `<div style="font-size: 11px; color: #52525B; margin-bottom: 6px;">Standards: ${stds}</div>` : ''}
          <a href="https://www.google.com/maps/search/?api=1&query=${st.latitude},${st.longitude}" target="_blank" rel="noopener noreferrer" style="font-size: 11px; font-weight: 600; color: #EA580C; text-decoration: none;">
            Open in Google Maps →
          </a>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => setActiveStationId(st.id));
      marker.addTo(layer);
      markerByIdRef.current.set(st.id, marker);
    }

    if (coords.length > 0) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }, [stations]);

  const focusStationOnMap = (st: EvStation) => {
    if (!mapRef.current || typeof st.latitude !== 'number' || typeof st.longitude !== 'number') {
      return;
    }
    setActiveStationId(st.id);
    mapRef.current.setView([st.latitude, st.longitude], 15, { animate: true });
    const marker = markerByIdRef.current.get(st.id);
    marker?.openPopup();
    mapContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const topCities = cities
    .filter((c) => c.city.toLowerCase().includes(cityFilter.toLowerCase()))
    .slice(0, 14);

  const mappableCount = stations.filter(
    (s) => typeof s.latitude === 'number' && typeof s.longitude === 'number'
  ).length;

  return (
    <div className="space-y-8">
      <PageHeader
        category="Mobility & Bharat"
        title="India EV Charging Station Finder"
        description="Locate public electric vehicle charging stations on an interactive map across Indian cities with operator and power specs."
        apiName="India EV Charging Stations"
      />

      <div className="tactile-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            placeholder="Filter Indian cities with EV chargers (e.g. Chennai, Bengaluru, Delhi, Mumbai, Pune)"
            className="w-full rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] py-3 pr-4 pl-11 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {topCities.map((c) => {
            const active = c.city === selectedCity;
            return (
              <button
                key={`${c.city}-${c.state_code}`}
                type="button"
                onClick={() => setSelectedCity(c.city)}
                className={`tactile-btn cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  active
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'border border-[#E8E4DC] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {c.city} <span className="opacity-70">({c.stations})</span>
              </button>
            );
          })}
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Interactive Map */}
      <div className="tactile-card overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0ECE4] px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">
              {selectedCity} Charging Map
            </h2>
            <p className="text-xs text-zinc-500">
              {loading
                ? 'Loading station coordinates...'
                : `${mappableCount} of ${stations.length} loaded stations pinned (${totalStations} total in ${selectedCity})`}
            </p>
          </div>
          {page < totalPages && !loading && (
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>
                {loadingMore
                  ? 'Loading...'
                  : `Load more (${stations.length} / ${totalStations})`}
              </span>
            </button>
          )}
        </div>
        <div ref={mapContainerRef} className="h-[380px] w-full z-10" />
      </div>

      {loading && <LoadingGrid count={6} />}

      {!loading && stations.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold tracking-wide text-zinc-500 uppercase">
              Showing {stations.length} of {totalStations} stations in {selectedCity}
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stations.map((st) => {
              const isSelected = st.id === activeStationId;
              return (
                <div
                  key={st.id}
                  className={`tactile-card tactile-card-interactive flex flex-col justify-between rounded-2xl p-6 ${
                    isSelected ? 'ring-2 ring-teal-600/80' : ''
                  }`}
                >
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                        <Zap className="h-3.5 w-3.5" />
                        {st.operator || 'Public Charger'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {st.max_power_kw && (
                          <span className="rounded-full bg-orange-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-orange-800">
                            {st.max_power_kw} kW
                          </span>
                        )}
                        <span className="rounded-full border border-[#E8E4DC] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-medium text-zinc-500 capitalize">
                          {st.ownership || 'public'}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed font-semibold text-zinc-900">
                      {st.address}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {st.city}, {st.district} · {st.state}
                    </p>
                    {st.standards && st.standards.length > 0 && (
                      <p className="mt-2 font-mono text-[11px] text-zinc-500">
                        {st.standards.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F0ECE4] pt-3">
                    {typeof st.latitude === 'number' && typeof st.longitude === 'number' ? (
                      <button
                        type="button"
                        onClick={() => focusStationOnMap(st)}
                        className="tactile-btn inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>Pin on Map</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                        <Building2 className="h-3.5 w-3.5" />
                        {st.state_code}
                      </span>
                    )}
                    <CopyButton value={`${st.operator}: ${st.address}, ${st.city}`} label="Copy" />
                  </div>
                </div>
              );
            })}
          </div>

          {page < totalPages && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[#E8E4DC] bg-white px-6 py-3 text-sm font-semibold text-zinc-800 hover:border-teal-400 disabled:opacity-60"
              >
                {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {loadingMore
                    ? 'Loading more stations...'
                    : `Load next 100 stations (${stations.length} of ${totalStations} shown)`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
