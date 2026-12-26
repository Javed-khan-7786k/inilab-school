import React from "react";
import { AccountInvoicePage } from "../accounts/AccountInvoicePage";
import { withPageLoader } from "../../hoc";

const FeeReceiptsPageBase: React.FC = () => {
  return <AccountInvoicePage />;
};

const FeeReceiptsPage = withPageLoader(FeeReceiptsPageBase, {
  skeleton: "table",
  titleKey: "Fee Receipts",
  iconName: "fa-file-text",
  minLoadingMs: 0,
  displayName: "FeeReceiptsPage",
});

export default FeeReceiptsPage;
