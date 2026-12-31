import EditorialPage from "@/components/site/EditorialPage";
import styles from "@/components/site/site.module.css";
import SiteArrow from "@/components/site/SiteArrow";

export default function AboutPage() {
  return (
    <EditorialPage
      eyebrow="ABOUT / R3kin"
      title="A little heat. A lot of heart."
      intro="Ever spent three hours looking for a gift, only to end up buying a candle? We have. And we have nothing against candles. But sometimes your best friend deserves something a little weirder."
      homepageChrome
    >
      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>Our story</h2>
        <div className={styles.sectionBody}>
          <p>
            Riley and Eika love making gifts. Riley built her mom&apos;s
            childhood house out of cardboard. Eika made short films for her
            friends. Riley turned their chat history into a poster. Eika
            asked a perfume artist to make a scent.
          </p>
          <p>
            Then we saw the problem. Most people never get to work with a
            real artist. Gift ideas come at the last minute. Shopping is
            just algorithms.
          </p>
          <p>
            So we built this. Keep a canvas for the people you love. Share
            ideas with other gifters. Make something with a real artist, at
            a fair price.
          </p>
          <p>
            We document every step, because the process is part of the gift.
            In a world of AI, giving should stay human.
          </p>
        </div>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>The idea</h2>
        <div className={styles.sectionBody}>
          <p>
            Think of it as a canvas for the people you love. What color is
            your best friend? What movie do they remind you of? What would
            their childhood smell like?
          </p>
          <p>
            Collect these little impressions, swap ideas with fellow
            gifters, and work with an artist to turn them into something
            entirely their own. At a fair price, with the story of its
            making included. Because the story behind a gift is part of the
            gift.
          </p>
          <p>The loop is simple: Collect <SiteArrow /> Curate <SiteArrow /> Create <SiteArrow /> Give.</p>
        </div>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>Where we are</h2>
        <div className={styles.sectionBody}>
          <p>
            R3kin is an early product preview. The board, catalog, and order
            request flow are being developed; availability, artist terms,
            business contact details, and complete legal terms must be
            finalized before the service accepts paid orders.
          </p>
        </div>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>What you receive</h2>
        <div className={styles.sectionBody}>
          <p>
            A private link to a small web page made just for you. The page holds your gift and everything that comes with it. We also give you a QR code for the page, so you can share it however you like: print it on a card, tuck it into a bouquet, or send the link directly.
          </p>
          <p>
            <strong>Hero gift</strong>: The main gift. Pick an artist template and make it yours, or work with the artist to create a one-of-a-kind piece for the person you&apos;re giving it to, such as a poem, an interactive photo album, or a small game.
          </p>
          <p>
            <strong>Fillings</strong>: Optional extras you can add to the main gift: other digital works by the artist; a license to use one of the artist&apos;s existing pieces, such as a poem or photograph; books, flowers, and treats from partner stores.
          </p>
          <p>
            <strong>README guide</strong>: A guide that explains how to open and use the page, what&apos;s included in your gift, what you&apos;re allowed to do with it (license), where the page is stored, and how long it stays online.
          </p>
          <p>
            <strong>Artist&apos;s process note</strong>: How your gift was made. The artist starts by learning about the person receiving it: their story, shared memories, and what matters to them. The artist then turns that into the final piece. This note walks the recipient through those steps.
          </p>
        </div>
      </section>
    </EditorialPage>
  );
}
