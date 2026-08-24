import { Pressable, StyleSheet, Text, View } from 'react-native'
import { getRoom, getTitle, isDone } from '../utils/task'

export default function TaskItem({ task, onToggle, onRemove }) {
  const completed = isDone(task)
  return (
    <View style={styles.item}>
      <Pressable style={[styles.check, completed && styles.checkDone]} onPress={() => onToggle(task)}>
        <Text style={styles.checkText}>{completed ? '✓' : ''}</Text>
      </Pressable>
      <View style={styles.info}>
        <Text style={[styles.title, completed && styles.completed]}>{getTitle(task)}</Text>
        <Text style={styles.room}>{getRoom(task)}</Text>
      </View>
      <Pressable onPress={() => onRemove(task)} accessibilityLabel={`Excluir ${getTitle(task)}`}>
        <Text style={styles.remove}>×</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fffdf8', borderRadius: 14, padding: 16, marginBottom: 9 },
  check: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.5, borderColor: '#9bb89b', alignItems: 'center', justifyContent: 'center' },
  checkDone: { backgroundColor: '#406b57', borderColor: '#406b57' },
  checkText: { color: '#fffdf8', fontWeight: '800' },
  info: { flex: 1 },
  title: { color: '#314236', fontSize: 15, fontWeight: '700' },
  completed: { textDecorationLine: 'line-through', color: '#9b9b91' },
  room: { color: '#9b9b91', fontSize: 12, marginTop: 4 },
  remove: { color: '#b64c43', fontSize: 24, lineHeight: 24 },
})
