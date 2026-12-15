export type ServiceArea = 'north' | 'central' | 'south';

export const SERVICE_AREAS: { id: ServiceArea; label: string; latitude: number; longitude: number; bounds: string }[] = [
  { id: 'north', label: 'North zone', latitude: 10.36, longitude: 123.90, bounds: '123.86%2C10.32%2C123.95%2C10.40' },
  { id: 'central', label: 'Central zone', latitude: 10.3157, longitude: 123.8854, bounds: '123.84%2C10.28%2C123.94%2C10.35' },
  { id: 'south', label: 'South zone', latitude: 10.27, longitude: 123.87, bounds: '123.82%2C10.23%2C123.92%2C10.31' },
];

export function getServiceArea(area: ServiceArea | null | undefined) {
  return SERVICE_AREAS.find((item) => item.id === area) ?? SERVICE_AREAS[1];
}
