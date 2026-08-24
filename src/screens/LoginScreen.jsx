import { useState } from 'react'
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native'
import Brand from '../components/Brand'
import { getApiConfigurationMessage, getApiErrorMessage } from '../services/api'
import { loginUser } from '../services/authService'
import { normalizeUser } from '../utils/task'

export default function LoginScreen({ onEnter }) {
  const { width } = useWindowDimensions()
  const compact = width < 760
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ loading: false, message: '' })

  async function submit() {
    const next = {}
    if (name.trim().length < 2) next.name = 'Digite um nome com pelo menos 2 letras.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Digite um e-mail válido.'
    setErrors(next)
    if (Object.keys(next).length) return
    setStatus({ loading: true, message: '' })
    try {
      const response = await loginUser({ nome: name.trim(), email: email.trim() })
      onEnter(normalizeUser(response, { nome: name.trim(), email: email.trim() }))
    } catch (error) {
      setStatus({ loading: false, message: error.code === 'API_NOT_CONFIGURED' ? getApiConfigurationMessage() : getApiErrorMessage(error) })
    }
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, compact && styles.scrollCompact]}>
      <View style={[styles.shell, compact && styles.shellCompact, compact && { width: Math.max(width - 32, 280) }]}>
        <View style={[styles.intro, compact && styles.introCompact]}>
          <Brand light />
          <View style={styles.copy}>
            <Text style={[styles.introTitle, compact && styles.introTitleCompact]}>Sua casa organizada, um cômodo de cada vez.</Text>
            <Text style={styles.introDescription}>Cadastre suas tarefas domésticas, acompanhe o que já foi feito e mantenha a rotina do lar sempre em dia.</Text>
          </View>
          <Text style={styles.bullet}>• Organize por cômodos da casa</Text>
          <Text style={styles.bullet}>• Marque tarefas como concluídas</Text>
          <Text style={styles.bullet}>• Acompanhe seu progresso diário</Text>
        </View>
        <View style={[styles.form, compact && styles.formCompact]}>
          <Brand />
          <Text style={styles.title}>Bem-vindo(a) ao Lar</Text>
          <Text style={styles.subtitle}>Informe seu nome e e-mail para começar a organizar as tarefas da sua casa.</Text>
          <Text style={styles.label}>Nome</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Como podemos te chamar?" placeholderTextColor="#9b9b91" />
          {errors.name && <Text style={styles.error}>{errors.name}</Text>}
          <Text style={styles.label}>E-mail</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="voce@exemplo.com" placeholderTextColor="#9b9b91" keyboardType="email-address" autoCapitalize="none" />
          {errors.email && <Text style={styles.error}>{errors.email}</Text>}
          <Pressable style={({ pressed }) => [styles.button, pressed && styles.pressed]} onPress={submit} disabled={status.loading}>
            <Text style={styles.buttonText}>{status.loading ? 'Conectando...' : 'Entrar  →'}</Text>
          </Pressable>
          {status.message && <Text style={styles.error}>{status.message}</Text>}
          <Text style={styles.finePrint}>Sua entrada será validada pelo backend configurado.</Text>
        </View>
      </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f6f5ef' },
  scroll: { flexGrow: 1, alignItems: 'center' },
  scrollCompact: { paddingVertical: 16 },
  shell: { flex: 1, flexDirection: 'row', maxWidth: 1100, width: '100%', alignSelf: 'center', marginVertical: 32, borderRadius: 24, overflow: 'hidden', backgroundColor: '#fffdf8' },
  shellCompact: { flex: 0, flexDirection: 'column', marginVertical: 0, borderRadius: 20 },
  intro: { flex: 1, padding: 48, backgroundColor: '#406b57', justifyContent: 'space-between' },
  introCompact: { flex: 0, padding: 24, gap: 12 },
  form: { flex: 1, padding: 48, justifyContent: 'center' },
  formCompact: { flex: 0, padding: 24 },
  copy: { gap: 16 },
  introTitle: { color: '#fffdf8', fontSize: 38, lineHeight: 46, fontWeight: '800' },
  introTitleCompact: { fontSize: 29, lineHeight: 35 },
  introDescription: { color: '#d7e5cd', fontSize: 16, lineHeight: 25 },
  bullet: { color: '#d7e5cd', fontSize: 15, marginTop: 12 },
  title: { color: '#314236', fontSize: 32, fontWeight: '800', marginTop: 48 },
  subtitle: { color: '#77776d', fontSize: 15, lineHeight: 23, marginTop: 10, marginBottom: 28 },
  label: { color: '#314236', fontSize: 14, fontWeight: '700', marginBottom: 8, marginTop: 14 },
  input: { borderWidth: 1, borderColor: '#e4e1d7', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, color: '#314236', fontSize: 15, backgroundColor: '#fffdf8' },
  button: { backgroundColor: '#406b57', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 22 },
  pressed: { opacity: 0.75 },
  buttonText: { color: '#fffdf8', fontSize: 15, fontWeight: '800' },
  error: { color: '#b64c43', fontSize: 13, marginTop: 8, lineHeight: 19 },
  finePrint: { color: '#9b9b91', textAlign: 'center', fontSize: 12, marginTop: 20 },
})
