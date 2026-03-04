import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  FlatList,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useSearchUsers, useSendFriendRequest } from '@/hooks/use-friends';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type AddFriendModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function AddFriendModal({ visible, onClose }: AddFriendModalProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const [query, setQuery] = useState('');
  const { data: results = [] } = useSearchUsers(query);
  const sendRequest = useSendFriendRequest();

  const handleSend = (userId: string) => {
    sendRequest.mutate(userId, {
      onSuccess: () => Alert.alert('Request sent!'),
      onError: (err) => Alert.alert('Error', err.message),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            paddingTop: insets.top + Spacing.lg,
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Add Friends</Text>
          <Pressable onPress={onClose}>
            <IconSymbol name="xmark" size={24} color={colors.textSecondary} />
          </Pressable>
        </View>

        <Input
          placeholder="Search by username..."
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          containerStyle={styles.searchInput}
        />

        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={[styles.userRow, { borderBottomColor: colors.borderLight }]}>
              <Avatar uri={item.avatar_url} name={item.username} size="md" />
              <View style={styles.userInfo}>
                <Text style={[styles.username, { color: colors.text }]}>
                  {item.username}
                </Text>
              </View>
              <Button size="sm" onPress={() => handleSend(item.id)}>
                Add
              </Button>
            </View>
          )}
          ListEmptyComponent={
            query.length >= 2 ? (
              <View style={styles.empty}>
                <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                  No users found
                </Text>
              </View>
            ) : null
          }
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    ...Typography.title2,
  },
  searchInput: {
    marginBottom: Spacing.lg,
  },
  list: {
    gap: 0,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    ...Typography.headline,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
  },
  emptyText: {
    ...Typography.body,
  },
});
