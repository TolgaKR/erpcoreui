import { BrowserRouter as Router, Routes, Route } from "react-router";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import UserProfiles from "./pages/UserProfiles";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import Calendar from "./pages/Calendar";
import BasicTables from "./pages/Tables/BasicTables";
import FormElements from "./pages/Forms/FormElements";
import Blank from "./pages/Blank";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import { SearchProvider } from "./context/SearchContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import StockListPage from "./pages/StockPages/StockListPage";
import StockCreatePage from "./pages/StockPages/StockCreatePage";
import StockBarcodeManagement from "./pages/StockPages/StockBarcodeManagement";
import StockType from "./pages/StockPages/StockType";
import StockUnit from "./pages/StockPages/StockUnit";
import StockBarcodeType from "./pages/StockPages/StockBarcodeType";
import TaxRateCard from "./pages/StockPages/TaxRateCard";
import ServiceListPage from "./pages/ServicePages/ServiceListPage";
import ServiceCardCreatePage from "./pages/ServicePages/ServiceCardCreatePage";
import ExpenseCardPage from "./pages/ExpenseCardPages/ExpenseCardPage";
import WarehouseManPage from "./pages/WarehousePages/WarehouseManPage";
import AccountManagementPage from "./pages/AccountCardPages/AccountManagementPage";
import AccountMainGroup from "./pages/AccountCardPages/AccountMainGroup";
import AccountAddressesManagement from "./pages/AccountCardPages/AccountAddresses";
import BankAccountCardPage from "./pages/BankCards/BankAccountCard";
import BankCardManagement from "./pages/BankCards/BankCard";
import CashCardManagement from "./pages/CashCardPages/CashCard";
import CashTypePage from "./pages/CashCardPages/CashType";
import EmployeeTypePage from "./pages/PersonelPages/EmployeeType";
import WarehouseTypePage from "./pages/WarehouseTypesPages/WarehouseTypePage";
import ServiceMainGroupPage from "./pages/ServiceMainGroupPages/ServiceMainGroupPage";
import EmployeeCardListPage from "./pages/PersonelPages/EmployeeCardListPage";
import CreditCardPage from "./pages/CreditCardPages/CreditCardPage";
import PosCardPage from "./pages/PosCardPages/PosCardPage";
import BudgetDefinitionPage from "./pages/BudgetDefinitionPages/BudgetDefinitionPage";
import BusinessCenterPage from "./pages/BusinessCenterPages/BusinessCenterPage";
import PriceListCard from "./pages/PricePages/PriceListCard";
import AccountCreatePage from "./pages/AccountCardPages/AccountCreatePage";
import StockMainGroupListPage from "./pages/StockPages/StockMainGroupListPage";
import StockMainSubGroupPage from "./pages/StockPages/StockMainSubGroupPage";
import StockSubGroupPage from "./pages/StockPages/StockSubGroupPage";
import StockCategoryList from "./pages/StockPages/StokcCategoryList";
import StockCategoryPage from "./pages/StockPages/StockCategoryPage";
import CostGroupManagement from "./pages/CostGroupPages/CostGroup";
import SalesInvoicePage from "./pages/DocumentPages/SalesInvoicePage";
import PurchaseInvoicePage from "./pages/DocumentPages/PurchaseInvoicePage";
import ReceivedOfferPage from "./pages/DocumentPages/ReceivedOfferPage";
import SalesOfferPage from "./pages/DocumentPages/SalesOfferPage";
import SalesOrderPage from "./pages/DocumentPages/SalesOrderPage";
import PurchaseOrderPage from "./pages/DocumentPages/PurchaseOrderPage";
import SalesProformaPage from "./pages/DocumentPages/SalesProformaPage";
import PurchaseProformaPage from "./pages/DocumentPages/PurchaseProformaPage";
import SalesWaybillPage from "./pages/DocumentPages/SalesWaybillPage";
import PurchaseWaybillPage from "./pages/DocumentPages/PurchaseWaybillPage";
import AccountMovementPage from "./pages/AccountCardPages/AccountMovementPage";
import IncomingTransferPage from "./pages/DocumentPages/IncomingTransferPage";
import OutgoingTransferPage from "./pages/DocumentPages/OutgoingTransferPage";
import CashCollectionPage from "./pages/DocumentPages/CashCollectionPage";
import CashPaymentPage from "./pages/DocumentPages/CashPaymentPage";
import DebitMemoPage from "./pages/DocumentPages/DebitMemoPage";
import CreditMemoPage from "./pages/DocumentPages/CreditMemoPage";
import CheckInPage from "./pages/DocumentPages/CheckInPage";
import CheckOutPage from "./pages/DocumentPages/CheckOutPage";
import PromissoryNoteInPage from "./pages/DocumentPages/PromissoryNoteInPage";
import PromissoryNoteOutPage from "./pages/DocumentPages/PromissoryNoteOutPage";
import ExpenseVoucherPage from "./pages/DocumentPages/ExpenseVoucherPage";
import ExpenditureReceiptPage from "./pages/DocumentPages/ExpenditureReceiptPage";
import CostReportPage from "./pages/ReportPages/CostReportPage";
import AccountStatementReportPage from "./pages/ReportPages/AccountStatementReportPage";
import AccountBalanceReportPage from "./pages/ReportPages/AccountBalanceReportPage";
import ServiceReportPage from "./pages/ReportPages/ServiceReportPage";
import StockQuantityReportPage from "./pages/ReportPages/StockQuantityReportPage";
import SalesReportPage from "./pages/ReportPages/SalesReportPage";
import PurchaseReportPage from "./pages/ReportPages/PurchaseReportPage";
import CashFlowReportPage from "./pages/ReportPages/CashFlowReportPage";
import ReceivablesReportPage from "./pages/ReportPages/ReceivablesReportPage";
import PayablesReportPage from "./pages/ReportPages/PayablesReportPage";
import ProfitLossReportPage from "./pages/ReportPages/ProfitLossReportPage";
import QuickSalePOSPage from "./pages/QuickSalePages/QuickSalePOSPage";
import PosTerminalPage from "./pages/QuickSalePages/PosTerminalPage";
import ShiftReportPage from "./pages/QuickSalePages/ShiftReportPage";
import QuickSaleCategoryPage from "./pages/QuickSalePages/QuickSaleCategoryPage";
import QuickSaleProductPage from "./pages/QuickSalePages/QuickSaleProductPage";
import QuickSaleSettingsPage from "./pages/QuickSalePages/QuickSaleSettingsPage";
import PermissionManagementPage from "./pages/PermissionManagementPage";

