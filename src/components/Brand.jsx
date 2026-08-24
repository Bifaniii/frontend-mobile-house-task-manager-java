import { StyleSheet, Text, View } from 'react-native'

export default function Brand({ light = false }) {
  return (
    <View style={styles.brand}>
      <View style={[styles.mark, light && styles.markLight]}>
        <Text style={styles.markText}>L</Text>
      </View>
      <Text style={[styles.text, light && styles.lightText]}>Lar</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#406b57', alignItems: 'center', justifyContent: 'center' },
  markLight: { backgroundColor: '#d7e5cd' },
  markText: { color: '#fffdf8', fontSize: 20, fontWeight: '800' },
  text: { color: '#314236', fontSize: 25, fontWeight: '800' },
  lightText: { color: '#fffdf8' },
})
