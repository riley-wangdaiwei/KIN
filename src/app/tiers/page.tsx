import EditorialPage from "@/components/site/EditorialPage";
import TiersDemo from "./tiers-demo";

export const metadata = {
  title: "Tiers and pricing / R3kin",
  description: "Three ways to make a gift with a R3kin artist. Template, form custom, full commission.",
};

export default function TiersPage() {
  return (
    <EditorialPage
      eyebrow="TIERS / PRICING"
      title="Three ways to make a gift."
      intro="Pick how much of the artist you want in it. A template you tweak yourself. A form the artist cooks from. Or a full commission, priced by the step. Prices below are starting prices."
      homepageChrome
    >
      <TiersDemo />
    </EditorialPage>
  );
}
