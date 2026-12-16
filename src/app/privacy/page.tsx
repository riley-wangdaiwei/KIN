import EditorialPage from "@/components/site/EditorialPage";
import styles from "@/components/site/site.module.css";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <EditorialPage
      eyebrow="PRIVACY / DRAFT FOR REVIEW"
      title="Your board is yours."
      intro="This draft describes the current re.KIN preview. It must be reviewed against the live hosting, email, and data-retention settings before broader launch."
      homepageChrome
    >
      <div className={styles.legalCopy}>
        <p className={styles.notice}>
          OPERATOR ACTION REQUIRED: Add the legal operator&apos;s name and contact
          details on the Impressum page, verify vendor retention settings,
          and review the rules that apply to your customers before accepting
          real orders.
        </p>
        <h2>Information handled</h2>
        <p>
          Board labels, frames, and a saved Gift Brief are stored in local
          browser storage on the device you use. They are not sent to re.KIN just
          by using the board. Clearing browser storage or changing browsers
          can remove that local copy.
        </p>
        <p>
          If you choose email sign-in, re.KIN sends your name and email address
          to Supabase Auth to create or access your account. Supabase stores
          the email as the account identifier and the name as basic account
          metadata; its authentication session is kept in your browser so you
          can return without signing in again.
        </p>
        <p>
          If you use A Gifting Identity, re.KIN stores the names of people,
          notes, and images you add to your canvas in Supabase under your
          account. Uploaded images are kept in private storage and are
          available to your signed-in account.
        </p>
        <p>
          If you submit an artist or partner inquiry, re.KIN receives your
          email address, role, interests, optional name, website or portfolio,
          and message. The email address is used as the reply-to address.
          Resend sends the inquiry to the re.KIN team and a short receipt to you.
        </p>
        <p>
          If you submit an order request, re.KIN receives the email address you
          provide, selected package and fillings, Gift Brief, selected board
          materials, personal message, optional recipient name, delivery
          notes, and consent confirmations. Do not include a street address
          for partner-fulfilled physical goods.
        </p>
        <p>
          The hosting provider may process technical request data, such as IP
          address, device/browser information, and server logs, to deliver and
          protect the website. Exact log fields and retention periods depend
          on the active hosting configuration and must be confirmed by the
          operator.
        </p>
        <h2>Why and with whom</h2>
        <p>
          Order details are used to review and respond to the request. The
          email provider Resend is used to send the request to re.KIN and a
          receipt to the buyer. Supabase provides email authentication and
          private canvas storage. Website hosting and
          delivery are provided through Vercel. Vercel Web Analytics
          collects aggregate, cookieless visit statistics (pages viewed,
          referrers, approximate location) so the team can understand how
          the site is found and used; it does not identify individual
          visitors. No payment processor or advertising pixels are
          configured in this preview.
        </p>
        <p>
          Inquiry and order email is retained in re.KIN&apos;s inbox until staff
          delete it. Canvas content remains in Supabase until you delete it or
          your account is removed. Ask re.KIN to access, correct, or delete information
          where applicable. You can use the form on the{" "}
          <Link href="/artists">Artists and Partners</Link> page to contact
          the team.
        </p>
        <h2>Sharing and partner products</h2>
        <p>
          Your canvas is private to your account unless you create a share link.
          Anyone with that link can view the whole canvas or the selected
          person&apos;s block; shared images are provided through temporary
          signed URLs. A florist or other merchant handles its own checkout,
          shipping details, product fulfillment, and returns under its own
          privacy notice.
        </p>
        <h2>Children, changes, and questions</h2>
        <p>
          re.KIN is not designed for children to submit personal information.
          This notice may change when products, vendors, or legal
          requirements change. The responsible operator and contact method
          are listed as launch prerequisites on the{" "}
          <Link href="/impressum">Impressum</Link>.
        </p>
        <p>Last reviewed: December 16, 2026. Draft; not legal advice.</p>
      </div>
    </EditorialPage>
  );
}
