"use client";

import { type ReactElement, useState } from "react";
import { Toggle } from "@/components/ui/form";

/** Interactive toggle for the component gallery. */
export function ToggleDemo(): ReactElement {
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-center gap-3 text-body-s">
      <Toggle checked={on} onChange={setOn} label="Card payments" />
      Card payments {on ? "on" : "off"}
    </div>
  );
}
