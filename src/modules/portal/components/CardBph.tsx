import React from "react";
import Link from "next/link";
import SocialMediaIcons from "@/components/social-media-icons";
import type { SocialMediaLinks } from "@/core/types/social-media";

type CardBphProps = {
  imageUrl: string;
  title: string;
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

const CardBph = ({ imageUrl, title, name, profileHref, socialMedia }: CardBphProps) => {
  return (
    <div className="relative w-85 h-100 rounded-3xl overflow-hidden shadow-md group border border-primary bg-gray-100">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`Foto ${name}`}
          className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-primary/15 via-secondary/10 to-gray-100 pb-20"
        >
          <span className="font-archivo text-6xl text-primary/45 select-none">
            {getInitials(name)}
          </span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#0F172A]/90 via-[#0F172A]/50 to-transparent pointer-events-none"></div>

      <div className="absolute bottom-0 w-full p-5 flex flex-col items-center justify-end z-10">
        <h3
          className="text-white font-semibold text-2xl tracking-wide uppercase text-center mb-1"
          style={{
            textShadow:
              "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
          }}
        >
          {title}
        </h3>
        {profileHref ? (
          <Link
            href={profileHref}
            className="text-gray-200 hover:text-white font-light text-md md:text-lg text-center drop-shadow-sm after:absolute after:inset-0 after:z-0"
            style={{
              textShadow:
                "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
            }}
          >
            {name}
          </Link>
        ) : (
          <p
            className="text-gray-200 font-light text-md md:text-lg text-center drop-shadow-sm"
            style={{
              textShadow:
                "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
            }}
          >
            {name}
          </p>
        )}
        <div className="relative z-20">
          <SocialMediaIcons
            links={socialMedia}
            variant="dark-overlay"
            className="mt-2.5 justify-center"
          />
        </div>
      </div>
    </div>
  );
};

export default CardBph;
