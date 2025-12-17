import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Post } from '../types/posts';

const POSTS_CACHE_KEY = '@cached_posts';

export async function cachePosts(posts: Post[]): Promise<void> {
  try {
    await AsyncStorage.setItem(POSTS_CACHE_KEY, JSON.stringify(posts));
  } catch (error) {
    console.warn('Failed to cache posts', error);
  }
}

export async function getCachedPosts(): Promise<Post[] | null> {
  try {
    const cached = await AsyncStorage.getItem(POSTS_CACHE_KEY);
    return cached ? (JSON.parse(cached) as Post[]) : null;
  } catch (error) {
    console.warn('Failed to read cached posts', error);
    return null;
  }
}

export async function clearCachedPosts(): Promise<void> {
  try {
    await AsyncStorage.removeItem(POSTS_CACHE_KEY);
  } catch (error) {
    console.warn('Failed to clear cached posts', error);
  }
}
