import { StyleSheet, Text, View } from 'react-native'

export default function ProgressCard({ progress }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.label}>Progresso do lar</Text>
        <Text style={styles.value}>{progress}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.progress, { width: `${progress}%` }]} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#e4efdf', borderRadius: 18, padding: 22, marginVertical: 24 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: '#406b57', fontSize: 15, fontWeight: '800' },
  value: { color: '#406b57', fontSize: 20, fontWeight: '800' },
  track: { height: 8, backgroundColor: '#c9dcc2', borderRadius: 9, overflow: 'hidden', marginTop: 15 },
  progress: { height: '100%', backgroundColor: '#406b57', borderRadius: 9 },
})
