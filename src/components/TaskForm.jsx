import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'

export default function TaskForm({ rooms, title, room, saving, onTitleChange, onRoomChange, onSubmit }) {
  return (
    <View style={styles.container}>
      <TextInput style={styles.input} value={title} onChangeText={onTitleChange} placeholder="Ex.: Varrer a varanda" placeholderTextColor="#9b9b91" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rooms}>
        {rooms.map((item) => (
          <Pressable key={item} style={[styles.room, room === item && styles.activeRoom]} onPress={() => onRoomChange(item)}>
            <Text style={[styles.roomText, room === item && styles.activeRoomText]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Pressable style={styles.button} onPress={onSubmit} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Salvando...' : '+  Adicionar'}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fffdf8', borderRadius: 18, padding: 18, marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#e4e1d7', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, color: '#314236', fontSize: 15, backgroundColor: '#fffdf8', marginBottom: 12 },
  rooms: { gap: 8 },
  room: { borderWidth: 1, borderColor: '#e4e1d7', borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8 },
  activeRoom: { backgroundColor: '#e4efdf', borderColor: '#9bb89b' },
  roomText: { color: '#77776d', fontSize: 13 },
  activeRoomText: { color: '#406b57', fontWeight: '700' },
  button: { backgroundColor: '#406b57', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 22 },
  buttonText: { color: '#fffdf8', fontSize: 15, fontWeight: '800' },
})
