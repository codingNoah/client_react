"use client";

import { Card } from "@/components/ui/card";
import { ProfileAboutCard } from "./components/AboutUserCard";
import { ConnectionsCard } from "./components/ConnectionsCard";
import UserInfoCard from "./components/UserInfoCard";

// Import the custom animated tabs component
import {
  Tabs,
  TabsContent,
  TabsContents,
  TabsList,
  TabsTrigger,
} from "@/components/ui/motion-tabs";

import { LucideTableProperties, MessageCircle, User } from "lucide-react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ExpertiseSection } from "./components/ExpertiseSection";
import {
  useGetExpertiseByIdQuery,
  useGetExpertiseQuery,
  useGetUserCoreByIdQuery,
} from "@/redux/api/user/userApi";
import type { TExpertiseSchema } from "@/lib/schema/experticeSchema";
import { useParams } from "react-router";

// --- Reusable Content Sections (No Changes) ---

const ProfileSection = () => {
  const { id } = useParams<{ id: string }>();
  const { data: userCoreData, isFetching: isFetchingUserData } =
    useGetUserCoreByIdQuery({ userId: id || "" });

  if (isFetchingUserData) {
    return (
      <div className="flex h-full items-center justify-center">
        <p>Loading user data...</p>
      </div>
    );
  }
  if (!userCoreData?.data || userCoreData.error) {
    return (
      <div className="flex h-full items-center justify-center">
        <p>Error loading user data</p>
      </div>
    );
  }

  const data = userCoreData.data;
  const currentUser = data.user;
  const connection = data.connection;

  return (
    <div className="flex flex-col gap-4">
      <UserInfoCard
        avatarUrl="https://i.pravatar.cc/150?img=11"
        bannerUrl="https://images.unsplash.com/photo-1554147090-e1221a04a025?q=80&w=2070&auto=format&fit=crop"
        location={currentUser?.location}
        name={currentUser?.name}
        connectionStatus={connection?.status}
        isOwner={false}
        stats={[
          { label: "Connections", value: "238" },
          { label: "Saved Properties", value: "12" },
          { label: "Views", value: "5" },
        ]}
      />
      <ProfileAboutCard
        about={currentUser?.caption}
        email={currentUser?.email}
        isOwner={false}
        location={currentUser?.location}
        phone={currentUser?.phone}
        socialLinks={{
          facebook: currentUser?.social_media?.facebook,
          instagram: currentUser?.social_media?.instagram,
          youtube: currentUser?.social_media?.youtube,
          linkedin: currentUser?.social_media?.linkedin,
        }}
      />
      <ConnectionsCard connections={[]} isOwner={false} />
    </div>
  );
};

const PostSection = () => (
  <Card className="flex min-h-[250vh] items-center justify-center p-4">
    Post Section
  </Card>
);

const DealSection = () => (
  <div className="flex flex-col gap-4">
    <Card className="flex min-h-96 items-center justify-center">
      Active Lists
    </Card>
    <Card className="flex h-96 items-center justify-center">
      Buybox Section
    </Card>
    <Card className="flex h-80 items-center justify-center">
      Another Section
    </Card>
  </div>
);
const TopSection = ({
  expertise,
  isFetchingExpertise,
}: {
  expertise?: TExpertiseSchema;
  isFetchingExpertise: boolean;
}) => (
  <div className="flex flex-col gap-4 lg:flex-row">
    <ExpertiseSection
      expertise={expertise}
      isOwner={false}
      isLoading={isFetchingExpertise}
    />
    <Card className="flex min-h-80 flex-5/12 items-center justify-center">
      Activities
    </Card>
    <Card className="flex min-h-80 flex-5/12 items-center justify-center">
      Recent Activity
    </Card>
  </div>
);

