import { UnderConstructionPage } from "../common/UnderConstructionPage";
import { withPageLoader } from "../../hoc";

function TransportTransportPageBase() {
  return <UnderConstructionPage title="Transport" iconName="fa-bus" />;
}

export const TransportTransportPage = withPageLoader(TransportTransportPageBase, {
  skeleton: "module",
  titleKey: "Transport",
  iconName: "fa-bus",
  minLoadingMs: 0,
  displayName: "TransportTransportPage",
});
