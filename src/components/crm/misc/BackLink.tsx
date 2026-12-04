import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";

/** "← Contacts" link above detail pages. */
export const BackLink = ({ to, label }: { to: string; label: string }) => (
  <Link
    to={to}
    className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  >
    <ArrowLeft className="size-4" />
    {label}
  </Link>
);
