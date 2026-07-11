import { useAuthStore } from "@app/store/auth.store";
import styles from "./Header.module.scss";

export function Header() {
  const user = useAuthStore((s) => s.user);

  if (!user) return null;

  const displayName = user.username || "Usuario";
  const firstLetter = displayName.charAt(0).toUpperCase();

  return (
    <header className={styles.header}>
      <div className={styles.welcomeSection}>
        <span className={styles.greeting}>Bienvenido,</span>
        <span className={styles.name}>{displayName}</span>
      </div>

      <div className={styles.userProfile}>
        <div className={styles.avatar} title={`${displayName} (${user.role})`}>
          {firstLetter}
        </div>
      </div>
    </header>
  );
}
