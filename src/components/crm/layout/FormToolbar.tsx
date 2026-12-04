import { CancelButton } from "@/components/admin/cancel-button";
import { SaveButton } from "@/components/admin/form";

/** Cancel + Save, pinned to the bottom of long forms (above the phone tab bar). */
export const FormToolbar = () => (
  <div
    role="toolbar"
    className="sticky bottom-16 z-10 -mx-1 mt-6 flex flex-row justify-end gap-2 border-t bg-card px-1 py-4 md:bottom-0"
  >
    <CancelButton />
    <SaveButton />
  </div>
);
