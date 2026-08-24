import { Pressable, ScrollView, StyleSheet, Text } from 'react-native'

export default function TaskFilters({ rooms, selected, onSelect }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
      {['Todas', ...rooms].map((item) => (
        <Pressable key={item} style={[styles.filter, selected === item && styles.active]} onPress={() => onSelect(item)}>
          <Text style={[styles.text, selected === item && styles.activeText]}>{item}</Text>
        </Pressable>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  list: { gap: 8, marginBottom: 16 },
  filter: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 20, backgroundColor: '#ebe9e0' },
  active: { backgroundColor: '#406b57' },
  text: { color: '#77776d', fontSize: 13 },
  activeText: { color: '#fffdf8', fontWeight: '700' },
})
