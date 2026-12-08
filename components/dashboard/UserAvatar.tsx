import Image from "next/image";

type UserAvatarProps = {
  name: string | null;
  email?: string | null;
  image: string | null;
  className?: string;
};

function getInitials(name: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || "?";

  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function UserAvatar({
  name,
  email,
  image,
  className = "h-10 w-10",
}: UserAvatarProps) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name ? `${name}'s profile photo` : "Profile photo"}
        width={96}
        height={96}
        sizes="96px"
        referrerPolicy="no-referrer"
        className={`${className} rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10`}
      />
    );
  }

  return (
    <span
      className={`${className} inline-flex items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-700/10 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-white/10`}
      aria-hidden="true"
    >
      {getInitials(name, email)}
    </span>
  );
}
