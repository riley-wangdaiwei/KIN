import EditorialPage from "@/components/site/EditorialPage";
import styles from "./page.module.css";

export const metadata = {
  title: "For stores / R3kin",
  description: "Put R3kin cards in your shop. We list your products on our website.",
};

const products = [
  { name: "Your book", price: "$18" },
  { name: "Your product", price: "$12" },
];

export default function StoresPage() {
  return (
    <EditorialPage
      eyebrow="FOR BOOKSTORES AND SHOPS"
      title="Put our cards in your shop."
      intro="Customers get a card free with a purchase."
      homepageChrome
    >
      <section className={styles.panel}>
        <p className={styles.big}>Card free with a purchase in your shop.</p>
        <p className={styles.line}>
          Free for Emory, Sciences Po, and Kingston School of Art students.
        </p>
        <p className={styles.line}>
          Order online, no extra $5 to mail the card. Or we mail one for $5.
        </p>
        <p className={styles.big}>Save $5.</p>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.stepLabel}>In return</h2>
        <p className={styles.line}>
          We put your products on our website. Customers can order your
          products with a gift.
        </p>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.stepLabel}>How</h2>
        <ol className={styles.steps}>
          <li>1. We send cards</li>
          <li>2. You display them. Free with a purchase</li>
          <li>3. We list your products</li>
        </ol>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.stepLabel}>Your products here</h2>
        <div className={styles.list}>
          {products.map((p) => (
            <div key={p.name} className={styles.row}>
              <span>{p.name}</span>
              <span>{p.price}</span>
              <span className={styles.add}>Add to gift</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        <a className={styles.bigButton} href="mailto:teams@r3kin.info">
          teams@r3kin.info
        </a>
      </section>
    </EditorialPage>
  );
}
