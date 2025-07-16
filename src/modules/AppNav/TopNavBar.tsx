import { LogOutIcon, Menu, Moon,  Search, Sun } from 'lucide-react'

import REILogo from '@/assets/rei_logo.svg'
import MobileLogo from '@/assets/images/homedipo_icon.svg'
import UserAvatar from './User'
import { ModeToggle } from '@/components/shared/ModeToggle'
import { useIsMobile } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'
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
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useSidebar } from '@/context/SidebarContext'
import { useTheme } from '@/components/theme-provider'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux';
import { openMessagePopup, closeMessagePopup } from '@/redux/api/messaging/messagingSlice';
import { useRef } from 'react';
import { MessagePopup } from '@/modules/messaging/components/MessagePopup';
import type { RootState } from '@/redux/store';

// Custom SVG Icons (you can replace these with your own SVGs)
const ChatIcon = () => (
    <svg width="32" height="32" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.22751 0.889975C5.31855 0.889543 5.4096 0.889111 5.5034 0.888666C5.80628 0.887524 6.10914 0.888089 6.41202 0.888661C6.63007 0.888335 6.84812 0.887653 7.06618 0.886993C7.5957 0.885617 8.12522 0.885545 8.65475 0.885967C9.08548 0.886292 9.51621 0.886174 9.94694 0.885746C10.0391 0.885656 10.0391 0.885656 10.1332 0.885564C10.2581 0.885441 10.3829 0.885318 10.5078 0.885194C11.6773 0.884094 12.8468 0.884528 14.0163 0.88545C15.0842 0.886246 16.1522 0.885209 17.2201 0.883289C18.3188 0.881328 19.4175 0.880562 20.5162 0.881094C21.1322 0.881374 21.7481 0.8812 22.3641 0.879791C22.8885 0.878605 23.413 0.878564 23.9374 0.879957C24.2045 0.880636 24.4716 0.880644 24.7387 0.879584C26.5574 0.872921 28.0083 1.0755 29.3947 2.36525C30.3495 3.34046 30.8662 4.5434 30.8598 5.90554C30.8601 5.97559 30.8604 6.04564 30.8607 6.11781C30.8615 6.3506 30.8612 6.58337 30.8609 6.81617C30.8612 6.98387 30.8617 7.15157 30.8621 7.31927C30.8632 7.77348 30.8633 8.22769 30.8631 8.6819C30.863 9.06171 30.8634 9.44151 30.8637 9.82132C30.8646 10.7177 30.8647 11.6142 30.8642 12.5106C30.8637 13.4339 30.8647 14.3572 30.8664 15.2804C30.8678 16.0745 30.8683 16.8685 30.868 17.6625C30.8679 18.1362 30.8681 18.6098 30.8692 19.0835C30.8702 19.5291 30.8701 19.9747 30.869 20.4204C30.8688 20.5834 30.869 20.7464 30.8697 20.9094C30.8762 22.6308 30.5504 23.9817 29.3016 25.2463C28.7043 25.8025 28.0831 26.171 27.3087 26.4197C27.2573 26.4363 27.2059 26.4529 27.153 26.4701C26.3547 26.709 25.5318 26.6851 24.706 26.6779C24.5913 26.6772 24.4765 26.6766 24.3618 26.676C24.1792 26.6751 23.9965 26.6741 23.8139 26.673C23.3617 26.6702 22.9094 26.6689 22.4571 26.6685C22.3582 26.6684 22.3582 26.6684 22.2573 26.6683C21.9857 26.6681 21.7141 26.668 21.4425 26.6678C20.6743 26.6673 19.9062 26.6654 19.138 26.6592C18.5257 26.6543 17.9136 26.6525 17.3014 26.6543C16.9782 26.6552 16.6551 26.6545 16.3319 26.65C16.0277 26.6457 15.7238 26.6457 15.4196 26.6488C15.2563 26.6494 15.093 26.6456 14.9298 26.6417C14.245 26.6539 13.8955 26.8202 13.4296 27.2971C13.3937 27.3352 13.3578 27.3734 13.3209 27.4127C13.112 27.6336 12.8944 27.8208 12.6564 28.0093C12.371 28.2391 12.0947 28.4745 11.824 28.7213C11.479 29.0358 11.1212 29.3304 10.7584 29.624C10.5465 29.7993 10.3423 29.9803 10.1391 30.1655C9.79393 30.4801 9.43604 30.775 9.07289 31.0684C8.86397 31.2415 8.66381 31.4209 8.46425 31.6047C8.15221 31.8887 7.82988 32.1538 7.49646 32.412C7.45184 32.4468 7.40723 32.4816 7.36126 32.5174C6.95902 32.8249 6.6305 32.9049 6.12751 32.8533C5.67219 32.6926 5.38081 32.4029 5.16473 31.9707C5.15737 31.8028 5.1553 31.6346 5.15562 31.4664C5.15561 31.4147 5.15559 31.3631 5.15558 31.3098C5.15564 31.1388 5.15626 30.9678 5.15689 30.7967C5.15704 30.6782 5.15716 30.5597 5.15724 30.4412C5.15754 30.1292 5.15833 29.8171 5.15922 29.505C5.16004 29.1867 5.1604 28.8683 5.16081 28.5499C5.16167 27.9251 5.16304 27.3003 5.16473 26.6754C5.07875 26.6658 4.99277 26.6561 4.90419 26.6462C4.78909 26.6326 4.674 26.6191 4.55891 26.6055C4.50252 26.5993 4.44613 26.593 4.38802 26.5866C3.14245 26.4376 1.95111 25.8116 1.15314 24.8301C0.415432 23.8769 0.017341 22.8574 0.0186329 21.6488C0.0183945 21.579 0.0181562 21.5091 0.0179106 21.4372C0.0172149 21.2032 0.0170926 20.9693 0.0169728 20.7353C0.0166014 20.5675 0.0161982 20.3997 0.0157657 20.2319C0.0147134 19.776 0.0141959 19.3202 0.0138394 18.8643C0.0136041 18.5793 0.0132747 18.2943 0.0129163 18.0094C0.0118192 17.1173 0.0110439 16.2253 0.0107341 15.3333C0.0103748 14.3044 0.00896747 13.2755 0.00664208 12.2466C0.0049061 11.4508 0.00409816 10.6551 0.00399099 9.85926C0.00390701 9.38422 0.00343541 8.90918 0.00199977 8.43414C0.000674724 7.98699 0.000506214 7.53986 0.00120891 7.09271C0.00127057 6.92903 0.00092422 6.76534 0.000129134 6.60167C-0.00732493 4.97086 0.305873 3.58452 1.47407 2.36525C2.5108 1.37194 3.80471 0.881753 5.22751 0.889975ZM5.74641 12.1385C5.24856 12.8437 5.15533 13.4549 5.24496 14.3198C5.39846 14.9955 5.76865 15.5345 6.35253 15.9078C7.05016 16.2815 7.63544 16.4157 8.41035 16.2328C9.18263 15.9769 9.6563 15.5004 10.0664 14.8149C10.3446 14.2224 10.3249 13.46 10.1366 12.8471C9.80396 12.1181 9.32101 11.6117 8.57457 11.3111C7.46658 10.9643 6.53568 11.3313 5.74641 12.1385ZM13.4286 12.1535C12.9494 12.7859 12.8329 13.3271 12.9036 14.1151C13.0234 14.8983 13.3408 15.431 13.9752 15.8993C14.6484 16.3485 15.208 16.3737 15.996 16.2453C16.8425 16.0187 17.3141 15.5753 17.7479 14.8306C18.0376 14.2416 18.0318 13.4597 17.8338 12.843C17.4883 12.1152 17.0749 11.6352 16.326 11.3293C15.2506 10.9595 14.1804 11.3092 13.4286 12.1535ZM21.1509 12.1385C20.653 12.8437 20.5598 13.4549 20.6494 14.3198C20.8029 14.9955 21.1731 15.5345 21.757 15.9078C22.4546 16.2815 23.0399 16.4157 23.8148 16.2328C24.5871 15.9769 25.0608 15.5004 25.4709 14.8149C25.7491 14.2224 25.7294 13.46 25.5411 12.8471C25.2084 12.1181 24.7255 11.6117 23.979 11.3111C22.8711 10.9643 21.9402 11.3313 21.1509 12.1385Z" fill="url(#paint0_linear_964_5529)" />
        <path d="M33.4059 16.3271C33.8638 16.319 34.3216 16.3133 34.7795 16.3094C34.9347 16.3078 35.0899 16.3057 35.2451 16.3028C37.0104 16.2718 38.4266 16.5826 39.7442 17.8515C40.7849 19.0217 41.1332 20.2202 41.1302 21.7521C41.1305 21.8693 41.1309 21.9865 41.1314 22.1038C41.1325 22.4204 41.1325 22.737 41.1323 23.0537C41.1323 23.3188 41.1326 23.584 41.133 23.8491C41.1339 24.4751 41.134 25.1011 41.1335 25.7271C41.133 26.3711 41.134 27.015 41.1357 27.6589C41.1371 28.2135 41.1376 28.7681 41.1373 29.3227C41.1372 29.6531 41.1374 29.9836 41.1385 30.3141C41.1395 30.625 41.1393 30.936 41.1383 31.247C41.1381 31.3604 41.1383 31.4739 41.139 31.5874C41.1469 33.0291 40.7008 34.3661 39.6915 35.4197C38.8177 36.2797 37.7857 36.7437 36.5788 36.877C36.4909 36.8873 36.4909 36.8873 36.4012 36.8979C36.2586 36.9146 36.116 36.9306 35.9733 36.9466C35.9742 36.9966 35.9751 37.0466 35.976 37.0982C35.9849 37.6201 35.9909 38.142 35.9954 38.664C35.9974 38.8586 36.0001 39.0532 36.0036 39.2478C36.0085 39.5281 36.0107 39.8082 36.0125 40.0885C36.0146 40.1751 36.0166 40.2617 36.0188 40.3509C36.019 40.9044 35.9491 41.1882 35.5722 41.6C35.2269 41.849 34.9143 41.8705 34.5019 41.8805C33.9737 41.782 33.575 41.4102 33.1853 41.0635C33.0864 40.9771 32.9875 40.8908 32.8885 40.8046C32.816 40.7413 32.816 40.7413 32.742 40.6767C32.5502 40.5109 32.3542 40.3507 32.1573 40.191C31.8347 39.929 31.5162 39.6628 31.1995 39.3937C30.8111 39.0635 30.4184 38.7392 30.023 38.4174C29.7171 38.1659 29.4151 37.9098 29.1137 37.653C28.9936 37.5509 28.873 37.4493 28.7525 37.3478C28.697 37.2915 28.6416 37.2353 28.5844 37.1774C28.2539 36.9639 27.9802 36.982 27.5945 36.9856C27.5187 36.985 27.443 36.9844 27.365 36.9838C27.1147 36.9823 26.8644 36.983 26.6141 36.9836C26.4393 36.9828 26.2645 36.9818 26.0897 36.9807C25.6288 36.9781 25.168 36.9773 24.7072 36.9769C23.9723 36.9762 23.2373 36.9734 22.5024 36.9696C22.247 36.9686 21.9917 36.9686 21.7364 36.9688C19.8461 36.965 18.241 36.7198 16.808 35.3921C15.8746 34.3894 15.4027 33.1412 15.4183 31.7889C15.4186 31.7133 15.4188 31.6378 15.419 31.5599C15.4199 31.3213 15.4219 31.0826 15.424 30.844C15.4248 30.6811 15.4255 30.5181 15.4262 30.3552C15.4279 29.9582 15.4307 29.5612 15.434 29.1641C15.4932 29.1639 15.5524 29.1636 15.6134 29.1633C17.0587 29.1568 18.504 29.1494 19.9494 29.1411C20.6484 29.137 21.3473 29.1333 22.0463 29.1303C22.6561 29.1276 23.2659 29.1244 23.8756 29.1206C24.198 29.1186 24.5204 29.1168 24.8428 29.1157C25.1473 29.1147 25.4518 29.1129 25.7563 29.1106C25.9191 29.1095 26.0819 29.1092 26.2447 29.1089C28.2973 29.0906 30.0829 28.5835 31.5888 27.1376C33.151 25.4548 33.3295 23.4341 33.3511 21.2475C33.3527 21.105 33.3544 20.9625 33.3561 20.8199C33.3605 20.448 33.3645 20.076 33.3684 19.7041C33.3724 19.3233 33.3769 18.9425 33.3813 18.5616C33.3899 17.8168 33.398 17.0719 33.4059 16.3271Z" fill="url(#paint1_linear_964_5529)" />
        <defs>
            <linearGradient id="paint0_linear_964_5529" x1="-7.12095" y1="22.8015" x2="12.0717" y2="41.8135" gradientUnits="userSpaceOnUse">
                <stop stop-color="#D0FF00" />
                <stop offset="0.905489" stop-color="#4DD000" />
            </linearGradient>
            <linearGradient id="paint1_linear_964_5529" x1="9.4847" y1="33.831" x2="24.825" y2="49.6649" gradientUnits="userSpaceOnUse">
                <stop stop-color="#D0FF00" />
                <stop offset="0.905489" stop-color="#4DD000" />
            </linearGradient>
        </defs>
    </svg>
)

const NotificationIcon = () => (
    <svg width="32" height="32" viewBox="0 0 35 42" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M16.7415 0.544987C16.5906 0.612069 16.367 0.764492 16.2447 0.883695C15.8168 1.30051 15.7649 1.48921 15.7226 2.7813L15.6835 3.97961L14.9661 4.12817C13.5821 4.41476 12.0884 5.06612 10.7854 5.95138C9.86757 6.57483 8.29022 8.20249 7.66091 9.17543C6.83035 10.4596 6.23591 11.8932 5.90645 13.4069C5.76617 14.0514 5.74258 14.5548 5.69116 17.9917C5.62737 22.2573 5.58584 22.6952 5.10206 24.1967C4.50794 26.0406 3.61797 27.4816 2.14047 28.992C0.859671 30.3014 0.714844 30.5812 0.714844 31.7459C0.714844 32.4596 0.738982 32.6008 0.929263 32.9984C1.34392 33.865 2.16218 34.5002 3.09619 34.6807C3.70402 34.7981 31.05 34.7925 31.6761 34.6748C32.5758 34.5057 33.3943 33.862 33.8076 32.9984C33.9978 32.6008 34.022 32.4596 34.022 31.7459C34.022 30.5895 33.8662 30.2814 32.6667 29.0668C31.6482 28.0354 31.1891 27.4544 30.6405 26.5019C29.9578 25.3169 29.4908 24.0222 29.2389 22.6166C29.1276 21.9947 29.0915 21.1339 29.0453 17.9917C28.9946 14.5496 28.9714 14.0523 28.8306 13.4069C28.3088 11.0137 27.3147 9.16666 25.6024 7.40917C23.9117 5.67372 21.9763 4.58488 19.7708 4.12817L19.0534 3.97961L19.0142 2.7813C18.9719 1.48921 18.9201 1.30067 18.4922 0.883535C18.0324 0.435355 17.3047 0.294595 16.7415 0.544987ZM11.2556 36.5697C11.2556 36.8363 11.7453 38.0382 12.0719 38.5732C13.4198 40.7811 16.0337 41.9693 18.4783 41.4852C20.198 41.1448 21.6313 40.1654 22.6035 38.6664C22.9494 38.1331 23.4731 36.8918 23.4787 36.5921C23.4811 36.4592 23.1389 36.4513 17.3684 36.4513C12.0402 36.4513 11.2556 36.4666 11.2556 36.5697Z" fill="url(#paint0_linear_344_10660)" />
        <defs>
            <linearGradient id="paint0_linear_344_10660" x1="34.1434" y1="33.8504" x2="-0.512425" y2="6.66902" gradientUnits="userSpaceOnUse">
                <stop stop-color="#FF9500" />
                <stop offset="1" stop-color="#FFEA00" />
            </linearGradient>
        </defs>
    </svg>
)

const AppsIcon = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
)

const MessagingSection = () => {
    const isMobile = useIsMobile();
    const dispatch = useDispatch();
    const isMessagePopupOpen = useSelector((state: RootState) => state.messaging.isMessagePopupOpen);
    const closeTimeout = useRef<NodeJS.Timeout | null>(null);

    const handleOpen = () => {
        if (closeTimeout.current) clearTimeout(closeTimeout.current);
        dispatch(openMessagePopup());
    };
    const handleClose = () => {
        closeTimeout.current = setTimeout(() => {
            dispatch(closeMessagePopup());
        }, 200); // Debounce close for better UX
    };

    if (isMobile) {
        return (
            <>
                <button
                    className='relative p-2 text-success hover:text-success/80 transition-colors'
                    onClick={handleOpen}
                >
                    <ChatIcon />
                    <span className='absolute -top-1 -right-1 bg-success text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium'>
                        1
                    </span>
                </button>
                {isMessagePopupOpen && (
                    <MessagePopup onClose={() => dispatch(closeMessagePopup())} />
                )}
            </>
        );
    }
    // Desktop: open on hover, close on mouse leave
    return (
        <div
            className='relative'
            onMouseEnter={handleOpen}
            onMouseLeave={handleClose}
        >
            <button
                className='relative p-2 text-success hover:text-success/80 transition-colors'
            >
                <ChatIcon />
                <span className='absolute -top-1 -right-1 bg-success text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium'>
                    1
                </span>
            </button>
            {isMessagePopupOpen && (
                <MessagePopup onClose={() => dispatch(closeMessagePopup())} />
            )}
        </div>
    );
};

const MobileTopNavBar = () => {
    const { toggleMobileSidebar } = useSidebar();
    const { setTheme } = useTheme();
    const dispatch = useDispatch();
    return (
        <header className='bg-card border-b px-4 py-2'>
            <div className='flex items-center justify-between'>
                {/* Left Side */}
                <div className='flex items-center gap-2'>
                    <Button variant='ghost' size='icon' onClick={toggleMobileSidebar}>
                        <Menu className='h-6 w-6' />
                    </Button>
                    <img src={MobileLogo} alt='Logo' className='h-8 w-auto' />
                </div>

                {/* Right Side */}
                <div className='flex items-center gap-2'>
                    <Button variant='outline' size='icon'>
                        <Search className='h-5 w-5' />
                    </Button>
                    <MessagingSection />
                    <Button variant='outline' size='icon'>
                        <NotificationIcon />
                    </Button>
                    {/* <DropdownMenu >
                        <DropdownMenuTrigger>
                            <Button variant='ghost' size='icon'>
                                <Avatar  >
                                    <AvatarImage src='https://i.pravatar.cc/150?u=a042581f4e29026704d' alt='User Avatar' />
                                    <AvatarFallback>U</AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                            <DropdownMenuItem variant='default' className='gap-2'>
                                <UserAvatar  />

                            </DropdownMenuItem>
                            <DropdownMenuItem className='gap-2'>
                                <AppsIcon /> Apps
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className='gap-2'>
                                <ModeToggle />
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu> */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant='ghost' size='icon'>
                                <Avatar  >
                                    <AvatarImage src='https://i.pravatar.cc/150?u=a042581f4e29026704d' alt='User Avatar' />
                                    <AvatarFallback>U</AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className='w-56'>
                            <DropdownMenuLabel className='flex items-center gap-2'>
                                <Avatar>
                                    <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' alt='Phillip George' />
                                    <AvatarFallback className='text-xs'>PG</AvatarFallback>
                                </Avatar>
                                <div className='flex flex-1 flex-col'>
                                    <span className='text-popover-foreground'>Phillip George</span>
                                    <span className='text-muted-foreground text-xs'>phillip@example.com</span>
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
                                            <Sun className="h-[1.2rem] w-[1.2rem] scale-100 dark:hidden rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                                            <Moon className="hidden dark:block h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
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
                            <DropdownMenuItem className='gap-2'>
                                <Link to="login" className='flex items-center gap-2 w-full'>
                                    <LogOutIcon />
                                    Log out
                                </Link>
                            </DropdownMenuItem>

                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    )
}
const TopNavBar = () => {
    const isMobile: boolean = useIsMobile();
    const dispatch = useDispatch();

    if (isMobile) {
        return <MobileTopNavBar />;
    }

    return (
        <header className='bg-card border-b  px-6 py-3'>
            <div className='flex items-center justify-between'>
                {/* Logo Section */}
                <div className='flex items-center space-x-3 ml-15'>
                    <img src={REILogo} className='w-auto h-10' />
                </div>

                {/* Search Bar */}
                <div className='flex-1 max-w-2xl mx-8'>
                    <div className='relative'>
                        <input
                            type='text'
                            placeholder='Search for People or Properties...'
                            className='w-full px-4 py-2.5 pl-4 pr-12 border border-border rounded-lg bg-surface text-text-main placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
                        />
                        <button className='absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-text-muted hover:text-text-main transition-colors'>
                            <Search className='w-5 h-5' />
                        </button>
                    </div>
                </div>

                {/* User Actions */}
                <div className='flex items-center space-x-4'>
                    {/* Action Icons */}
                    <div className='flex items-center space-x-3'>
                        {/* Theme Toggle */}
                        <ModeToggle />
                        {/* <ThemeToggle /> */}
                        {/* Chat Icon */}
                        <MessagingSection />
                        {/* Notification Icon */}
                        <button className='relative p-2 text-warning hover:text-warning/80 transition-colors'>
                            <NotificationIcon />
                            <span className='absolute -top-1 -right-1 bg-error text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium'>
                                12
                            </span>
                        </button>

                        {/* Apps Icon */}
                        <button className='p-2 text-primary hover:text-primary/80 transition-colors'>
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

export default TopNavBar
