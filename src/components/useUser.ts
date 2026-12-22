"use client";
import { useEffect, useState } from "react";
import { currentUser, type User } from "@/lib/data";

export function useUser() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setUser(currentUser());
    read();
    window.addEventListener("tidewell-auth", read);
    return () => window.removeEventListener("tidewell-auth", read);
  }, []);
  return user;
}
