import React from "react";
import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pencil, MapPin, Phone, Mail, Play } from "lucide-react";
import { toPhoneFormat } from "@/lib/utils";
import Instagram from "@/assets/images/instagram.svg?react";
import Linkedin from "@/assets/images/linkedin.svg?react";
import Youtube from "@/assets/images/youtube.svg?react";
import Facebook from "@/assets/images/facebook.svg?react";
// --- Sub-component for individual contact items ---
interface ContactItemProps {
  icon: React.ElementType;
  text: string;
  href?: string;
  isLink?: boolean;
}

type SocialLink = {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  linkedin?: string;
};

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

const SocialLinks = ({
  facebook,
  instagram,
  youtube,
  linkedin,
}: SocialLink) => (
  <div className="bg-muted mt-8 rounded-lg p-4">
    <div className="flex items-center justify-around">
      {facebook ? (
        <Link
          key="facebook"
          to={facebook}
          aria-label="Facebook Profile"
          className="transition-opacity hover:opacity-80"
        >
          <div>
            <Facebook className="size-8 text-white" fill="white" />
          </div>
        </Link>
      ) : (
        /* make it fade gray color the current icons is colored and must force it to be gray */
        <div className="opacity-60">
          <Facebook className="size-8 grayscale filter" fill="gray" />
        </div>
      )}
      {instagram ? (
        <Link
          key="instagram"
          to={instagram}
          aria-label="Instagram Profile"
          className="transition-opacity hover:opacity-80"
        >
          <div>
            <Instagram className="size-8" />
          </div>
        </Link>
      ) : (
        <div className="opacity-60">
          <Instagram className="size-8 grayscale filter" fill="gray" />
        </div>
      )}
      {youtube ? (
        <Link
          key="youtube"
          to={youtube}
          aria-label="YouTube Channel"
          className="transition-opacity hover:opacity-80"
        >
          <div>
            <Youtube className="size-8 text-white" fill="white" />
          </div>
        </Link>
      ) : (
        <div className="opacity-60">
          <Youtube className="size-8 grayscale filter" fill="gray" />
        </div>
      )}
      {linkedin ? (
        <Link
          key="linkedin"
          to={linkedin}
          aria-label="LinkedIn Profile"
          className="transition-opacity hover:opacity-80"
        >
          <div>
            <Linkedin className="size-8 text-white" fill="white" />
          </div>
        </Link>
      ) : (
        <div className="opacity-60">
          <Linkedin className="size-8 grayscale filter" />
        </div>
      )}
    </div>
  </div>
);

type AboutProps = {
  location?: string;
  phone?: string;
  email?: string;
  about?: string;
  socialLinks?: SocialLink;
  isOwner?: boolean;
};
// --- Main Profile Card Component ---
export function ProfileAboutCard({
  about,
  email,
  isOwner,
  location,
  socialLinks,
  phone,
}: AboutProps) {
  const contactInfo = [
    { icon: Phone, text: phone ? toPhoneFormat(phone) : "N/A" },
    { icon: Mail, text: email || "N/A" },
    /*  { icon: Briefcase, text: "Founder at Innovative Properties" },
    {
      icon: Globe,
      text: "www.jonathandoe.com",
      href: "/portfolio",
      isLink: true,
    }, */
  ];

  return (
    <Card className="bg-card text-card-foreground w-full rounded-lg border-none py-4 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between p-4 pb-0">
        <CardTitle className="text-xl font-bold">About Me</CardTitle>
        {isOwner && (
          <Link to="/settings" aria-label="Edit Profile">
            <Pencil className="text-muted-foreground hover:text-foreground h-5 w-5 transition-colors" />
          </Link>
        )}
      </CardHeader>
      <CardContent className="px-4">
        <p className="text-card-foreground/90 leading-relaxed">
          {about || "No description provided."}
        </p>

        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-4">
            <MapPin
              className="h-5 w-5 flex-shrink-0 text-red-500"
              aria-hidden="true"
            />
            <span className="text-card-foreground break-all">
              {location || "N/A"}
            </span>
          </div>
          {contactInfo.map((item, index) => (
            <ContactItem key={index} {...item} />
          ))}
        </div>
        <SocialLinks {...socialLinks} />
      </CardContent>
    </Card>
  );
}
