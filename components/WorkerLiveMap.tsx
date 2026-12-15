import MapView, { Marker, UrlTile } from 'react-native-maps';
import { StyleSheet, View } from 'react-native';

type Props = {
  latitude: number;
  longitude: number;
};

/** Native-only, worker-owned map. Coordinates are rendered locally and never persisted. */
export default function WorkerLiveMap({ latitude, longitude }: Props) {
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        mapType="none"
        region={{ latitude, longitude, latitudeDelta: 0.012, longitudeDelta: 0.012 }}
        showsUserLocation={false}
        showsMyLocationButton={false}
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          zIndex={1}
        />
        <Marker coordinate={{ latitude, longitude }} title="Your location · worker only" />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: 260, overflow: 'hidden', borderRadius: 15 },
  map: { width: '100%', height: '100%' },
});
