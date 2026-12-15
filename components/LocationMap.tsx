import MapView, { Marker, UrlTile } from 'react-native-maps';
import { StyleSheet, View } from 'react-native';
import { getServiceArea, type ServiceArea } from '../constants/serviceAreas';

export default function LocationMap({ area }: { area: ServiceArea | null }) {
  const selectedArea = getServiceArea(area);
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        mapType="none"
        key={selectedArea.id}
        initialRegion={{ latitude: selectedArea.latitude, longitude: selectedArea.longitude, latitudeDelta: 0.07, longitudeDelta: 0.07 }}
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          zIndex={1}
        />
        <Marker coordinate={{ latitude: selectedArea.latitude, longitude: selectedArea.longitude }} title={`${selectedArea.label} · approximate`} />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: 178, overflow: 'hidden', borderRadius: 15 },
  map: { width: '100%', height: '100%' },
});
