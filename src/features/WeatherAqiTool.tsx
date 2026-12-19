import React, { useEffect, useState } from 'react';
import { CloudSun, Wind, Droplets, Search, Gauge } from 'lucide-react';
import {
  getWeatherAndAqi,
  type IndianCityPreset,
  MAJOR_INDIAN_CITIES,
  searchIndianCities,
  type WeatherAndAqi,
} from '../services/indiaApis';
import { ErrorBanner, LoadingGrid, PageHeader } from '../components/ui';

function getAqiInfo(aqi: number) {
  if (aqi <= 50) return { label: 'Good', color: 'bg-emerald-50 text-emerald-800 border-emerald-200', bar: 'bg-emerald-500', tip: 'Air quality is clean and safe for outdoor activity.' };
  if (aqi <= 100) return { label: 'Moderate', color: 'bg-amber-50 text-amber-800 border-amber-200', bar: 'bg-amber-500', tip: 'Acceptable air quality; sensitive groups should pace outdoor exertion.' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive', color: 'bg-orange-50 text-orange-800 border-orange-200', bar: 'bg-orange-500', tip: 'Limit prolonged outdoor exertion if you have respiratory sensitivity.' };
  if (aqi <= 200) return { label: 'Unhealthy', color: 'bg-rose-50 text-rose-800 border-rose-200', bar: 'bg-rose-500', tip: 'Consider wearing a mask outdoors and keeping windows closed.' };
  return { label: 'Very Unhealthy / Hazardous', color: 'bg-purple-50 text-purple-900 border-purple-200', bar: 'bg-purple-600', tip: 'Avoid outdoor exercise; use air purification indoors if possible.' };
}

function describeWeatherCode(code: number) {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Fog / Mist';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow / Hail';
  if (code <= 82) return 'Rain showers';
  return 'Thunderstorm';
}

export function WeatherAqiTool({ initialCity }: { initialCity?: string }) {
  const matchedPreset = initialCity
    ? MAJOR_INDIAN_CITIES.find((c) => c.name.toLowerCase() === initialCity.toLowerCase())
    : undefined;
  const [selectedCity, setSelectedCity] = useState<IndianCityPreset>(
    matchedPreset || MAJOR_INDIAN_CITIES[0]
  );
  const [data, setData] = useState<WeatherAndAqi | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<IndianCityPreset[]>([]);

  useEffect(() => {
    if (initialCity) {
      const preset = MAJOR_INDIAN_CITIES.find(
        (c) => c.name.toLowerCase() === initialCity.toLowerCase()
      );
      if (preset) {
        setSelectedCity(preset);
      } else {
        searchIndianCities(initialCity)
          .then((found) => {
            if (found[0]) setSelectedCity(found[0]);
          })
          .catch(() => {});
      }
    }
  }, [initialCity]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getWeatherAndAqi(selectedCity.lat, selectedCity.lon)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError('Unable to fetch weather and AQI right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCity]);

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchText.trim()) return;
    try {
      const found = await searchIndianCities(searchText);
      setSearchResults(found);
    } catch {
      setSearchResults([]);
    }
  };

  const aqiMeta = data ? getAqiInfo(data.usAqi) : null;

  return (
    <div className="space-y-8">
      <PageHeader
        category="Daily Essentials"
        title="India Weather & Air Quality (AQI)"
        description="Check live temperature, humidity, wind, and US AQI / PM2.5 levels across Indian metros or any town in India."
        apiName="Open-Meteo Weather & Air Quality"
      />

      <div className="tactile-card rounded-3xl p-6 sm:p-8 space-y-5">
        <form onSubmit={handleCitySearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search any Indian city or town (e.g. Surat, Nagpur, Guwahati)"
              className="w-full rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] py-3 pr-4 pl-11 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="tactile-btn cursor-pointer rounded-2xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            Find City
          </button>
        </form>

        {searchResults.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {searchResults.map((c, i) => (
              <button
                key={`${c.name}-${i}`}
                type="button"
                onClick={() => {
                  setSelectedCity(c);
                  setSearchResults([]);
                }}
                className="tactile-btn cursor-pointer rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-800 hover:bg-orange-100"
              >
                {c.name}, {c.state}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          {MAJOR_INDIAN_CITIES.map((city) => {
            const active = city.name === selectedCity.name && city.state === selectedCity.state;
            return (
              <button
                key={city.name}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`tactile-btn cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold ${
                  active
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'border border-[#E8E4DC] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {city.name}
              </button>
            );
          })}
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && <LoadingGrid count={2} />}

      {!loading && data && aqiMeta && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="tactile-card rounded-3xl p-6 sm:p-8">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                  {selectedCity.state}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-zinc-900">{selectedCity.name}</h2>
                <p className="mt-1 text-sm font-medium text-zinc-500">
                  {describeWeatherCode(data.weatherCode)}
                </p>
              </div>
              <div className="rounded-2xl bg-orange-50 p-3 text-orange-600">
                <CloudSun className="h-7 w-7" />
              </div>
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-mono text-5xl font-bold tracking-tight text-zinc-900">
                {Math.round(data.temperature)}°C
              </span>
              <span className="text-sm font-medium text-zinc-500">
                Feels like {Math.round(data.apparentTemperature)}°C
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#F0ECE4] pt-5">
              <div className="flex items-center gap-3">
                <Droplets className="h-5 w-5 text-sky-600" />
                <div>
                  <div className="text-xs text-zinc-400">Humidity</div>
                  <div className="font-mono text-sm font-bold text-zinc-800">{data.humidity}%</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Wind className="h-5 w-5 text-teal-600" />
                <div>
                  <div className="text-xs text-zinc-400">Wind Speed</div>
                  <div className="font-mono text-sm font-bold text-zinc-800">
                    {data.windSpeed} km/h
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="tactile-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                    Air Quality Index (US AQI)
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="font-mono text-4xl font-bold text-zinc-900">
                      {Math.round(data.usAqi)}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${aqiMeta.color}`}
                    >
                      {aqiMeta.label}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#FAF9F6] p-3 text-zinc-600 border border-[#E8E4DC]">
                  <Gauge className="h-7 w-7" />
                </div>
              </div>

              <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                <div
                  className={`h-full rounded-full ${aqiMeta.bar}`}
                  style={{ width: `${Math.min(100, (data.usAqi / 300) * 100)}%` }}
                />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-600">{aqiMeta.tip}</p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#F0ECE4] pt-5">
              <div>
                <div className="text-xs text-zinc-400">PM2.5</div>
                <div className="font-mono text-sm font-bold text-zinc-800">
                  {data.pm25.toFixed(1)} µg/m³
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-400">PM10</div>
                <div className="font-mono text-sm font-bold text-zinc-800">
                  {data.pm10.toFixed(1)} µg/m³
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
