import { useEffect, useMemo, useState } from 'react'
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import Brand from '../components/Brand'
import ProgressCard from '../components/ProgressCard'
import TaskFilters from '../components/TaskFilters'
import TaskForm from '../components/TaskForm'
import TaskItem from '../components/TaskItem'
import { ROOMS } from '../constants/rooms'
import { getApiConfigurationMessage, getApiErrorMessage } from '../services/api'
import { createTask, deleteTask, listTasks, updateTask } from '../services/taskService'
import { taskPayload } from '../types/task'
import { getRoom, isDone, normalizeTasks } from '../utils/task'

export default function TasksScreen({ user, onLogout }) {
  const { width } = useWindowDimensions()
  const compact = width < 600
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('Todas')
  const [title, setTitle] = useState('')
  const [room, setRoom] = useState('Geral')
  const [status, setStatus] = useState({ loading: true, saving: false, message: '' })

  useEffect(() => {
    let active = true
    listTasks()
      .then((data) => active && setTasks(normalizeTasks(data)))
      .catch((error) => active && setStatus({ loading: false, saving: false, message: error.code === 'API_NOT_CONFIGURED' ? getApiConfigurationMessage() : getApiErrorMessage(error) }))
      .finally(() => active && setStatus((current) => ({ ...current, loading: false })))
    return () => { active = false }
  }, [])

  const visibleTasks = useMemo(() => filter === 'Todas' ? tasks : tasks.filter((task) => getRoom(task) === filter), [tasks, filter])
  const completed = tasks.filter(isDone).length
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0

  async function addTask() {
    if (!title.trim() || status.saving) return
    setStatus({ loading: false, saving: true, message: '' })
    try {
      const created = await createTask(taskPayload(title.trim(), room))
      setTasks((current) => [created, ...current])
      setTitle('')
      setStatus({ loading: false, saving: false, message: '' })
    } catch (error) {
      setStatus({ loading: false, saving: false, message: error.code === 'API_NOT_CONFIGURED' ? getApiConfigurationMessage() : getApiErrorMessage(error) })
    }
  }

  async function toggleTask(task) {
    try {
      const updated = await updateTask(task.id, { concluida: !isDone(task) })
      setTasks((current) => current.map((item) => item.id === task.id ? updated : item))
    } catch (error) {
      setStatus((current) => ({ ...current, message: getApiErrorMessage(error) }))
    }
  }

  async function removeTask(task) {
    try {
      await deleteTask(task.id)
      setTasks((current) => current.filter((item) => item.id !== task.id))
    } catch (error) {
      setStatus((current) => ({ ...current, message: getApiErrorMessage(error) }))
    }
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={[styles.topbar, compact && styles.topbarCompact]}>
        <Brand />
        <Pressable onPress={onLogout}><Text style={styles.logout}>Sair</Text></Pressable>
      </View>
      <ScrollView contentContainerStyle={[styles.content, compact && styles.contentCompact]}>
        <Text style={styles.heading}>Olá, {user.nome}!</Text>
        <Text style={styles.subtitle}>Resumo recebido do backend: {completed} de {tasks.length} tarefas concluídas.</Text>
        <ProgressCard progress={progress} />
        <Text style={styles.sectionTitle}>Nova tarefa</Text>
        <TaskForm rooms={ROOMS} title={title} room={room} saving={status.saving} onTitleChange={setTitle} onRoomChange={setRoom} onSubmit={addTask} />
        <TaskFilters rooms={ROOMS} selected={filter} onSelect={setFilter} />
        {status.message && <Text style={styles.error}>{status.message}</Text>}
        {status.loading ? <Text style={styles.empty}>Carregando tarefas...</Text> : visibleTasks.length ? visibleTasks.map((task) => <TaskItem key={task.id} task={task} onToggle={toggleTask} onRemove={removeTask} />) : <Text style={styles.empty}>Nenhuma tarefa retornada pelo backend.</Text>}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f6f5ef' },
  topbar: { paddingHorizontal: 32, paddingVertical: 18, backgroundColor: '#fffdf8', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topbarCompact: { paddingHorizontal: 16, paddingVertical: 14 },
  logout: { color: '#406b57', fontWeight: '700' },
  content: { width: '100%', maxWidth: 920, alignSelf: 'center', padding: 32, paddingBottom: 80 },
  contentCompact: { padding: 16, paddingBottom: 48 },
  heading: { color: '#314236', fontSize: 35, fontWeight: '800', marginTop: 10 },
  subtitle: { color: '#77776d', fontSize: 15, lineHeight: 23, marginTop: 10, marginBottom: 28 },
  sectionTitle: { color: '#314236', fontSize: 22, fontWeight: '800', marginBottom: 12 },
  error: { color: '#b64c43', fontSize: 13, marginTop: 8, lineHeight: 19 },
  empty: { textAlign: 'center', color: '#77776d', padding: 35 },
})
