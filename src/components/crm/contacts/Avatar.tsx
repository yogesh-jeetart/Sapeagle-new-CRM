import { useRecordContext } from "ra-core";

import { PersonAvatar, type AvatarSize } from "@/components/brand/PersonAvatar";
import type { Contact } from "../types";

const sizeFromWidth = (width?: number): AvatarSize =>
  width === 20 ? "xs" : width === 25 ? "sm" : "lg";

/** A contact's portrait, or initials when there is no photo. */
export const Avatar = (props: {
  record?: Pick<Contact, "first_name" | "last_name" | "avatar"> & Partial<Contact>;
  width?: 20 | 25 | 40;
  height?: 20 | 25 | 40;
  size?: AvatarSize;
  title?: string;
  className?: string;
}) => {
  const record = useRecordContext<Contact>(props as { record?: Contact });
  if (!record?.avatar && !record?.first_name && !record?.last_name) {
    return null;
  }
  return (
    <PersonAvatar
      firstName={record.first_name}
      lastName={record.last_name}
      src={record.avatar?.src}
      size={props.size ?? sizeFromWidth(props.width ?? props.height)}
      title={props.title}
      className={props.className}
    />
  );
};
