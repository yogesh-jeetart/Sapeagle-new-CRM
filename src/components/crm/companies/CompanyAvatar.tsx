import { useRecordContext } from "ra-core";

import { CompanyLogo, type LogoSize } from "@/components/brand/CompanyLogo";
import type { Company } from "../types";

/** A company's logo (image or letter mark). */
export const CompanyAvatar = (props: {
  record?: Company;
  width?: 20 | 40;
  height?: 20 | 40;
  size?: LogoSize;
  className?: string;
}) => {
  const record = useRecordContext<Company>(props);
  if (!record) return null;
  const size = props.size ?? ((props.width ?? 40) !== 40 ? "xs" : "lg");
  return (
    <CompanyLogo
      name={record.name}
      src={record.logo?.src}
      size={size}
      className={props.className}
    />
  );
};
