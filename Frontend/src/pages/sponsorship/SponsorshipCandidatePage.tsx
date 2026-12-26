import { UnderConstructionPage } from "../common/UnderConstructionPage";
import { withPageLoader } from "../../hoc";

function SponsorshipCandidatePageBase() {
  return <UnderConstructionPage title="Sponsorship Candidate" iconName="fa-user-plus" />;
}

export const SponsorshipCandidatePage = withPageLoader(SponsorshipCandidatePageBase, {
  skeleton: "module",
  titleKey: "Sponsorship Candidate",
  iconName: "fa-user-plus",
  minLoadingMs: 0,
  displayName: "SponsorshipCandidatePage",
});
