import { useAvatar } from "@/lib/avatar";
import { useAuth } from "@/store/auth-store";
import { cn } from "@/lib/utils";

export function UserAvatar({
  className,
  initialsOnly = false,
}: {
  className?: string;
  initialsOnly?: boolean;
}) {
  const { displayName, initials } = useAuth();
  const emoji = useAvatar();
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-block text-xs font-bold text-on-block",
        className,
      )}
      aria-label={displayName}
      title={displayName}
    >
      {(!initialsOnly && emoji) || initials}
    </span>
  );
}
