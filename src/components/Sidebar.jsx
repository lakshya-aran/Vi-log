import { NavLink } from 'react-router-dom'
import ThemeSwitcher from './ThemeSwitcher'
import { Icon } from './ui'

/**
 * App navigation. Used as the desktop sidebar (lg and up) and inside the mobile drawer.
 * collapsed: icon-only rail (desktop only). onNavigate: called after a link is chosen (closes the drawer).
 */
export default function Sidebar({ nav, user, org, collapsed = false, onToggle, onNavigate, onSignOut }) {
  const initial = (user?.displayName || user?.email || '?')[0].toUpperCase()
  const linkCls = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-lg transition-colors ${collapsed ? 'justify-center h-11 w-11 mx-auto' : 'px-3 py-2.5'} ${isActive
      ? 'bg-primary-container text-on-primary-container font-semibold'
      : 'font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'}`

  return (
    <div className="h-full flex flex-col gap-2 py-5 overflow-y-auto overflow-x-hidden">
      {/* Brand */}
      <NavLink to="/" onClick={onNavigate} title={collapsed ? `Time-Plan · ${org}` : undefined}
        className={`flex items-center gap-3 min-w-0 mb-4 ${collapsed ? 'justify-center px-0' : 'px-5'}`}>
        <span className="w-9 h-9 rounded-xl bg-primary text-on-primary grid place-items-center flex-shrink-0">
          <Icon name="schedule" className="text-[20px]" />
        </span>
        {!collapsed && (
          <span className="flex flex-col min-w-0">
            <span className="font-headline font-bold text-base tracking-tight leading-none">Time-Plan</span>
            <span className="text-[11px] font-medium text-on-surface-variant leading-tight mt-1 line-clamp-2">{org}</span>
          </span>
        )}
      </NavLink>

      {/* Pages */}
      <nav className={`flex flex-col gap-1 ${collapsed ? 'px-2' : 'px-3'}`} aria-label="Main">
        {!collapsed && <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Workspace</p>}
        {nav.map(([to, label, icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={linkCls} onClick={onNavigate}
            title={collapsed ? label : undefined} aria-label={collapsed ? label : undefined}>
            <Icon name={icon} className="text-[22px]" />
            {!collapsed && <span className="text-sm">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="flex-1" />

      {/* Footer: theme, sync status, account */}
      <div className={`flex flex-col gap-2 ${collapsed ? 'px-2 items-center' : 'px-3'}`}>
        <ThemeSwitcher placement={collapsed ? 'rail' : 'sidebar'} showLabel={!collapsed} />
        {!collapsed && (
          <p className="px-3 text-[11px] text-on-surface-variant inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />Synced with Firebase
          </p>
        )}
        <div className={`flex items-center gap-3 rounded-xl bg-surface-container-low ${collapsed ? 'flex-col p-2' : 'p-2.5'}`}>
          <span className="w-9 h-9 rounded-full bg-primary text-on-primary grid place-items-center font-headline font-bold text-sm flex-shrink-0"
            title={user?.email}>{initial}</span>
          {!collapsed && (
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-semibold truncate">{user?.displayName || user?.email}</span>
              {user?.displayName && <span className="block text-[11px] text-on-surface-variant truncate">{user.email}</span>}
            </span>
          )}
          <button onClick={onSignOut} title="Sign out" aria-label="Sign out"
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-tertiary hover:bg-tertiary/10 transition-colors">
            <Icon name="logout" className="text-[20px]" />
          </button>
        </div>
        {onToggle && (
          <button onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`flex items-center gap-2 rounded-lg text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors ${collapsed ? 'justify-center h-9 w-11' : 'px-3 py-2'}`}>
            <Icon name={collapsed ? 'left_panel_open' : 'left_panel_close'} className="text-[20px]" />
            {!collapsed && 'Collapse'}
          </button>
        )}
      </div>
    </div>
  )
}
