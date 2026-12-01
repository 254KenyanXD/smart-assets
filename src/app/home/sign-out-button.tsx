"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const [failed, setFailed] = useState(false);
  return (
    <Button
      variant="quiet"
      onClick={() => {
        void endSession(setFailed);
      }}
    >
      {failed ? "Sign out failed. Retry." : "Sign out"}
    </Button>
  );
}

async function endSession(setFailed: (value: boolean) => void): Promise<void> {
  try {
    const response = await fetch("/api/auth/sign-out", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    if (!response.ok && response.status !== 401) {
      setFailed(true);
      return;
    }
    window.location.assign("/sign-in");
  } catch {
    setFailed(true);
  }
}
