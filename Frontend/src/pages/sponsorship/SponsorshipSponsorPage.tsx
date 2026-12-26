import { UnderConstructionPage } from "../common/UnderConstructionPage";
import { withPageLoader } from "../../hoc";

function SponsorshipSponsorPageBase() {
  return <UnderConstructionPage title="Sponsorship Sponsor" iconName="fa-handshake-o" />;
}

export const SponsorshipSponsorPage = withPageLoader(SponsorshipSponsorPageBase, {
  skeleton: "module",
  titleKey: "Sponsorship Sponsor",
  iconName: "fa-handshake-o",
  minLoadingMs: 0,
  displayName: "SponsorshipSponsorPage",
});
