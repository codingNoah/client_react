import { createBrowserRouter } from "react-router";
import SideImageLayout from "@/routes/layouts/auth/SideImageLayout";
import LoginPage from "@/pages/auth/LoginPage";
import { SignUpPage } from "@/pages/auth/SignUpPage";
import Email2FAOtpPage from "@/pages/auth/Email2FAOtpPage";
import NoSideImageLayout from "@/routes/layouts/auth/NosideImageLayout";
import { PasswordForgetPage } from "@/pages/auth/PasswordForgetPage";
import { PasswordResetPage } from "@/pages/auth/PasswordResetPage";
import { AppLayout } from "@/routes/layouts/dashboard/AppLayout";
// import DashboardPage from "@/pages/DashboardPage";
import ReiDirectoryPage from "@/pages/ReiDirectoryPage";
import { SettingLayout } from "@/modules/setting/SettingLayout";
import { PublicProfile } from "@/modules/setting/Tabs/PublicProfile";
import AccountSetting from "@/modules/setting/Tabs/AccountSetting";
import Expertise from "@/modules/setting/Tabs/Expertise";
import { ProfilePage } from "@/pages/ProfilePage";
import NetworkingPage from "@/pages/NetworkPage";
import { NotificationSettings } from "@/modules/setting/Tabs/NotificationSetting";
import { UserProfilePage } from "@/pages/UserProfilePage";
import ToastTestPage from "@/pages/ToastTestPage";

import ReportsSlidePage from "@/pages/ReportsPage";
import { PropertyViewLayout } from "@/modules/properties-view/PropertyViewLayout";
import PropertyBase from "@/modules/properties-view/Pages/PropertyBase";
import DraftProperties from "@/modules/properties-view/Pages/DraftProperties";
import OffersAndRequestsPage from "@/modules/properties-view/Pages/OffersAndRequestsPage";
import PropertyListingPage from "@/pages/PropertyListingPage";
import PropertyListingInitialPage from "@/pages/PropertyListingInitialPage";
import ReiSearchPage from "@/pages/ReiSearchPage";
import NotificationPage from "@/modules/notifications/components/NotificationPage";
import BuyersBoxPage from "@/modules/buyers-box/BuyersBoxPage";
import OffersAndRequestsLayout from "@/modules/properties-view/OffersAndRequestsLayout";
import OffersPage from "@/modules/properties-view/Pages/OffersPage";
import AddressRequestsPage from "@/modules/properties-view/Pages/AddressRequestsPage";
import MarketplacePage from "@/pages/MarketplacePage";
import BuyersPage from "@/pages/BuyersPage";
import OffersManagementPage from "@/modules/offers-management/OffersManagementPage";
import AllAddressRequestsPage from "@/modules/address-request/AddressRequestsPage";
import CrmIntegrationPage from "@/pages/CrmIntegrationPage";
import CrmCallbackPage from "@/pages/CrmCallbackPage";
import publishedPropertyPage from "@/pages/publishedPropertyPage";
import ConnectionPage from "@/modules/connection/ConnectionPage";
import { DashboardPage } from "@/modules/dashboard";
import { TestPage } from "@/pages/testPage";
import SharedProperties from "@/modules/properties-view/Pages/SharedProperties";
import PublishedProperties from "@/modules/properties-view/Pages/PublishedProperties";
export const router = createBrowserRouter([
  {
    Component: SideImageLayout,
    children: [
      {
        index: true,
        path: "/login",
        Component: LoginPage,
      },
      {
        path: "/signup",
        Component: SignUpPage,
      },
    ],
  },
  {
    Component: ReiSearchPage,
    path: "/rei-search",
  },

  {
    Component: NoSideImageLayout,
    children: [
      {
        path: "/email-2fa-otp",
        Component: Email2FAOtpPage,
      },
      {
        path: "forgot-password",
        Component: PasswordForgetPage,
      },
      {
        path: "reset-password/:token",
        Component: PasswordResetPage,
      },
    ],
  },

  {
    Component: AppLayout,
    children: [
      {
        path: "/",
        index: true,
        Component: DashboardPage,
      },
      {
        path: "/notifications",
        Component: NotificationPage,
      },
      {
        path: "/rei-directory",
        Component: ReiDirectoryPage,
      },
      {
        path: "/reports",
        Component: ReportsSlidePage,
      },
      {
        path: "/network",
        Component: NetworkingPage,
      },
      {
        path: "/buyers-box/:buyerID",
        Component: BuyersBoxPage,
      },
      {
        path: "/home-dispo",
        Component: MarketplacePage,
      },
      {
        path: "/home-dispo/published-property",
        Component: publishedPropertyPage,
      },
      {
        path: "/test-page",
        Component: TestPage,
      },
      {
        path: "/buyers",
        Component: BuyersPage,
      },
      {
        Component: SettingLayout,
        children: [
          {
            path: "settings",
            index: true,
            Component: PublicProfile,
          },
          {
            path: "/settings/account-settings",
            Component: AccountSetting,
          },
          {
            path: "settings/expertise",
            Component: Expertise,
          },
          {
            path: "settings/notifications",
            Component: NotificationSettings,
          },
        ],
      },
      {
        Component: PropertyViewLayout,
        path: "/properties",
        children: [
          {
            index: true,
            Component: PropertyBase,
          },
          {
            path: "drafts",
            Component: DraftProperties,
          },
          {
            path: "offers",
            Component: OffersManagementPage,
          },
          {
            path: "shared",
            Component: SharedProperties,
          },
          {
            path: "published",
            Component: PublishedProperties,
          },
          {
            path: "requests",
            Component: AllAddressRequestsPage,
          },
        ],
      },
      {
        Component: OffersAndRequestsLayout,
        path: "/properties",
        children: [
          {
            index: true,
            Component: OffersPage,
          },
          {
            path: "offers-management",
            Component: OffersPage,
          },
          {
            path: "requests",
            Component: AddressRequestsPage,
          },
        ],
      },
      {
        path: "/properties/add/:propertyId",
        Component: PropertyListingPage,
      },
      {
        path: "properties/add",
        Component: PropertyListingInitialPage,
      },
      {
        path: "profile",
        Component: ProfilePage,
      },
      {
        path: "toast-test",
        Component: ToastTestPage,
      },
      {
        path: "user/:id",
        Component: UserProfilePage,
      },
      {
        path: "/integration/crm",
        Component: CrmIntegrationPage,
      },
      {
        Component: CrmCallbackPage,
        path: "/crm",
      },
      {
        path: "/connections",
        Component: ConnectionPage,
      },
    ],
  },
]);
