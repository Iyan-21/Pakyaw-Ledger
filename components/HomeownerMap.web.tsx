import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getServiceArea } from '../constants/serviceAreas';
import { TRADE_OPTIONS, type WorkerListing } from '../constants/types';
import type { ThemeColors } from '../constants/theme';

const OpenStreetMapFrame = 'iframe' as unknown as React.ComponentType<{
  title: string;
  src: string;
  style: React.CSSProperties;
}>;

type Props = {
  workers: WorkerListing[];
  selectedWorkerId: string | null;
  onSelectWorker: (worker: WorkerListing) => void;
  colors?: ThemeColors;
};

export default function HomeownerMap({ workers, selectedWorkerId, onSelectWorker, colors }: Props) {
  const activeWorker = workers.find((item) => item.user_id === selectedWorkerId) ?? workers[0] ?? null;
  const area = getServiceArea(activeWorker?.service_area);
  const lat = activeWorker?.blurred_latitude ?? area.latitude;
  const lng = activeWorker?.blurred_longitude ?? area.longitude;

  return (
    <View style={styles.wrap}>
      <View style={styles.frameWrap}>
        <OpenStreetMapFrame
          title="Cebu approximate worker zones"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${area.bounds}&layer=mapnik&marker=${lat}%2C${lng}`}
          style={{ width: '100%', height: 210, border: 0, display: 'block' }}
        />
      </View>
      {workers.length > 0 ? (
        <View style={styles.pinBar}>
          {workers.map((worker) => {
            const tradeColor = TRADE_OPTIONS.find((item) => item.label === worker.trade)?.color ?? '#0F6B63';
            const selected = worker.user_id === activeWorker?.user_id;
            return (
              <Pressable
                key={worker.user_id}
                onPress={() => onSelectWorker(worker)}
                style={[
                  styles.pinChip,
                  {
                    borderColor: selected ? (colors?.teal ?? '#0F6B63') : (colors?.line ?? '#D3DFDA'),
                    backgroundColor: selected ? (colors?.tealLight ?? '#DAEFEA') : (colors?.paper ?? '#FFFFFF'),
                  },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: worker.availability === 'available' ? '#1B7F47' : '#B87D00' }]} />
                <Text style={[styles.pinText, { color: tradeColor }]}>{worker.display_name}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  frameWrap: { width: '100%', height: 210, overflow: 'hidden', borderRadius: 16 },
  pinBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  pinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pinText: { fontSize: 12, fontWeight: '800' },
});
