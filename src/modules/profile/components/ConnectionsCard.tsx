import React from "react";
import { Link } from "react-router";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// --- Types and Mock Data ---

interface Person {
  id: string;
  name: string;
  imageUrl: string;
}

// In a real app, this data would come from an API
const connections: Person[] = [
  {
    id: "1",
    name: "Sarah Kim",
    imageUrl:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=300&auto=format&fit=crop",
  },
  {
    id: "2",
    name: "Arlene McCoy",
    imageUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=300&auto=format&fit=crop",
  },
  {
    id: "3",
    name: "Courtney Henry",
    imageUrl:
      "https://images.unsplash.com/photo-1583195764036-6dc248ac07d9?q=80&w=300&auto=format&fit=crop",
  },
  {
    id: "4",
    name: "Sarah Kim",
    imageUrl:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=300&auto=format&fit=crop",
  }, // Duplicate for layout
  {
    id: "5",
    name: "Arlene McCoy",
    imageUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=300&auto=format&fit=crop",
  },
  {
    id: "6",
    name: "Courtney Henry",
    imageUrl:
      "https://images.unsplash.com/photo-1583195764036-6dc248ac07d9?q=80&w=300&auto=format&fit=crop",
  },
  {
    id: "7",
    name: "Jenny Wilson",
    imageUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=300&auto=format&fit=crop",
  },
  {
    id: "8",
    name: "Cody Fisher",
    imageUrl:
      "https://images.unsplash.com/photo-1615109398623-88346a601842?q=80&w=300&auto=format&fit=crop",
  },
  // ... more connections
  {
    id: "9",
    name: "Kristin Watson",
    imageUrl: "https://i.pravatar.cc/150?img=9",
  },
  {
    id: "10",
    name: "Robert Fox",
    imageUrl: "https://i.pravatar.cc/150?img=10",
  },
  // ... up to 19 total for the +11 count
];

const team: Person[] = [
  {
    id: "t1",
    name: "Esther Howard",
    imageUrl: "https://i.pravatar.cc/150?img=11",
  },
  {
    id: "t2",
    name: "Jane Cooper",
    imageUrl: "https://i.pravatar.cc/150?img=12",
  },
];

const jvPartners: Person[] = [
  {
    id: "j1",
    name: "Wade Warren",
    imageUrl: "https://i.pravatar.cc/150?img=13",
  },
  {
    id: "j2",
    name: "Guy Hawkins",
    imageUrl: "https://i.pravatar.cc/150?img=14",
  },
  {
    id: "j3",
    name: "Annette Black",
    imageUrl: "https://i.pravatar.cc/150?img=15",
  },
];

// --- Sub-component for a single profile ---

interface ProfileItemProps {
  person: Person;
}

const ProfileItem: React.FC<ProfileItemProps> = ({ person }) => (
  <Link
    to={`/profile/${person.id}`}
    className="group flex flex-col items-center gap-2 text-center"
  >
    <Avatar className="group-hover:border-primary h-16 w-16 border-2 border-transparent transition-colors">
      <AvatarImage src={person.imageUrl} alt={person.name} />
      <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
    </Avatar>
    <p className="text-muted-foreground group-hover:text-foreground w-full truncate text-sm transition-colors">
      {person.name}
    </p>
  </Link>
);

// --- Sub-component for the "See all" item ---

interface SeeAllItemProps {
  count: number;
  href: string;
}

const SeeAllItem: React.FC<SeeAllItemProps> = ({ count, href }) => (
  <Link
    to={href}
    className="group flex flex-col items-center gap-2 text-center"
  >
    <div className="bg-muted group-hover:bg-primary/20 flex h-16 w-16 items-center justify-center rounded-full transition-colors">
      <span className="text-primary text-sm font-bold">+{count}</span>
    </div>
    <p className="text-primary text-sm font-bold group-hover:underline">
      See all
    </p>
  </Link>
);

// --- Sub-component for the grid layout ---

interface ConnectionGridProps {
  people: Person[];
  limit?: number; // Max items to show before "See all"
  seeAllLink: string;
}

const ConnectionGrid: React.FC<ConnectionGridProps> = ({
  people,
  limit = 8,
  seeAllLink,
}) => {
  const visiblePeople = people.slice(0, limit);
  const hiddenCount = people.length - visiblePeople.length;

  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-6 pt-6">
      {visiblePeople.map((person) => (
        <ProfileItem key={person.id} person={person} />
      ))}
      {hiddenCount > 0 && <SeeAllItem count={hiddenCount} href={seeAllLink} />}
    </div>
  );
};

// --- Main Connections Card Component ---

export function ConnectionsCard() {
  return (
    <Card className="bg-card text-card-foreground w-full max-w-lg rounded-2xl shadow-sm">
      <CardHeader className="p-4 pb-0 sm:p-6">
        <Tabs defaultValue="connections" className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-3 justify-start rounded-none border-b bg-transparent p-0">
            {/* The custom styling here matches the image's look and feel */}
            <TabsTrigger
              value="connections"
              className="text-muted-foreground data-[state=active]:text-foreground after:bg-primary relative justify-start rounded-none bg-transparent px-1 pb-3 text-base font-semibold shadow-none after:absolute after:right-0 after:bottom-[-1px] after:left-0 after:hidden after:h-[2px] after:content-[''] data-[state=active]:after:block"
            >
              Connections
            </TabsTrigger>
            <TabsTrigger
              value="team"
              className="text-muted-foreground data-[state=active]:text-foreground after:bg-primary relative justify-start rounded-none bg-transparent px-1 pb-3 text-base font-semibold shadow-none after:absolute after:right-0 after:bottom-[-1px] after:left-0 after:hidden after:h-[2px] after:content-[''] data-[state=active]:after:block"
            >
              Team
            </TabsTrigger>
            <TabsTrigger
              value="jv-partners"
              className="text-muted-foreground data-[state=active]:text-foreground after:bg-primary relative justify-start rounded-none bg-transparent px-1 pb-3 text-base font-semibold shadow-none after:absolute after:right-0 after:bottom-[-1px] after:left-0 after:hidden after:h-[2px] after:content-[''] data-[state=active]:after:block"
            >
              JV Partners
            </TabsTrigger>
          </TabsList>
          <CardContent className="p-0">
            <TabsContent value="connections">
              <ConnectionGrid
                people={connections}
                limit={8}
                seeAllLink="/connections"
              />
            </TabsContent>
            <TabsContent value="team">
              <ConnectionGrid people={team} seeAllLink="/team" />
            </TabsContent>
            <TabsContent value="jv-partners">
              <ConnectionGrid people={jvPartners} seeAllLink="/partners" />
            </TabsContent>
          </CardContent>
        </Tabs>
      </CardHeader>
    </Card>
  );
}
