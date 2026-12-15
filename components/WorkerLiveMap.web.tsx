import { StyleSheet, Text, View } from 'react-native';

type Props = {
  latitude: number;
  longitude: number;
};

// Do not put a live worker coordinate in an OSM embed URL or browser history.
export default function WorkerLiveMap(_props: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>The live map is available in the mobile app only.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: 260, borderRadius: 15, backgroundColor: '#DDE9E1', alignItems: 'center', justifyContent: 'center', padding: 20 },
  text: { color: '#54675F', textAlign: 'center', fontSize: 14 },
});
