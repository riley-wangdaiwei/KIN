import Image from "next/image";
import Link from "next/link";
import styles from "./site.module.css";

const links = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/artist-terms", label: "Artist Terms" },
  { href: "/contact", label: "Contact" },
  { href: "/partner-with-kin", label: "Partner with R3kin" },
];

export default function SiteFooter() {
  return (
    <footer className={styles.siteFooter}>
      <div className={styles.footerTop}>
        <Link className={styles.footerMark} href="/" aria-label="R3kin home">
          <Image src="/r3kin-logo-white-transparent-v3.png" alt="" width={2940} height={1336} />
        </Link>
        <p>Collect what matters. Curate it with care. Give it meaning.</p>
      </div>
      <nav aria-label="Footer navigation" className={styles.footerLinks}>
        {links.map((link) => (
          <Link href={link.href} key={link.href}>{link.label}</Link>
        ))}
      </nav>
      <div className={styles.footerBottom}>
        <span>© {new Date().getFullYear()} R3kin</span>
        <span>AN INDEPENDENT CREATIVE GIFTING PROJECT</span>
      </div>
    </footer>
  );
}
