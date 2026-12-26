import { UnderConstructionPage } from "../common/UnderConstructionPage";
import { withPageLoader } from "../../hoc";

function SponsorshipSponsorshipPageBase() {
  return <UnderConstructionPage title="Sponsorship" iconName="fa-heart" />;
}

export const SponsorshipSponsorshipPage = withPageLoader(SponsorshipSponsorshipPageBase, {
  skeleton: "module",
  titleKey: "Sponsorship",
  iconName: "fa-heart",
  minLoadingMs: 0,
  displayName: "SponsorshipSponsorshipPage",
});
