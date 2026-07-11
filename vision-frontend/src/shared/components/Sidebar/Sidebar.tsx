import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { LogOut, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuthStore } from "@app/store/auth.store";
import { useUiStore } from "@app/store/ui.store";
import { ConfirmModal } from "@shared/components/ConfirmModal/ConfirmModal";
import { useConfirm } from "@shared/hooks/useConfirm";
import type { UserRole } from "@shared/types/user.types";
import logo from "@assets/images/logo.webp";
import styles from "./Sidebar.module.scss";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface Props {
  items: NavItem[];
  role: UserRole;
}

export function Sidebar({ items }: Props) {
  const logout = useAuthStore((s) => s.logout);
  const { sidebarCollapsed, toggleSidebar } = useUiStore();
  const { confirm, confirmModalProps } = useConfirm();

  const handleLogout = async () => {
    const ok = await confirm({
      title: "¿Cerrar sesión?",
      message: "Deberás volver a iniciar sesión para continuar.",
      confirmLabel: "Cerrar sesión",
      variant: "warning",
    });
    if (ok) logout();
  };

  return (
    <aside
      className={`${styles.sidebar} ${sidebarCollapsed ? styles.collapsed : ""}`}
    >
      <div className={styles.header}>
        {!sidebarCollapsed && (
          <div className={styles.brand}>
            <img src={logo} alt="Vision Logo" className={styles.brandLogo} />
            <span className={styles.brandName}>Vision</span>
          </div>
        )}
        <button
          className={styles.collapseBtn}
          onClick={toggleSidebar}
          title="Colapsar"
        >
          {sidebarCollapsed ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronLeft size={16} />
          )}
        </button>
      </div>

      <nav className={styles.nav}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ""}`
            }
            title={sidebarCollapsed ? item.label : undefined}
          >
            <item.icon size={18} className={styles.icon} />
            {!sidebarCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <button
          className={styles.logoutBtn}
          onClick={handleLogout}
          title="Cerrar sesión"
        >
          <LogOut size={16} />
          {!sidebarCollapsed && <span>Cerrar sesión</span>}
        </button>
      </div>

      <ConfirmModal {...confirmModalProps} />
    </aside>
  );
}
