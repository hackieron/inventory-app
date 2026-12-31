import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** One hand for every icon: 24 grid, round ends, same line. Each entry is a list of paths. */
const PATHS = {
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  plus: ['M12 5v14M5 12h14'],
  back: ['M15 5l-7 7 7 7'],
  chevron: ['M9 5l7 7-7 7'],
  down: ['M5 9l7 7 7-7'],
  up: ['M5 15l7-7 7 7'],
  close: ['M6 6l12 12M18 6L6 18'],
  check: ['M5 12.500l4.500 4.500L19 7.500'],
  pencil: ['M4 20h4L19 9l-4-4L4 16z'],
  pin: ['M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z', 'M12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z'],
  box: ['M12 3l8 4.500v9L12 21l-8-4.500v-9z', 'M4 7.500l8 4.500 8-4.500M12 12v9'],
  swap: ['M4 8h14l-4-4M20 16H6l4 4'],
  people: ['M9 4.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', 'M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.800 3 5.500'],
  person: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21c0-5 4-7 8-7s8 2 8 7'],
  camera: ['M4 8h3.500L9 5.500h6L16.500 8H20v11H4z', 'M12 10a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400z'],
  image: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 2.500-2.500L20 17', 'M15.500 8.500h.01'],
  calendar: ['M4 6h16v14H4z', 'M4 10.500h16M8 3.500V7M16 3.500V7'],
  eye: ['M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z', 'M12 9.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z'],
  eyeOff: ['M4 4l16 16', 'M9.500 6a9 9 0 0 1 2.500-.4c6 0 9.500 6.400 9.500 6.400a16 16 0 0 1-2.600 3.300M6.200 7.700A15.500 15.500 0 0 0 2.500 12S6 18.500 12 18.500a9.500 9.500 0 0 0 4.200-1'],
  alert: ['M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17z', 'M12 8v5M12 16.200v.01'],
  locate: ['M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z', 'M12 2.500V6M12 18v3.500M2.500 12H6M18 12h3.500'],
  turn: ['M20 12c0 2.200-3.600 4-8 4s-8-1.800-8-4 3.600-4 8-4c2 0 3.800.4 5.200 1', 'M17.800 5.500L17.500 9.200l-3.700.3'],
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, color, width = 1.8 }: { name: IconName; size?: number; color: ColorValue; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      {PATHS[name].map((d) => (
        <Path key={d} d={d} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  );
}
