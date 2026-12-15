import type { Metadata } from "next";
import GiftOpenClient from "./gift-open-client";
import styles from "./open.module.css";

// The page every printed gift card's QR code points to. Standalone: no
// site chrome, nothing external, so it opens fast anywhere — including
// inside WeChat in mainland China.
export const metadata: Metadata = {
  title: "A gift for you | re.KIN",
  robots: { index: false, follow: false },
};

export default function OpenPage() {
  return (
    <main className={styles.page} data-homepage>
      <GiftOpenClient />
    </main>
  );
}
