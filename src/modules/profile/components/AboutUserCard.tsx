import React from "react";
import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Pencil,
  MapPin,
  Phone,
  Mail,
  Briefcase,
  Globe,
  Facebook,
  Instagram,
  Linkedin,
  Play,
} from "lucide-react";

// --- Sub-component for individual contact items ---
interface ContactItemProps {
  icon: React.ElementType;
  text: string;
  href?: string;
  isLink?: boolean;
}

const ContactItem: React.FC<ContactItemProps> = ({
  icon: Icon,
  text,
  href = "#",
  isLink = false,
}) => (
  <div className="flex items-center gap-4">
    <Icon
      className="text-muted-foreground h-5 w-5 flex-shrink-0"
      aria-hidden="true"
    />
    {isLink ? (
      <Link
        to={href}
        className="text-primary font-medium break-all hover:underline"
      >
        {text}
      </Link>
    ) : (
      <span className="text-card-foreground break-all">{text}</span>
    )}
  </div>
);

// --- Sub-component for the social media links section ---
const socialLinks = [
  {
    label: "Facebook Profile",
    href: "/social/facebook",
    icon: Facebook,
    containerClass: "bg-[#1877F2]",
    iconProps: { fill: "white" },
  },
  {
    label: "Instagram Profile",
    href: "/social/instagram",
    icon: Instagram,
    containerClass:
      "bg-gradient-to-br from-yellow-400 via-red-500 to-pink-500 p-1.5",
    iconProps: { className: "h-full w-full" },
  },
  {
    label: "YouTube Channel",
    href: "/social/youtube",
    icon: Play,
    containerClass: "bg-[#FF0000]",
    iconProps: { fill: "white" },
  },
  {
    label: "LinkedIn Profile",
    href: "/social/linkedin",
    icon: Linkedin,
    containerClass: "bg-[#0A66C2]",
    iconProps: { fill: "white" },
  },
];

const SocialLinks: React.FC = () => (
  <div className="bg-muted mt-8 rounded-xl p-4">
    <div className="flex items-center justify-around">
      {socialLinks.map(
        ({ label, href, icon: Icon, containerClass, iconProps }) => (
          <Link
            key={label}
            to={href}
            aria-label={label}
            className="transition-opacity hover:opacity-80"
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${containerClass}`}
            >
              <Icon className="h-5 w-5 text-white" {...iconProps} />
            </div>
          </Link>
        ),
      )}
    </div>
  </div>
);

// --- Main Profile Card Component ---
export function ProfileAboutCard() {
  const contactInfo = [
    { icon: MapPin, text: "Maricopa, AZ" },
    { icon: Phone, text: "(555) 123-4567" },
    { icon: Mail, text: "SamanthaDiamond@example.com" },
    { icon: Briefcase, text: "Founder at Innovative Properties" },
    {
      icon: Globe,
      text: "www.jonathandoe.com",
      href: "/portfolio",
      isLink: true,
    },
  ];

  return (
    <Card className="bg-card text-card-foreground w-full max-w-md rounded-2xl shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between p-4 pb-4 sm:p-6">
        <CardTitle className="text-xl font-bold">About Me</CardTitle>
        <Link to="/profile/edit" aria-label="Edit Profile">
          <Pencil className="text-muted-foreground hover:text-foreground h-5 w-5 transition-colors" />
        </Link>
      </CardHeader>
      <CardContent className="p-4 pt-0 sm:p-6">
        <p className="text-card-foreground/90 leading-relaxed">
          Professional real estate investor with 10+ years of experience in
          residential and commercial properties. Focused on value add
          opportunities and sustainable development in urban market.
        </p>

        <div className="mt-6 space-y-4">
          {contactInfo.map((item, index) => (
            <ContactItem key={index} {...item} />
          ))}
        </div>
        <SocialLinks />
      </CardContent>
    </Card>
  );
}
