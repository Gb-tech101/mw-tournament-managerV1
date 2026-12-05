
type SidebarProps = {
  activeModule: string
  onNavigate: (module: string) => void
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'tournaments', label: 'Torneos', icon: '🏆' },
  { id: 'matches', label: 'Partidos', icon: '⚔' },
  { id: 'calendar', label: 'Calendario', icon: '▣' },
  { id: 'opponents', label: 'Rivales', icon: '♙' },
  { id: 'notifications', label: 'Notificaciones', icon: '◉' },
  { id: 'history', label: 'Historial', icon: '◷' },
  { id: 'settings', label: 'Configuración', icon: '⚙' }
]

export default function Sidebar({
  activeModule,
  onNavigate
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">MW</div>
        <div>
          <strong>TOURNAMENT</strong>
          <span>MANAGER V1</span>
        </div>
      </div>

      <div className="sidebar-label">MENÚ PRINCIPAL</div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${
              activeModule === item.id ? 'active' : ''
            }`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        MW Tournament Manager
        <span>Desktop Edition · V1.0</span>
      </div>
    </aside>
  )
}
