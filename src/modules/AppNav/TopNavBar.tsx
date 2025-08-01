import { LogOutIcon, Menu, Moon, Search, Sun } from "lucide-react";

import REILogo from "@/assets/rei_logo.svg";
import MobileLogo from "@/assets/images/homedipo_icon.svg";
import UserAvatar from "./User";
import { ModeToggle } from "@/components/shared/ModeToggle";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSidebar } from "@/context/SidebarContext";
import { useTheme } from "@/components/theme-provider";
import { useDispatch, useSelector } from "react-redux";
import { openInbox, closeInbox } from "@/redux/api/messaging/messagingSlice";
import { useRef } from "react";
import InboxPanel from "@/modules/messaging/components/MessagePopup";
import type { RootState } from "@/redux/store";
import { REISearch } from "@/components/shared/REISearch";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogClose,
} from "@/components/ui/dialog";
import { logOut, selectCurrentUser } from "@/redux/api/auth/userSlice";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useAppDispatch } from "@/redux/hook";

// Custom SVG Icons (you can replace these with your own SVGs)
const ChatIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 46 46"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g filter="url(#filter0_d_1001_107526)">
      <path
        d="M6.89939 1.88997C6.99043 1.88954 7.08147 1.88911 7.17527 1.88867C7.47816 1.88752 7.78101 1.88809 8.08389 1.88866C8.30195 1.88834 8.52 1.88765 8.73805 1.88699C9.26758 1.88562 9.79709 1.88555 10.3266 1.88597C10.7574 1.88629 11.1881 1.88617 11.6188 1.88575C11.711 1.88566 11.711 1.88566 11.8051 1.88556C11.9299 1.88544 12.0548 1.88532 12.1797 1.88519C13.3492 1.88409 14.5186 1.88453 15.6881 1.88545C16.7561 1.88625 17.824 1.88521 18.892 1.88329C19.9907 1.88133 21.0894 1.88056 22.188 1.88109C22.804 1.88137 23.42 1.8812 24.036 1.87979C24.5604 1.87861 25.0848 1.87856 25.6093 1.87996C25.8764 1.88064 26.1435 1.88064 26.4106 1.87958C28.2293 1.87292 29.6802 2.0755 31.0666 3.36525C32.0214 4.34046 32.5381 5.5434 32.5316 6.90554C32.532 6.97559 32.5323 7.04564 32.5326 7.11781C32.5334 7.3506 32.5331 7.58337 32.5328 7.81617C32.5331 7.98387 32.5335 8.15157 32.534 8.31927C32.5351 8.77348 32.5351 9.22769 32.5349 9.6819C32.5348 10.0617 32.5352 10.4415 32.5356 10.8213C32.5365 11.7177 32.5365 12.6142 32.5361 13.5106C32.5356 14.4339 32.5366 15.3572 32.5383 16.2804C32.5397 17.0745 32.5402 17.8685 32.5399 18.6625C32.5398 19.1362 32.54 19.6098 32.5411 20.0835C32.5421 20.5291 32.5419 20.9747 32.5409 21.4204C32.5407 21.5834 32.5409 21.7464 32.5416 21.9094C32.5481 23.6308 32.2223 24.9817 30.9735 26.2463C30.3762 26.8025 29.7549 27.171 28.9805 27.4197C28.9292 27.4363 28.8778 27.4529 28.8249 27.4701C28.0266 27.709 27.2036 27.6851 26.3779 27.6779C26.2632 27.6772 26.1484 27.6766 26.0336 27.676C25.851 27.6751 25.6684 27.6741 25.4858 27.673C25.0335 27.6702 24.5813 27.6689 24.129 27.6685C24.0301 27.6684 24.0301 27.6684 23.9292 27.6683C23.6576 27.6681 23.386 27.668 23.1144 27.6678C22.3462 27.6673 21.578 27.6654 20.8098 27.6592C20.1976 27.6543 19.5855 27.6525 18.9733 27.6543C18.65 27.6552 18.327 27.6545 18.0038 27.65C17.6996 27.6457 17.3957 27.6457 17.0914 27.6488C16.9282 27.6494 16.7649 27.6456 16.6017 27.6417C15.9169 27.6539 15.5673 27.8202 15.1014 28.2971C15.0656 28.3352 15.0297 28.3734 14.9928 28.4127C14.7839 28.6336 14.5663 28.8208 14.3282 29.0093C14.0429 29.2391 13.7666 29.4745 13.4958 29.7213C13.1508 30.0358 12.7931 30.3304 12.4303 30.624C12.2184 30.7993 12.0142 30.9803 11.811 31.1655C11.4658 31.4801 11.1079 31.775 10.7448 32.0684C10.5358 32.2415 10.3357 32.4209 10.1361 32.6047C9.82408 32.8887 9.50175 33.1538 9.16833 33.412C9.12372 33.4468 9.07911 33.4816 9.03314 33.5174C8.63089 33.8249 8.30237 33.9049 7.79938 33.8533C7.34406 33.6926 7.05269 33.4029 6.8366 32.9707C6.82925 32.8028 6.82717 32.6346 6.82749 32.4664C6.82748 32.4147 6.82747 32.3631 6.82746 32.3098C6.82751 32.1388 6.82814 31.9678 6.82877 31.7967C6.82892 31.6782 6.82903 31.5597 6.82911 31.4412C6.82942 31.1292 6.83021 30.8171 6.83109 30.505C6.83191 30.1867 6.83228 29.8683 6.83268 29.5499C6.83354 28.9251 6.83491 28.3003 6.8366 27.6754C6.75062 27.6658 6.66465 27.6561 6.57606 27.6462C6.46097 27.6326 6.34588 27.6191 6.23079 27.6055C6.1744 27.5993 6.118 27.593 6.0599 27.5866C4.81432 27.4376 3.62298 26.8116 2.82502 25.8301C2.08731 24.8769 1.68922 23.8574 1.69051 22.6488C1.69027 22.579 1.69003 22.5091 1.68979 22.4372C1.68909 22.2032 1.68897 21.9693 1.68885 21.7353C1.68848 21.5675 1.68807 21.3997 1.68764 21.2319C1.68659 20.776 1.68607 20.3202 1.68571 19.8643C1.68548 19.5793 1.68515 19.2943 1.68479 19.0094C1.68369 18.1173 1.68292 17.2253 1.68261 16.3333C1.68225 15.3044 1.68084 14.2755 1.67852 13.2466C1.67678 12.4508 1.67597 11.6551 1.67587 10.8593C1.67578 10.3842 1.67531 9.90918 1.67387 9.43414C1.67255 8.98699 1.67238 8.53986 1.67308 8.09271C1.67315 7.92903 1.6728 7.76534 1.672 7.60167C1.66455 5.97086 1.97775 4.58452 3.14595 3.36525C4.18268 2.37194 5.47659 1.88175 6.89939 1.88997ZM7.41828 13.1385C6.92044 13.8437 6.8272 14.4549 6.91683 15.3198C7.07034 15.9955 7.44052 16.5345 8.02441 16.9078C8.72204 17.2815 9.30731 17.4157 10.0822 17.2328C10.8545 16.9769 11.3282 16.5004 11.7383 15.8149C12.0165 15.2224 11.9968 14.46 11.8085 13.8471C11.4758 13.1181 10.9929 12.6117 10.2464 12.3111C9.13846 11.9643 8.20755 12.3313 7.41828 13.1385ZM15.1005 13.1535C14.6213 13.7859 14.5048 14.3271 14.5755 15.1151C14.6953 15.8983 15.0126 16.431 15.647 16.8993C16.3203 17.3485 16.8799 17.3737 17.6679 17.2453C18.5143 17.0187 18.986 16.5753 19.4198 15.8306C19.7095 15.2416 19.7037 14.4597 19.5057 13.843C19.1601 13.1152 18.7468 12.6352 17.9979 12.3293C16.9225 11.9595 15.8523 12.3092 15.1005 13.1535ZM22.8228 13.1385C22.3249 13.8437 22.2317 14.4549 22.3213 15.3198C22.4748 15.9955 22.845 16.5345 23.4289 16.9078C24.1265 17.2815 24.7118 17.4157 25.4867 17.2328C26.259 16.9769 26.7327 16.5004 27.1427 15.8149C27.421 15.2224 27.4013 14.46 27.2129 13.8471C26.8803 13.1181 26.3974 12.6117 25.6509 12.3111C24.5429 11.9643 23.612 12.3313 22.8228 13.1385Z"
        fill="url(#paint0_linear_1001_107526)"
      />
      <path
        d="M35.0778 17.3271C35.5356 17.319 35.9935 17.3133 36.4514 17.3094C36.6066 17.3078 36.7618 17.3057 36.917 17.3028C38.6823 17.2718 40.0984 17.5826 41.4161 18.8515C42.4568 20.0217 42.8051 21.2202 42.8021 22.7521C42.8024 22.8693 42.8028 22.9865 42.8033 23.1038C42.8044 23.4204 42.8044 23.737 42.8042 24.0537C42.8041 24.3188 42.8045 24.584 42.8049 24.8491C42.8058 25.4751 42.8058 26.1011 42.8053 26.7271C42.8049 27.3711 42.8058 28.015 42.8076 28.6589C42.809 29.2135 42.8095 29.7681 42.8092 30.3227C42.809 30.6531 42.8092 30.9836 42.8104 31.3141C42.8114 31.625 42.8112 31.936 42.8102 32.247C42.81 32.3604 42.8102 32.4739 42.8109 32.5874C42.8187 34.0291 42.3726 35.3661 41.3634 36.4197C40.4895 37.2797 39.4575 37.7437 38.2507 37.877C38.1628 37.8873 38.1628 37.8873 38.0731 37.8979C37.9305 37.9146 37.7879 37.9306 37.6452 37.9466C37.6461 37.9966 37.647 38.0466 37.6479 38.0982C37.6568 38.6201 37.6628 39.142 37.6672 39.664C37.6692 39.8586 37.672 40.0532 37.6755 40.2478C37.6803 40.5281 37.6826 40.8082 37.6844 41.0885C37.6864 41.1751 37.6885 41.2617 37.6906 41.3509C37.6908 41.9044 37.621 42.1882 37.244 42.6C36.8987 42.849 36.5862 42.8705 36.1738 42.8805C35.6456 42.782 35.2468 42.4102 34.8571 42.0635C34.7583 41.9771 34.6593 41.8908 34.5603 41.8046C34.4878 41.7413 34.4878 41.7413 34.4139 41.6767C34.2221 41.5109 34.0261 41.3507 33.8292 41.191C33.5066 40.929 33.188 40.6628 32.8714 40.3937C32.4829 40.0635 32.0903 39.7392 31.6949 39.4174C31.389 39.1659 31.087 38.9098 30.7855 38.653C30.6655 38.5509 30.5449 38.4493 30.4243 38.3478C30.3689 38.2915 30.3134 38.2353 30.2563 38.1774C29.9258 37.9639 29.6521 37.982 29.2663 37.9856C29.1906 37.985 29.1149 37.9844 29.0369 37.9838C28.7865 37.9823 28.5363 37.983 28.286 37.9836C28.1112 37.9828 27.9363 37.9818 27.7615 37.9807C27.3007 37.9781 26.8399 37.9773 26.3791 37.9769C25.6441 37.9762 24.9092 37.9734 24.1743 37.9696C23.9189 37.9686 23.6636 37.9686 23.4082 37.9688C21.5179 37.965 19.9129 37.7198 18.4799 36.3921C17.5465 35.3894 17.0746 34.1412 17.0902 32.7889C17.0904 32.7133 17.0907 32.6378 17.0909 32.5599C17.0918 32.3213 17.0938 32.0826 17.0959 31.844C17.0967 31.6811 17.0974 31.5181 17.0981 31.3552C17.0998 30.9582 17.1026 30.5612 17.1059 30.1641C17.1651 30.1639 17.2243 30.1636 17.2852 30.1633C18.7306 30.1568 20.1759 30.1494 21.6213 30.1411C22.3202 30.137 23.0192 30.1333 23.7182 30.1303C24.328 30.1276 24.9377 30.1244 25.5475 30.1206C25.8699 30.1186 26.1923 30.1168 26.5146 30.1157C26.8191 30.1147 27.1236 30.1129 27.4281 30.1106C27.591 30.1095 27.7538 30.1092 27.9166 30.1089C29.9691 30.0906 31.7548 29.5835 33.2607 28.1376C34.8229 26.4548 35.0014 24.4341 35.0229 22.2475C35.0246 22.105 35.0263 21.9625 35.028 21.8199C35.0324 21.448 35.0364 21.076 35.0402 20.7041C35.0443 20.3233 35.0488 19.9425 35.0532 19.5616C35.0618 18.8168 35.0699 18.0719 35.0778 17.3271Z"
        fill="url(#paint1_linear_1001_107526)"
      />
    </g>
    <defs>
      <filter
        id="filter0_d_1001_107526"
        x="0.671875"
        y="0.878906"
        width="45.1406"
        height="45"
        filterUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
      >
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dx="1" dy="1" />
        <feGaussianBlur stdDeviation="1" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        />
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow_1001_107526"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="effect1_dropShadow_1001_107526"
          result="shape"
        />
      </filter>
      <linearGradient
        id="paint0_linear_1001_107526"
        x1="-5.44908"
        y1="23.8015"
        x2="13.7436"
        y2="42.8135"
        gradientUnits="userSpaceOnUse"
      >
        <stop stop-color="#D0FF00" />
        <stop offset="0.905489" stop-color="#4DD000" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_1001_107526"
        x1="11.1566"
        y1="34.831"
        x2="26.4968"
        y2="50.6649"
        gradientUnits="userSpaceOnUse"
      >
        <stop stop-color="#D0FF00" />
        <stop offset="0.905489" stop-color="#4DD000" />
      </linearGradient>
    </defs>
  </svg>
);

const NotificationIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 35 42"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M16.7415 0.544987C16.5906 0.612069 16.367 0.764492 16.2447 0.883695C15.8168 1.30051 15.7649 1.48921 15.7226 2.7813L15.6835 3.97961L14.9661 4.12817C13.5821 4.41476 12.0884 5.06612 10.7854 5.95138C9.86757 6.57483 8.29022 8.20249 7.66091 9.17543C6.83035 10.4596 6.23591 11.8932 5.90645 13.4069C5.76617 14.0514 5.74258 14.5548 5.69116 17.9917C5.62737 22.2573 5.58584 22.6952 5.10206 24.1967C4.50794 26.0406 3.61797 27.4816 2.14047 28.992C0.859671 30.3014 0.714844 30.5812 0.714844 31.7459C0.714844 32.4596 0.738982 32.6008 0.929263 32.9984C1.34392 33.865 2.16218 34.5002 3.09619 34.6807C3.70402 34.7981 31.05 34.7925 31.6761 34.6748C32.5758 34.5057 33.3943 33.862 33.8076 32.9984C33.9978 32.6008 34.022 32.4596 34.022 31.7459C34.022 30.5895 33.8662 30.2814 32.6667 29.0668C31.6482 28.0354 31.1891 27.4544 30.6405 26.5019C29.9578 25.3169 29.4908 24.0222 29.2389 22.6166C29.1276 21.9947 29.0915 21.1339 29.0453 17.9917C28.9946 14.5496 28.9714 14.0523 28.8306 13.4069C28.3088 11.0137 27.3147 9.16666 25.6024 7.40917C23.9117 5.67372 21.9763 4.58488 19.7708 4.12817L19.0534 3.97961L19.0142 2.7813C18.9719 1.48921 18.9201 1.30067 18.4922 0.883535C18.0324 0.435355 17.3047 0.294595 16.7415 0.544987ZM11.2556 36.5697C11.2556 36.8363 11.7453 38.0382 12.0719 38.5732C13.4198 40.7811 16.0337 41.9693 18.4783 41.4852C20.198 41.1448 21.6313 40.1654 22.6035 38.6664C22.9494 38.1331 23.4731 36.8918 23.4787 36.5921C23.4811 36.4592 23.1389 36.4513 17.3684 36.4513C12.0402 36.4513 11.2556 36.4666 11.2556 36.5697Z"
      fill="url(#paint0_linear_344_10660)"
    />
    <defs>
      <linearGradient
        id="paint0_linear_344_10660"
        x1="34.1434"
        y1="33.8504"
        x2="-0.512425"
        y2="6.66902"
        gradientUnits="userSpaceOnUse"
      >
        <stop stop-color="#FF9500" />
        <stop offset="1" stop-color="#FFEA00" />
      </linearGradient>
    </defs>
  </svg>
);

const AppsIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="3" y="3" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="11" y="3" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="19" y="3" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="3" y="11" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="11" y="11" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="19" y="11" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="3" y="19" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="11" y="19" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="19" y="19" width="6" height="6" rx="1" fill="currentColor" />
  </svg>
);

const MessagingSection = () => {
  const isMobile = useMediaQuery("(max-width: 1024px)");
  const dispatch = useDispatch();
  const inboxOpen = useSelector(
    (state: RootState) => state.messaging.inboxOpen,
  );
  const closeTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleOpen = () => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    dispatch(openInbox());
  };
  const handleClose = () => {
    closeTimeout.current = setTimeout(() => {
      dispatch(closeInbox());
    }, 200); // Debounce close for better UX
  };

  if (isMobile) {
    return (
      <>
        <Button
          variant={"outline"}
          className="text-success hover:text-success/80 relative p-2 transition-colors"
          onClick={handleOpen}
        >
          <ChatIcon />
          <span className="bg-accent text-accent-foreground border-background absolute top-[0.25rem] right-[0.437rem] flex h-3 w-3 items-center justify-center rounded-full border-1 text-xs font-medium shadow-none outline-none">
            1
          </span>
        </Button>
        {inboxOpen && <InboxPanel onClose={() => dispatch(closeInbox())} />}
      </>
    );
  }
  // Desktop: open on hover, close on mouse leave
  return (
    <div
      className="relative"
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
    >
      <button className="text-success hover:text-success/80 relative p-2 transition-colors">
        <ChatIcon />
        <span className="bg-success border-background text-accent bg-accent-foreground absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium">
          1
        </span>
      </button>
      {inboxOpen && <InboxPanel onClose={() => dispatch(closeInbox())} />}
    </div>
  );
};

