import { Menu, Wifi, WifiOff } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const titles: Record<string, string> = {
  '/': 'Overview', '/assessment': 'BMI assessment', '/history': 'Assessment history',
  '/insights': 'BMI insights', '/nutrition': 'Nutrition guide', '/activity': 'Activity guide'
}

export default function Navbar({ online, onMenu }: { online: boolean | null; onMenu: () => void }) {
  const location = useLocation()
  return <header className="topbar">
    <div className="flex items-center gap-3">
      <button onClick={onMenu} aria-label="Open navigation" className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"><Menu size={21}/></button>
      <p className="text-sm text-slate-400">Workspace <span className="mx-2">/</span><strong className="font-semibold text-slate-700">{titles[location.pathname] || 'Wellnest'}</strong></p>
    </div>
    <div className={`api-indicator ${online === true ? 'api-online' : online === false ? 'api-offline' : ''}`}>
      {online ? <Wifi size={15}/> : <WifiOff size={15}/>}
      <span>{online === null ? 'Checking API' : online ? 'API connected' : 'API unavailable'}</span>
    </div>
  </header>
}