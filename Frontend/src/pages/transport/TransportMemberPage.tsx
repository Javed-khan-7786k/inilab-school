import { UnderConstructionPage } from "../common/UnderConstructionPage";
import { withPageLoader } from "../../hoc";

function TransportMemberPageBase() {
  return <UnderConstructionPage title="Transport Member" iconName="fa-users" />;
}

export const TransportMemberPage = withPageLoader(TransportMemberPageBase, {
  skeleton: "module",
  titleKey: "Transport Member",
  iconName: "fa-users",
  minLoadingMs: 0,
  displayName: "TransportMemberPage",
});