const MobileTopNavBar = () => {
  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logOut());
  };

  const { toggleMobileSidebar } = useSidebar();
  const { setTheme } = useTheme();
  const currentUser = useSelector(selectCurrentUser);
  return (
    <header className="bg-card border-b px-4 py-2">
      <div className="flex items-center justify-between">
        {/* Left Side */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleMobileSidebar}>
            <Menu className="h-6 w-6" />
          </Button>
          <img src={MobileLogo} alt="Logo" className="h-8 w-auto" />
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Search className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="top-0 mt-2 flex min-h-96 w-screen min-w-screen translate-y-0 p-2 pt-10">
              <REISearch />
              <DialogClose asChild></DialogClose>
            </DialogContent>
          </Dialog>

          <MessagingSection />
          <Button variant="outline" size="icon">
            <NotificationIcon />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Avatar>
                  <AvatarImage
                    src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
                    alt="User Avatar"
                  />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel className="flex items-center gap-2">
                <Avatar>
                  <AvatarImage
                    src="https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png"
                    alt="Phillip George"
                  />
                  <AvatarFallback className="text-xs">PG</AvatarFallback>
                </Avatar>
                <div className="flex flex-1 flex-col">
                  <span className="text-popover-foreground">
                    {currentUser?.name}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {currentUser?.email}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Button variant="ghost" className="flex gap-2 px-0">
                      <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:hidden dark:scale-0 dark:-rotate-90" />
                      <Moon className="hidden h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:block dark:scale-100 dark:rotate-0" />
                      <span className="sr-only">Toggle theme</span>
                      <span className="md:hidden">Theme</span>
                    </Button>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={() => setTheme("light")}>
                        Light
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setTheme("dark")}>
                        Dark
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setTheme("system")}>
                        System
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="gap-2" onClick={handleLogout}>
                <div className="flex w-full items-center gap-2">
                  <LogOutIcon />
                  Log out
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};
const TopNavBar = () => {
  const isMobile: boolean = useMediaQuery("(max-width: 1024px)");

  if (isMobile) {
    return <MobileTopNavBar />;
  }

  return (
    <header className="bg-card border-b px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Logo Section */}
        <div className="ml-15 flex items-center space-x-3">
          <img src={REILogo} className="h-10 w-auto" />
        </div>

        {/* Search Bar */}
        <div className="mx-8 max-w-2xl flex-1">
          <REISearch />
        </div>

        <div className="flex items-center space-x-4">
          {/* Action Icons */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <ModeToggle />
            {/* <ThemeToggle /> */}

            {/* Chat Icon */}
            <MessagingSection />
            {/* Notification Icon */}
            <button className="text-warning hover:text-warning/80 relative p-2 transition-colors">
              <NotificationIcon />
              <span className="bg-error text-primary-foreground absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium">
                12
              </span>
            </button>

            {/* Apps Icon */}
            <button className="text-primary hover:text-primary/80 p-2 transition-colors">
              <AppsIcon />
            </button>
          </div>
          {/* User Profile Dropdown */}
          <UserAvatar />
        </div>
      </div>
    </header>
  );
};

export default TopNavBar;
