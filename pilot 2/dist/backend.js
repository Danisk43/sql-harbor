import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { createClient } from './vendor/supabase.js';

let client = null;

export function isCloudEnabled() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function getClient() {
  if (!isCloudEnabled()) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
  }
  return client;
}

export async function getCurrentUser() {
  const sb = getClient();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data?.user || null;
}

export function onAuthChange(callback) {
  const sb = getClient();
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((_event, session) => {
    callback(session?.user || null);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInWithOAuth(provider) {
  const sb = getClient();
  if (!sb) throw new Error('Cloud accounts are not configured yet.');
  const { error } = await sb.auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.href.split('#')[0] }
  });
  if (error) throw error;
}

export async function signInWithEmail(email, password) {
  const sb = getClient();
  if (!sb) throw new Error('Cloud accounts are not configured yet.');
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signUpWithEmail(email, password, name) {
  const sb = getClient();
  if (!sb) throw new Error('Cloud accounts are not configured yet.');
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name || email.split('@')[0] },
      emailRedirectTo: window.location.href.split('#')[0]
    }
  });
  if (error) throw error;
  return data;
}

export async function resetPassword(email) {
  const sb = getClient();
  if (!sb) throw new Error('Cloud accounts are not configured yet.');
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.href.split('#')[0]
  });
  if (error) throw error;
}

export async function signOut() {
  const sb = getClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function fetchCommunityGames(userId = null) {
  const sb = getClient();
  if (!sb) return { games: [], votedIds: new Set() };

  const { data: rows, error } = await sb
    .from('community_games_with_votes')
    .select('*')
    .order('vote_count', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;

  const votedIds = new Set();
  if (userId) {
    const { data: votes } = await sb
      .from('game_votes')
      .select('game_id')
      .eq('user_id', userId);
    for (const v of votes || []) votedIds.add(v.game_id);
  }

  const games = (rows || []).map(row => ({
    ...row.pack_json,
    id: row.id,
    title: row.title,
    tagline: row.tagline,
    badge: row.badge,
    heroImage: row.hero_image,
    ownerId: row.owner_id,
    authorName: row.author_name,
    voteCount: row.vote_count || 0,
    isCustom: true,
    isCloud: true
  }));

  return { games, votedIds };
}

export async function fetchCommunityGameById(gameId) {
  const sb = getClient();
  if (!sb) return null;
  const { data, error } = await sb
    .from('community_games_with_votes')
    .select('*')
    .eq('id', gameId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    ...data.pack_json,
    id: data.id,
    title: data.title,
    tagline: data.tagline,
    badge: data.badge,
    heroImage: data.hero_image,
    ownerId: data.owner_id,
    authorName: data.author_name,
    voteCount: data.vote_count || 0,
    isCustom: true,
    isCloud: true
  };
}

export async function publishCommunityGame(pack, user) {
  const sb = getClient();
  if (!sb || !user) throw new Error('Sign in to publish games.');
  const authorName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Creator';
  const payload = {
    id: pack.id,
    owner_id: user.id,
    author_name: authorName,
    title: pack.title,
    tagline: pack.tagline || '',
    badge: pack.badge || 'Custom Game',
    hero_image: pack.heroImage || './games/default-banner.svg',
    pack_json: pack
  };
  const { error } = await sb.from('user_games').upsert(payload, { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteCommunityGame(gameId) {
  const sb = getClient();
  if (!sb) return;
  const { error } = await sb.from('user_games').delete().eq('id', gameId);
  if (error) throw error;
}

export async function toggleCommunityVote(gameId, userId, currentlyVoted) {
  const sb = getClient();
  if (!sb || !userId) throw new Error('Sign in to upvote games.');
  if (currentlyVoted) {
    const { error } = await sb
      .from('game_votes')
      .delete()
      .eq('game_id', gameId)
      .eq('user_id', userId);
    if (error) throw error;
    return false;
  }
  const { error } = await sb
    .from('game_votes')
    .insert({ game_id: gameId, user_id: userId });
  if (error) throw error;
  return true;
}
