"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";

export default function Home() {
  const { ready, role } = useStore();
  const router = useRouter();
  useEffect(() => {
    if (ready) router.replace(role ? "/katalog" : "/login");
  }, [ready, role, router]);
  return <div className="min-h-dvh bg-canvas" />;
}
