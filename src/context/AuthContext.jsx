"use client";

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { normalizePhotoUrl } from "@/utils/profile";
const AuthContext = createContext(null);
function mapUser(authUser, profile) {
  if (!authUser) return null;
  const displayName =
    profile?.display_name?.trim() ||
    authUser.user_metadata?.full_name?.trim() ||
    authUser.user_metadata?.name?.trim() ||
    null;
  const email = profile?.email?.trim() || authUser.email || "";
  const photoUrl = normalizePhotoUrl(profile?.photo_url?.trim() || "") || null;
  const role = profile?.role || null;
  const name = displayName || email || "User";
  return {
    id: authUser.id,
    name,
    displayName,
    email,
    photoUrl,
    role,
    createdAt: authUser.created_at,
  };
}
async function fetchDbProfile(userId) {
  try {
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("display_name, email, role")
      .eq("id", userId)
      .maybeSingle();

    const { data: photoData } = await supabase
      .from("user_photos")
      .select("photo_url")
      .eq("user_id", userId)
      .maybeSingle();
    if (!profileError && profileData) {
      return {
        ...profileData,
        photo_url: photoData?.photo_url ?? null,
      };
    }

    const { data: userData } = await supabase
      .from("users")
      .select("full_name, email")
      .eq("id", userId)
      .maybeSingle();
    if (userData) {
      return {
        display_name: userData.full_name,
        email: userData.email,
        photo_url: photoData?.photo_url ?? null,
      };
    }
  } catch (err) {
    console.error("Error fetching profile:", err);
  }
  return null;
}
export function AuthProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [currentAuthUser, setCurrentAuthUser] = useState(null);
  const loadUserAndProfile = useCallback(async (authUser) => {
    setCurrentAuthUser(authUser);
    if (!authUser) {
      setUser(null);
      return;
    }
    const dbProf = await fetchDbProfile(authUser.id);
    setUser(mapUser(authUser, dbProf));
  }, []);
  const refetchProfile = useCallback(async () => {
    if (currentAuthUser) {
      const dbProf = await fetchDbProfile(currentAuthUser.id);
      setUser(mapUser(currentAuthUser, dbProf));
    }
  }, [currentAuthUser]);
  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!active) return;
      const authUser = session?.user ?? null;
      await loadUserAndProfile(authUser);
      if (active) setReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      const authUser = session?.user ?? null;
      await loadUserAndProfile(authUser);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadUserAndProfile]);

  useEffect(() => {
    if (!currentAuthUser) return;

    const channel = supabase
      .channel(`public:user_photos:${currentAuthUser.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_photos",
          filter: `user_id=eq.${currentAuthUser.id}`,
        },
        () => {
          loadUserAndProfile(currentAuthUser);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentAuthUser, loadUserAndProfile]);
  const value = useMemo(
    () => ({
      ready,
      user,
      hasAccount: true,
      async signUp({ name, email, password }) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
      },
      async signIn({ email, password }) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
      async signInWithGoogle() {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: "https://bdmoneymate.vercel.app/dashboard",
          },
        });
        if (error) throw error;
      },
      async signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      },
      async resetAccount() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      },
      async updatePassword({ currentPassword, newPassword }) {
        const email = currentAuthUser?.email;
        if (!email) throw new Error("No authenticated user");
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password: currentPassword,
        });
        if (signInError) throw new Error("Current password is incorrect");
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
      },
      async verifyPassword(password) {
        const email = currentAuthUser?.email;
        if (!email) throw new Error("No authenticated user");
        if (!password) throw new Error("Password is required");
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw new Error("Incorrect password");
        return true;
      },
      refetchProfile,
    }),
    [ready, user, refetchProfile, currentAuthUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
