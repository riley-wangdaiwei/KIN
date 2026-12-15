import type { Metadata } from "next";
import AdminClient from "./admin-client";
import styles from "./admin.module.css";

// Gift code admin: generate codes for printed cards, assign them, schedule
// unlocks. Password protected (KIN_ADMIN_PASSWORD); standalone page.
export const metadata: Metadata = {
  title: "Gift codes | re.KIN admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className={styles.page} data-homepage>
      <AdminClient />
    </main>
  );
}
