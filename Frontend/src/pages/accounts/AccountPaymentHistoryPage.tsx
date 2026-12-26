import { AccountInvoicePage } from "./AccountInvoicePage";
import { withPageLoader } from "../../hoc";

function AccountPaymentHistoryPageBase() {
  return <AccountInvoicePage />;
}

export const AccountPaymentHistoryPage = withPageLoader(AccountPaymentHistoryPageBase, {
  skeleton: "table",
  titleKey: "Payment History",
  iconName: "fa-history",
  minLoadingMs: 0,
  displayName: "AccountPaymentHistoryPage",
});
