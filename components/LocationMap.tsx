import MapView, { Marker, UrlTile } from 'react-native-maps';
import { StyleSheet, View } from 'react-native';

const CEBU_CENTER = { latitude: 10.3157, longitude: 123.8854 };

export default function LocationMap({ onChoose }: { onChoose: () => void }) {
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        mapType="none"
        initialRegion={{ ...CEBU_CENTER, latitudeDelta: 0.035, longitudeDelta: 0.035 }}
        onPress={onChoose}
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          zIndex={1}
        />
        <Marker coordinate={CEBU_CENTER} title="Sample service area" />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: 178, overflow: 'hidden', borderRadius: 15 },
  map: { width: '100%', height: '100%' },
});
