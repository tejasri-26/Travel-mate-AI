import { Route, Routes } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useState } from 'react'
import Navbar from './components/Navbar'
import StatusBar from './components/StatusBar'
import VoiceAssistant from './components/VoiceAssistant'
import OfflineModeBanner from './components/OfflineModeBanner'
import GlobalTranslationLayer from './components/GlobalTranslationLayer'
import OnboardingModal from './components/OnboardingModal'
import Home from './pages/Home'
import SafetyMode from './pages/SafetyMode'
import EmergencyDetail from './pages/EmergencyDetail'
import Planner from './pages/Planner'
import SavedPlans from './pages/SavedPlans'
import AnalyzeJourney from './pages/AnalyzeJourney'
import AdminDashboard from './pages/AdminDashboard'
import { languages } from './data/languageData'
import { useDeviceStatus } from './utils/deviceStatus'
import { warmOfflineCache } from './utils/offlineMode'
import { saveOfflinePack } from './utils/storage'

export default function App() {
  const [language, setLanguage] = useState('en')
  const [toastMessage, setToastMessage] = useState('')
  const status = useDeviceStatus()
  const labels = useMemo(() => languages[language].labels, [language])

  useEffect(() => {
    // Prepare emergency/offline data once the user has opened the app online.
    // This allows automatic low-network mode to keep useful data available when mobile data dies later.
    saveOfflinePack()
    warmOfflineCache()
  }, [])

  const toast = useCallback((message) => {
    setToastMessage(message)
    window.clearTimeout(window.__travelmateToast)
    window.__travelmateToast = window.setTimeout(() => setToastMessage(''), 2800)
  }, [])

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-xl focus:bg-cyan-300 focus:px-4 focus:py-2 focus:font-black focus:text-slate-950">Skip to main content</a>
      <Navbar language={language} onLanguageChange={setLanguage} labels={labels} />
      <StatusBar status={status} />
      <OfflineModeBanner status={status} toast={toast} />
      <div id="main-content">
      <Routes>
        <Route path="/" element={<Home labels={labels} toast={toast} />} />
        <Route path="/safety" element={<SafetyMode toast={toast} labels={labels} />} />
        <Route path="/safety/:id" element={<EmergencyDetail toast={toast} />} />
        <Route path="/planner" element={<Planner status={status} toast={toast} labels={labels} />} />
        <Route path="/saved" element={<SavedPlans toast={toast} />} />
        <Route path="/analyze" element={<AnalyzeJourney toast={toast} />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
      </div>
      <VoiceAssistant />
      <GlobalTranslationLayer language={language} />
      <OnboardingModal toast={toast} />
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-cyan-400/30 bg-slate-950 px-5 py-3 text-sm font-bold text-cyan-100 shadow-glow">
          {toastMessage}
        </div>
      )}
    </div>
  )
}