const DesktopLayout = ({
  expertise,
  isFetchingExpertise,
}: {
  expertise?: TExpertiseSchema;
  isFetchingExpertise: boolean;
}) => (
  <div className="flex w-full gap-4">
    {/* Left Sidebar */}
    <div className="left-side scrollbar-hide sticky top-0 h-[calc(100dvh-5.2rem)] w-full max-w-sm self-start overflow-y-auto lg:h-[calc(100dvh-7rem)]">
      <ProfileSection />
    </div>
    {/* Main Content */}
    <div className="main-content flex w-full flex-col gap-4">
      <div className="top-section">
        <TopSection
          expertise={expertise}
          isFetchingExpertise={isFetchingExpertise}
        />
      </div>
      <div className="bottom-section flex items-start gap-4">
        <div className="post-section w-7/12">
          <PostSection />
        </div>
        <div className="right-sidebar-wrapper scrollbar-hide sticky top-0 h-[calc(100dvh-5.2rem)] w-5/12 self-start overflow-y-auto lg:h-[calc(100dvh-7rem)]">
          <DealSection />
        </div>
      </div>
    </div>
  </div>
);

// --- UPDATED Mobile-Only Layout Component ---
// This now uses the declarative `motion-tabs` structure.

const MobileLayout = ({
  expertise,
  isFetchingExpertise,
}: {
  expertise?: TExpertiseSchema;
  isFetchingExpertise: boolean;
}) => {
  // Define the tabs in a clean, declarative array, just like the example.

  const MobileView = ({
    children,
    className,
  }: {
    children: ReactNode;
    className?: string;
  }) => {
    return (
      <div
        className={cn(
          "scrollbar-hide h-[calc(100dvh-5.2rem)] overflow-y-auto pb-12 lg:h-[calc(100dvh-7rem)]",
          className,
        )}
      >
        {children}
      </div>
    );
  };
  const mobileTabs = [
    {
      name: "Profile",
      value: "profile",
      icon: User,
      content: (
        <MobileView className="flex flex-col gap-4">
          <ProfileSection />
          <TopSection
            expertise={expertise}
            isFetchingExpertise={isFetchingExpertise}
          />
        </MobileView>
      ),
    },
    {
      name: "Post",
      value: "post",
      icon: MessageCircle,
      content: (
        <MobileView className="flex flex-col gap-4">
          <UserInfoCard
            avatarUrl="https://i.pravatar.cc/150?img=11"
            bannerUrl="https://images.unsplash.com/photo-1554147090-e1221a04a025?q=80&w=2070&auto=format&fit=crop"
            location="Denver, CO"
            name="John Bale"
            stats={[
              { label: "Connections", value: "238" },
              { label: "Saved Properties", value: "12" },
              { label: "Views", value: "5" },
            ]}
          />
          <PostSection />
        </MobileView>
      ),
    },
    {
      name: "Deal",
      value: "deal",
      icon: LucideTableProperties,
      content: (
        <MobileView className="flex flex-col gap-4">
          <UserInfoCard
            avatarUrl="https://i.pravatar.cc/150?img=11"
            bannerUrl="https://images.unsplash.com/photo-1554147090-e1221a04a025?q=80&w=2070&auto=format&fit=crop"
            location="Denver, CO"
            name="John Bale"
            stats={[
              { label: "Connections", value: "238" },
              { label: "Saved Properties", value: "12" },
              { label: "Views", value: "5" },
            ]}
          />
          <DealSection />
        </MobileView>
      ),
    },
  ];

  return (
    <Tabs defaultValue="profile" className="relative h-full w-full">
      <TabsContents className="h-full w-full px-2 pb-2">
        {mobileTabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            {tab.content}
          </TabsContent>
        ))}
      </TabsContents>

      {/* 
        This is the fixed bottom navigation bar.
        The structure is taken directly from the previous correct implementation.
      */}
      <TabsList className="bg-background/95 fixed right-0 bottom-0 left-0 z-10 grid h-16 w-full grid-cols-3 rounded-none border-t backdrop-blur-sm">
        {mobileTabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="text-muted-foreground data-[state=active]:text-primary flex h-full flex-col items-center justify-center gap-1 rounded-none"
          >
            <tab.icon size={20} />
            <span className="text-xs">{tab.name}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

// --- Main Profile Component (No Changes) ---
export function UserProfile() {
  const { id } = useParams<{ id: string }>();

  const { data: expertiseData, isFetching: isFetchingExpertise } =
    useGetExpertiseByIdQuery({
      userId: id || "",
    });
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  return isDesktop ? (
    <DesktopLayout
      expertise={expertiseData?.data?.expertise}
      isFetchingExpertise={isFetchingExpertise}
    />
  ) : (
    <MobileLayout
      expertise={expertiseData?.data?.expertise}
      isFetchingExpertise={isFetchingExpertise}
    />
  );
}
