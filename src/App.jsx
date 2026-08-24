import { useState } from 'react'
import LoginScreen from './screens/LoginScreen'
import TasksScreen from './screens/TasksScreen'

export default function App() {
  const [user, setUser] = useState(null)
  return user ? <TasksScreen user={user} onLogout={() => setUser(null)} /> : <LoginScreen onEnter={setUser} />
}
