import MapView, { Marker, UrlTile } from 'react-native-maps';
import { StyleSheet, View } from 'react-native';
import { getServiceArea } from '../constants/serviceAreas';
import { TRADE_OPTIONS, type WorkerListing } from '../constants/types';
import type { ThemeColors } from '../constants/theme';

type Props = {
  workers: WorkerListing[];
  selectedWorkerId: string | null;
  onSelectWorker: (worker: WorkerListing) => void;
  colors?: ThemeColors;
};

export default function HomeownerMap({ workers, selectedWorkerId, onSelectWorker }: Props) {
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        mapType="none"
        initialRegion={{ latitude: 10.3157, longitude: 123.8854, latitudeDelta: 0.13, longitudeDelta: 0.13 }}
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          zIndex={1}
        />
        {workers.map((worker) => {
          const area = getServiceArea(worker.service_area);
          const latitude = worker.blurred_latitude ?? area.latitude;
          const longitude = worker.blurred_longitude ?? area.longitude;
          const tradeColor = TRADE_OPTIONS.find((item) => item.label === worker.trade)?.color ?? '#0F6B63';
          const pinColor = worker.availability === 'available' ? tradeColor : '#9BAAA5';
          return (
            <Marker
              key={worker.user_id}
              coordinate={{ latitude, longitude }}
              pinColor={selectedWorkerId === worker.user_id ? '#1B7F47' : pinColor}
              title={`${worker.display_name} · ${worker.trade}`}
              description={`${worker.availability === 'available' ? 'Available karon' : 'Okupado'} · ${area.label}`}
              onPress={() => onSelectWorker(worker)}
            />
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: 240, overflow: 'hidden', borderRadius: 16 },
  map: { width: '100%', height: '100%' },
});
