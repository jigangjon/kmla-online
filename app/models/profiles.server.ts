export async function getProfileById(supabase, userId) {
  if (!userId) return { data: null, error: null };
  return supabase
    .from("profiles")
    .select(
      "id, name, wave, bio, phone_number, has_avatar, has_profile_background, email",
    )
    .eq("id", userId)
    .single();
}

export async function listProfilesByIds(supabase, ids) {
  if (!ids?.length) return { data: [], error: null };
  return supabase
    .from("profiles")
    .select("id, name, wave, has_avatar, email")
    .in("id", ids);
}
