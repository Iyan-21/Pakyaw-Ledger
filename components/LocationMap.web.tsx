import React from 'react';

const OpenStreetMapFrame = 'iframe' as unknown as React.ComponentType<{
  title: string;
  src: string;
  style: React.CSSProperties;
}>;

export default function LocationMap(_props: { onChoose: () => void }) {
  return (
    <OpenStreetMapFrame
      title="OpenStreetMap centered on Cebu City"
      src="https://www.openstreetmap.org/export/embed.html?bbox=123.84%2C10.28%2C123.94%2C10.35&layer=mapnik&marker=10.3157%2C123.8854"
      style={{ width: '100%', height: 178, border: 0, display: 'block' }}
    />
  );
}
