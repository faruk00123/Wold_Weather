export type WeatherGroup = 'clear' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

const GROUPS: Record<number, WeatherGroup> = {
  0: 'clear', 1: 'clear', 2: 'cloud', 3: 'cloud',
  45: 'fog', 48: 'fog',
  51: 'drizzle', 53: 'drizzle', 55: 'drizzle', 56: 'drizzle', 57: 'drizzle',
  61: 'rain', 63: 'rain', 65: 'rain', 66: 'rain', 67: 'rain',
  71: 'snow', 73: 'snow', 75: 'snow', 77: 'snow',
  80: 'rain', 81: 'rain', 82: 'rain', 85: 'snow', 86: 'snow',
  95: 'storm', 96: 'storm', 99: 'storm',
};

export function weatherGroup(code: number): WeatherGroup {
  return GROUPS[code] ?? 'cloud';
}

const LABELS: Record<number, string> = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Dense drizzle',
  56: 'Freezing drizzle', 57: 'Dense freezing drizzle', 61: 'Light rain', 63: 'Rain',
  65: 'Heavy rain', 66: 'Freezing rain', 67: 'Heavy freezing rain', 71: 'Light snow',
  73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Rain showers', 81: 'Rain showers',
  82: 'Violent showers', 85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm',
  96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
};

export function weatherLabel(code: number) {
  return LABELS[code] ?? 'Cloudy';
}

/** A visual intensity from 0 (calm) to 1 (severe), used by markers and map layers. */
export function weatherIntensity(code: number) {
  const group = weatherGroup(code);
  const base: Record<WeatherGroup, number> = {
    clear: 0.05, cloud: 0.25, fog: 0.4, drizzle: 0.45, rain: 0.7, snow: 0.65, storm: 1,
  };
  const extreme = [65, 67, 75, 82, 86, 95, 96, 99].includes(code) ? 0.25 : 0;
  return Math.min(1, (base[group] ?? 0.25) + extreme);
}
