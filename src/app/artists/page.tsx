import type { Metadata } from "next";
import Link from "next/link";
import PlaygroundChrome from "@/components/site/PlaygroundChrome";
import ArtistShowcase from "@/components/site/ArtistShowcase";
import SiteArrow from "@/components/site/SiteArrow";
import {
  COMMUNITY_ARTISTS,
  FEATURED_ARTISTS,
} from "@/features/artists/artists";
import siteStyles from "@/components/site/site.module.css";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Artists and partners | R3kin",
  description: "Make thoughtful, artist-made gifts with R3kin.",
};

// One frame (Riles 2026-12-30): the featured big pictures as a
// no-gap horizontal wall sliding slowly, jar and name axis small at
// the far left, the center artist's intro under the center picture,
// and every community artist as small name + country text along the
// very bottom. No tier headings.
export default function ArtistsPage() {
  return (
    <>
      <PlaygroundChrome />
      <main
        className={`${siteStyles.page} ${styles.frame}`}
        data-homepage="true"
      >
        <ArtistShowcase items={FEATURED_ARTISTS} />
        <section className={styles.bottom}>
          <ul className={styles.communityList}>
            {COMMUNITY_ARTISTS.map((artist) => (
              <li key={artist.name}>
                <span>{artist.name}</span>
                {artist.country && (
                  <span className={styles.communityCountry}>
                    {artist.country}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p className={styles.more}>
            More artists joining soon.{" "}
            <Link className={styles.textLink} href="/partner-with-kin">
              Are you an artist? Partner with R3kin <SiteArrow />
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
