export async function getProfileById(supabase, userId) {
  if (!userId) return { data: null, error: null };
  return supabase
    .from("profiles")
    .select("id, name, wave, bio, phone_number, avatar_url, email")
    .eq("id", userId)
    .single();
}

export async function listProfilesByIds(supabase, ids) {
  if (!ids?.length) return { data: [], error: null };
  return supabase
    .from("profiles")
    .select("id, name, wave, avatar_url, email")
    .in("id", ids);
}
