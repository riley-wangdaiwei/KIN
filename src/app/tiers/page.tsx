import EditorialPage from "@/components/site/EditorialPage";
import TiersDemo from "./tiers-demo";

export const metadata = {
  title: "Shop templates / R3kin",
  description: "Shop gift templates made by R3kin artists. Buy one, tweak it, we make the gift.",
};

export default function TiersPage() {
  return (
    <EditorialPage
      eyebrow="SHOP TEMPLATES"
      title="Pick a template."
      intro="We make the gift."
      homepageChrome
    >
      <TiersDemo />
    </EditorialPage>
  );
}
