import EditorialPage from "@/components/site/EditorialPage";
import TiersDemo from "./tiers-demo";

export const metadata = {
  title: "Shop / R3kin",
  description: "Find the gift we made just for you.",
};

export default function TiersPage() {
  return (
    <EditorialPage eyebrow="" title="Find the gift we made just for you" intro="" homepageChrome>
      <TiersDemo />
    </EditorialPage>
  );
}
