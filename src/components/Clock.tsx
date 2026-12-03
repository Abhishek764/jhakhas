"use client";

import { useEffect, useState } from "react";
import { chipClass } from "@/components/chrome";
import { cn } from "@/lib/utils";

/** 24-hour wall clock — the bus runs on Indian time regardless of viewer. */
export default function Clock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          timeZone: "Asia/Kolkata",
        }).format(new Date()),
      );
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className={cn(chipClass, "hidden tabular-nums text-white/90 sm:inline-flex")}>
      {time ? (
        <>
          <span>{time}</span>
          <span className="text-white/40">IST</span>
        </>
      ) : (
        <span className="text-white/40">--:--</span>
      )}
    </div>
  );
}
