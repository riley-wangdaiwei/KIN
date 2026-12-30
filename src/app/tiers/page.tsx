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
      title="Pick a template. We make the gift."
      intro="Artists cook the templates. You buy one and tweak it. Names, colors, small details. Then we turn it straight into a finished gift website. Just cook the kiln. We will make you the gift. Prices below are starting prices."
      homepageChrome
    >
      <TiersDemo />
    </EditorialPage>
  );
}
