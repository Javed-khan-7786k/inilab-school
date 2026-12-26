import { UnderConstructionPage } from "../common/UnderConstructionPage";
import { withPageLoader } from "../../hoc";

function ParentsPageBase() {
  return <UnderConstructionPage title="Parents" iconName="fa-user" />;
}

export const ParentsPage = withPageLoader(ParentsPageBase, {
  skeleton: "module",
  titleKey: "Parents",
  iconName: "fa-user",
  minLoadingMs: 0,
  displayName: "ParentsPage",
});
