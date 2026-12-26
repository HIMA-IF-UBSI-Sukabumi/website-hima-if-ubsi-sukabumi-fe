import Link from "next/link";
import SocialMediaIcons from "@/components/social-media-icons";
import type { SocialMediaLinks } from "@/core/types/social-media";

type CardMemberProps = {
  imageUrl: string;
  name: string;
  profileHref?: string | null;
  socialMedia?: SocialMediaLinks | null;
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const MemberAvatar = ({ imageUrl, name }: { imageUrl: string; name: string }) => {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={`Foto ${name}`}
        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary/15 via-secondary/10 to-gray-100"
    >
      <span className="font-archivo text-6xl text-primary/45 select-none">
        {getInitials(name)}
      </span>
    </div>
  );
};

const CardMember = ({ imageUrl, name, profileHref, socialMedia }: CardMemberProps) => {
  return (
    <div className="flex flex-col items-center gap-3 group">
      {profileHref ? (
        <Link href={profileHref} className="flex flex-col items-center gap-3">
          <div className="relative w-85 h-85 rounded-2xl overflow-hidden border border-primary bg-gray-100">
            <MemberAvatar imageUrl={imageUrl} name={name} />
          </div>

          <p className="text-gray-600 group-hover:text-primary transition-colors text-2xl font-light text-center">
            {name}
          </p>
        </Link>
      ) : (
        <>
          <div className="relative w-85 h-85 rounded-2xl overflow-hidden border border-primary bg-gray-100">
            <MemberAvatar imageUrl={imageUrl} name={name} />
          </div>

          <p className="text-gray-600 text-2xl font-light text-center">{name}</p>
        </>
      )}
      <SocialMediaIcons links={socialMedia} className="justify-center" />
    </div>
  );
};

export default CardMember;
