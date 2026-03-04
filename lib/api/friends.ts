import { supabase } from '@/lib/supabase';
import type { Friendship, Profile } from '@/lib/types';

export async function sendFriendRequest(addresseeId: string): Promise<void> {
  const { error } = await supabase
    .from('friendships')
    .insert({ addressee_id: addresseeId });

  if (error) throw new Error(error.message);
}

export async function respondToRequest(
  friendshipId: string,
  status: 'accepted' | 'declined',
): Promise<void> {
  const { error } = await supabase
    .from('friendships')
    .update({ status })
    .eq('id', friendshipId);

  if (error) throw new Error(error.message);
}

export async function removeFriend(friendshipId: string): Promise<void> {
  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId);

  if (error) throw new Error(error.message);
}

export async function getFriends(userId: string): Promise<Profile[]> {
  // Get all accepted friendships where user is either requester or addressee
  const { data: asRequester } = await supabase
    .from('friendships')
    .select('addressee:profiles!friendships_addressee_id_fkey(*)')
    .eq('requester_id', userId)
    .eq('status', 'accepted');

  const { data: asAddressee } = await supabase
    .from('friendships')
    .select('requester:profiles!friendships_requester_id_fkey(*)')
    .eq('addressee_id', userId)
    .eq('status', 'accepted');

  const friends: Profile[] = [];
  asRequester?.forEach((r: any) => r.addressee && friends.push(r.addressee));
  asAddressee?.forEach((r: any) => r.requester && friends.push(r.requester));

  return friends;
}

export async function getFriendIds(userId: string): Promise<string[]> {
  const friends = await getFriends(userId);
  return friends.map((f) => f.id);
}

export async function getPendingRequests(userId: string): Promise<Friendship[]> {
  const { data } = await supabase
    .from('friendships')
    .select('*, requester:profiles!friendships_requester_id_fkey(*)')
    .eq('addressee_id', userId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  return data ?? [];
}

export async function searchUsers(query: string, currentUserId: string): Promise<Profile[]> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .neq('id', currentUserId)
    .ilike('username', `%${query}%`)
    .limit(20);

  return data ?? [];
}
