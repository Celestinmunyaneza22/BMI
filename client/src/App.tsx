import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Assessment from './pages/Assessment'
import History from './pages/History'
import Insights from './pages/Insights'
import Nutrition from './pages/Nutrition'
import Activity from './pages/Activity'
import { clearAssessments, loadAssessments, saveAssessments } from './services/assessmentService'
import { getApiHealth } from './services/api'
import type { Assessment as AssessmentType } from './types'

function AppContent() {
  const [history,setHistory] = useState<AssessmentType[]>(loadAssessments)
  const [apiOnline,setApiOnline] = useState<boolean|null>(null)

  useEffect(() => { saveAssessments(history) }, [history])
  useEffect(() => {
    let alive = true
    const check = async () => {
      try { await getApiHealth(); if(alive) setApiOnline(true) }
      catch { if(alive) setApiOnline(false) }
    }
    void check()
    const interval = window.setInterval(check, 30000)
    return () => { alive=false; window.clearInterval(interval) }
  }, [])

  const addAssessment = (item:AssessmentType) => setHistory(prev => [item,...prev].slice(0,100))
  const clearHistory = () => { clearAssessments(); setHistory([]) }

  return <Routes>
    <Route element={<Layout online={apiOnline}/>}>
      <Route path="/" element={<Dashboard history={history}/>}/>
      <Route path="/assessment" element={<Assessment onSave={addAssessment} onApiSuccess={()=>setApiOnline(true)}/>}/>
      <Route path="/history" element={<History history={history} onClear={clearHistory}/>}/>
      <Route path="/insights" element={<Insights/>}/>
      <Route path="/nutrition" element={<Nutrition/>}/>
      <Route path="/activity" element={<Activity/>}/>
      <Route path="*" element={<Dashboard history={history}/>}/>
    </Route>
  </Routes>
}

export default function App() {
  return <BrowserRouter><AppContent/></BrowserRouter>
}