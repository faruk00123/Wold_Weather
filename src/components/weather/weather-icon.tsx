import {
  Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Sun, CloudSun, Moon,
} from 'lucide-react';
import { weatherGroup } from '@/lib/weather-codes';
import { cn } from '@/lib/utils';

const icons = {
  clear: Sun,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
};

const colors = {
  clear: 'text-amber-300',
  cloud: 'text-slate-300',
  fog: 'text-slate-400',
  drizzle: 'text-sky-300',
  rain: 'text-blue-300',
  snow: 'text-cyan-100',
  storm: 'text-violet-300',
};

export function WeatherIcon({
  code,
  isDay = true,
  className,
  size = 22,
}: {
  code: number;
  isDay?: boolean;
  className?: string;
  size?: number;
}) {
  const group = weatherGroup(code);
  const Icon = group === 'clear' && !isDay ? Moon : group === 'cloud' ? CloudSun : icons[group] ?? Cloud;
  return <Icon size={size} strokeWidth={1.7} className={cn(colors[group], className)} aria-hidden="true" />;
}
