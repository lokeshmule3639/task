import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useRouter } from 'expo-router';

import { useAuth } from '../providers/AuthProvider';
import { fetchPosts } from '../services/api';
import { cachePosts, getCachedPosts } from '../services/storage';
import type { Post } from '../types/posts';

const PAGE_SIZE = 10;

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [showingCached, setShowingCached] = useState(false);

  const menuCards = useMemo(
    () => [
      { title: 'Posts', subtitle: 'API feed', accent: '#2563EB' },
      { title: 'Profile', subtitle: 'Edit details', accent: '#D97706' },
      { title: 'Settings', subtitle: 'App preferences', accent: '#059669' },
    ],
    []
  );

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const offline = !(state.isConnected && state.isInternetReachable !== false);
      setIsOffline(offline);
    });
    return () => unsubscribe();
  }, []);

  const loadPosts = useCallback(
    async (targetPage = 1, refreshing = false) => {
      if (refreshing) {
        setIsRefreshing(true);
      } else if (targetPage === 1) {
        setIsLoadingInitial(true);
      } else {
        setIsLoadingMore(true);
      }

      setError(null);

      if (isOffline && targetPage === 1) {
        const cached = await getCachedPosts();
        if (cached && cached.length) {
          setPosts(cached);
          setShowingCached(true);
        } else {
          setError('You are offline and no cached data is available yet.');
        }
        setIsLoadingInitial(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
        return;
      }

      try {
        const data = (await fetchPosts(targetPage, PAGE_SIZE)) as Post[];
        setHasMore(data.length === PAGE_SIZE);
        setPosts(prev => {
          const updated = targetPage === 1 ? data : [...prev, ...data];
          cachePosts(updated);
          return updated;
        });
        setPage(targetPage);
        setShowingCached(false);
      } catch (err) {
        console.warn('Failed to load posts', err);
        if (targetPage === 1) {
          const cached = await getCachedPosts();
          if (cached && cached.length) {
            setPosts(cached);
            setShowingCached(true);
          } else {
            setError('Unable to load posts. Check your connection and retry.');
          }
        } else {
          setError('Unable to load more posts right now. Pull to refresh.');
        }
      } finally {
        setIsLoadingInitial(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [isOffline]
  );

  useEffect(() => {
    loadPosts(1);
  }, [loadPosts]);

  useEffect(() => {
    if (!isOffline && showingCached) {
      loadPosts(1);
    }
  }, [isOffline, showingCached, loadPosts]);

  const handleRefresh = useCallback(() => {
    loadPosts(1, true);
  }, [loadPosts]);

  const handleLoadMore = useCallback(() => {
    if (!hasMore || isLoadingMore || isRefreshing || isOffline) {
      return;
    }
    loadPosts(page + 1);
  }, [hasMore, isLoadingMore, isRefreshing, isOffline, loadPosts, page]);

  const handleLogout = useCallback(() => {
    logout();
    router.replace('/');
  }, [logout, router]);

  const renderPost = useCallback(({ item }: { item: Post }) => {
    return (
      <View style={styles.postCard}>
        <Text style={styles.postTitle}>{item.title}</Text>
        <Text style={styles.postBody}>{item.body}</Text>
      </View>
    );
  }, []);

  const renderMenu = useMemo(
    () =>
      menuCards.map(card => (
        <View key={card.title} style={[styles.menuCard, { backgroundColor: card.accent + '15' }]}> 
          <Text style={styles.menuTitle}>{card.title}</Text>
          <Text style={styles.menuSubtitle}>{card.subtitle}</Text>
        </View>
      )),
    [menuCards]
  );

  const showOfflineBanner = (isOffline && posts.length > 0) || showingCached;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}> 
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name ?? 'Guest User'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.menuRow}>{renderMenu}</View>

      {showOfflineBanner && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>You are offline. Showing cached data.</Text>
        </View>
      )}

      {error && posts.length === 0 && !isLoadingInitial ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => loadPosts(1)}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={item => String(item.id)}
          renderItem={renderPost}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
          onEndReachedThreshold={0.4}
          onEndReached={handleLoadMore}
          ListHeaderComponent={<Text style={styles.sectionTitle}>Latest Posts</Text>}
          ListEmptyComponent={
            isLoadingInitial ? (
              <ActivityIndicator style={styles.loader} size="large" color="#2563EB" />
            ) : (
              <Text style={styles.emptyState}>No posts to show yet.</Text>
            )
          }
          ListFooterComponent={
            isLoadingMore ? <ActivityIndicator style={styles.footerLoader} color="#2563EB" /> : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 16,
    color: '#475569',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#EF4444',
    borderRadius: 999,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
  },
  menuRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  menuCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 2,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  menuSubtitle: {
    fontSize: 13,
    color: '#475569',
    marginTop: 6,
  },
  offlineBanner: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  offlineText: {
    color: '#92400E',
    textAlign: 'center',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 32,
  },
  postCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 1,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  postBody: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  loader: {
    marginTop: 40,
  },
  footerLoader: {
    marginVertical: 16,
  },
  emptyState: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 40,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    color: '#0F172A',
  },
  errorMessage: {
    textAlign: 'center',
    color: '#475569',
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
});