export default function App() {
  return (
    <SearchProvider>
      <Router>
        <ScrollToTop />
        <Routes>
            {/* Dashboard Layout - Protected Routes */}
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route index path="/" element={<Home />} />

              {/* Others Page */}
              <Route path="/profile" element={<UserProfiles />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/blank" element={<Blank />} />

              {/* Stock Pages */}
              <Route path="/cards/stock" element={<StockListPage />} />
              <Route path="/cards/stock/create" element={<StockCreatePage />} />
              <Route path="/cards/stock-barcode" element={<StockBarcodeManagement />} />
              <Route path="/groups/stock-main" element={<StockMainGroupListPage />} />
              <Route path="/groups/stock-sub" element={<StockSubGroupPage />} />
              <Route path="/groups/stock-category" element={<StockCategoryList />} />
              <Route path="/settings/stock-main-sub-group" element={<StockMainSubGroupPage />} />
              <Route path="/settings/stock-type-card" element={<StockType />} />
              <Route path="/settings/stock-category-card" element={<StockCategoryPage />} />
              <Route path="/settings/unit-card" element={<StockUnit />} />
              <Route path="/settings/barcode-type-card" element={<StockBarcodeType />} />
              <Route path="/settings/tax-card" element={<TaxRateCard />} />
              <Route path="/settings/account-main-group" element={<AccountMainGroup />} />

              {/* Price Pages */}
              <Route path="/cards/price-list" element={<PriceListCard />} />

              {/* Warehouse Page */}
              <Route path="/cards/warehouse" element={<WarehouseManPage />} />
              <Route path="/cards/account" element={<AccountManagementPage />} />
              <Route path="/cards/account/create" element={<AccountCreatePage />} />
              <Route path="/cards/bank-account" element={<BankAccountCardPage />} />
              <Route path="/settings/cash-types" element={<CashTypePage />} />
              <Route path="/settings/personnel-types" element={<EmployeeTypePage />} />
              <Route path="/settings/warehouse-types" element={<WarehouseTypePage />} />
              <Route path="/settings/service-main-group" element={<ServiceMainGroupPage />} />
              <Route path="/groups/customer-main" element={<AccountMainGroup />} />
              <Route path="/cards/customer-address" element={<AccountAddressesManagement />} />
              <Route path="/cards/bank" element={<BankCardManagement />} />
              <Route path="/cards/cash" element={<CashCardManagement />} />
              <Route path="/cards/credit-card" element={<CreditCardPage />} />
              <Route path="/cards/pos" element={<PosCardPage />} />
              <Route path="/cards/personnel" element={<EmployeeCardListPage />} />
              <Route path="/cards/budget" element={<BudgetDefinitionPage />} />
              <Route path="/cards/work-center" element={<BusinessCenterPage />} />

              {/* Service Pages */}
              <Route path="/cards/service" element={<ServiceListPage />} />
              <Route path="/cards/service/create" element={<ServiceCardCreatePage />} />
              <Route path="/cards/expense" element={<ExpenseCardPage />} />

              {/* Cost Group Pages */}
              <Route path="/groups/expense-group" element={<CostGroupManagement />} />

              {/* Movement Pages */}
              <Route path="/movements/customer" element={<AccountMovementPage />} />

              {/* Permission Management Page */}
              <Route path="/settings/authority-management" element={<PermissionManagementPage />} />

              {/* Document Pages */}
              <Route path="/documents/sales-invoice" element={<SalesInvoicePage />} />
              <Route path="/documents/purchase-invoice" element={<PurchaseInvoicePage />} />
              <Route path="/documents/received-offer" element={<ReceivedOfferPage />} />
              <Route path="/documents/sales-offer" element={<SalesOfferPage />} />
              <Route path="/documents/sales-order" element={<SalesOrderPage />} />
              <Route path="/documents/purchase-order" element={<PurchaseOrderPage />} />
              <Route path="/documents/sales-proforma" element={<SalesProformaPage />} />
              <Route path="/documents/purchase-proforma" element={<PurchaseProformaPage />} />
              <Route path="/documents/sales-waybill" element={<SalesWaybillPage />} />
              <Route path="/documents/purchase-waybill" element={<PurchaseWaybillPage />} />
              <Route path="/documents/incoming-transfer" element={<IncomingTransferPage />} />
              <Route path="/documents/outgoing-transfer" element={<OutgoingTransferPage />} />
              <Route path="/documents/cash-collection" element={<CashCollectionPage />} />
              <Route path="/documents/cash-payment" element={<CashPaymentPage />} />
              <Route path="/documents/debit-slip" element={<DebitMemoPage />} />
              <Route path="/documents/credit-slip" element={<CreditMemoPage />} />
              <Route path="/documents/check-in" element={<CheckInPage />} />
              <Route path="/documents/check-out" element={<CheckOutPage />} />
              <Route path="/documents/promissory-note-in" element={<PromissoryNoteInPage />} />
              <Route path="/documents/promissory-note-out" element={<PromissoryNoteOutPage />} />
              <Route path="/documents/expense-receipt" element={<ExpenseVoucherPage />} />
              <Route path="/documents/expense-slip" element={<ExpenditureReceiptPage />} />

              {/* Reports */}
              <Route path="/reports/cost" element={<CostReportPage />} />
              <Route path="/reports/account-statement" element={<AccountStatementReportPage />} />
              <Route path="/reports/account-balance" element={<AccountBalanceReportPage />} />
              <Route path="/reports/service" element={<ServiceReportPage />} />
              <Route path="/reports/stock-quantity" element={<StockQuantityReportPage />} />
              <Route path="/reports/sales" element={<SalesReportPage />} />
              <Route path="/reports/purchase" element={<PurchaseReportPage />} />
              <Route path="/reports/cash-flow" element={<CashFlowReportPage />} />
              <Route path="/reports/receivables" element={<ReceivablesReportPage />} />
              <Route path="/reports/payables" element={<PayablesReportPage />} />
              <Route path="/reports/profit-loss" element={<ProfitLossReportPage />} />

              {/* Quick Sale / Retail Management Pages */}
              <Route path="/retail/pos" element={<QuickSalePOSPage />} />
              <Route path="/retail/terminals" element={<PosTerminalPage />} />
              <Route path="/retail/shift-reports" element={<ShiftReportPage />} />
              <Route path="/retail/categories" element={<QuickSaleCategoryPage />} />
              <Route path="/retail/products" element={<QuickSaleProductPage />} />
              <Route path="/retail/settings" element={<QuickSaleSettingsPage />} />

              {/* Forms */}
              <Route path="/form-elements" element={<FormElements />} />

              {/* Tables */}
              <Route path="/basic-tables" element={<BasicTables />} />

              {/* Ui Elements */}
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/avatars" element={<Avatars />} />
              <Route path="/badge" element={<Badges />} />
              <Route path="/buttons" element={<Buttons />} />
              <Route path="/images" element={<Images />} />
              <Route path="/videos" element={<Videos />} />

              {/* Charts */}
              <Route path="/line-chart" element={<LineChart />} />
              <Route path="/bar-chart" element={<BarChart />} />
            </Route>

            {/* Auth Layout - Public Routes */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Fallback Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </SearchProvider>
  );
}


