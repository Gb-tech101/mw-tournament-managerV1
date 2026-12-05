
type HeaderProps = {
  title: string
}

export default function Header({ title }: HeaderProps) {
  return (
    <header className="app-header">
      <div>
        <div className="header-eyebrow">
          MW TOURNAMENT MANAGER / PANEL DE CONTROL
        </div>
        <h1>{title}</h1>
      </div>

      <div className="header-status">
        <span className="status-dot" />
        Sistema local
      </div>
    </header>
  )
}
