import React from 'react';
import { getServiceArea, type ServiceArea } from '../constants/serviceAreas';

const OpenStreetMapFrame = 'iframe' as unknown as React.ComponentType<{
  title: string;
  src: string;
  style: React.CSSProperties;
}>;

export default function LocationMap({ area }: { area: ServiceArea | null }) {
  const selectedArea = getServiceArea(area);
  return (
    <OpenStreetMapFrame
      title={`OpenStreetMap centered on ${selectedArea.label}`}
      src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedArea.bounds}&layer=mapnik&marker=${selectedArea.latitude}%2C${selectedArea.longitude}`}
      style={{ width: '100%', height: 178, border: 0, display: 'block' }}
    />
  );
}
