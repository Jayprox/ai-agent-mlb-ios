import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { apiRequest } from '../api/client';
import { Card } from '../components/shared';
import { useApiToken } from '../hooks/useApiToken';
import { useAuthStore } from '../stores/authStore';
import type { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  confidence?: number | null;
  confidenceLabel?: string | null;
  signals?: string[];
  webSearched?: boolean;
};

const QUICK_CHIPS = [
  'Best K props today',
  'Build me a 2-leg parlay',
  'Top plays across all markets',
  'Any injury alerts?',
];

const DAILY_DEFAULT = 30;

export function ChatScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const status = useAuthStore((s) => s.status);
  const authenticated = status === 'authenticated';
  const token = useApiToken();

  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messagesLeft, setMessagesLeft] = useState(DAILY_DEFAULT);
  const scrollRef = useRef<ScrollView>(null);

  const send = useCallback(
    async (messageOverride?: string) => {
      const message = (messageOverride ?? input).trim();
      if (!message || loading || messagesLeft <= 0 || !token) return;

      const userMsg: ChatMessage = { role: 'user', content: message };
      const newHistory = [...history, userMsg];
      setHistory(newHistory);
      setInput('');
      setLoading(true);
      setError(null);

      const historyPayload = newHistory
        .slice(-10)
        .map((e) => ({ role: e.role, content: e.content }));

      try {
        const data = await apiRequest<{
          response?: string;
          confidence?: number | null;
          confidenceLabel?: string | null;
          signals?: string[];
          webSearched?: boolean;
          messagesUsedToday?: number;
          maxMessagesPerDay?: number;
        }>('/api/chat', {
          method: 'POST',
          body: JSON.stringify({
            message,
            history: historyPayload.slice(0, -1),
          }),
          token,
        });

        const assistant: ChatMessage = {
          role: 'assistant',
          content: data.response ?? '',
          confidence: data.confidence,
          confidenceLabel: data.confidenceLabel,
          signals: data.signals ?? [],
          webSearched: data.webSearched,
        };
        setHistory((prev) => [...prev, assistant]);
        const max = data.maxMessagesPerDay ?? DAILY_DEFAULT;
        const used = data.messagesUsedToday ?? 0;
        setMessagesLeft(Math.max(0, max - used));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Something went wrong';
        setError(msg);
        setHistory((prev) => prev.slice(0, -1));
      } finally {
        setLoading(false);
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
      }
    },
    [history, input, loading, messagesLeft, token]
  );

  if (!authenticated) {
    return (
      <View style={styles.root}>
        <Card>
          <Text style={styles.title}>💬 Chat Research</Text>
          <Text style={styles.gateBody}>
            AI slate assistant with injury, odds, props, and optional web context.
            Allowlisted accounts only.
          </Text>
          <Pressable
            style={styles.link}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.linkText}>Sign in to unlock</Text>
          </Pressable>
        </Card>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={88}
    >
      <View style={styles.topBar}>
        <View>
          <Text style={styles.title}>💬 Chat Research</Text>
          <Text style={styles.subtitle}>Smart slate assistant</Text>
        </View>
        <View style={styles.topActions}>
          <View style={styles.counter}>
            <Text style={styles.counterText}>{messagesLeft} left today</Text>
          </View>
          <Pressable
            onPress={() => {
              setHistory([]);
              setError(null);
            }}
          >
            <Text style={styles.clearBtn}>Clear</Text>
          </Pressable>
        </View>
      </View>

      {history.length === 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {QUICK_CHIPS.map((chip) => (
            <Pressable
              key={chip}
              style={styles.chip}
              onPress={() => void send(chip)}
              disabled={loading || messagesLeft <= 0}
            >
              <Text style={styles.chipText}>{chip}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        style={styles.thread}
        contentContainerStyle={styles.threadContent}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {history.length === 0 ? (
          <Text style={styles.emptyHint}>
            Ask about today&apos;s slate, top K props, line movement, injuries, or a
            specific pitcher.
          </Text>
        ) : (
          history.map((msg, idx) => (
            <View
              key={`${msg.role}-${idx}`}
              style={[
                styles.bubbleWrap,
                msg.role === 'user' ? styles.userWrap : styles.assistantWrap,
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  msg.role === 'user' ? styles.userBubble : styles.assistantBubble,
                ]}
              >
                <Text style={styles.bubbleText}>{msg.content}</Text>
                {msg.role === 'assistant' && msg.confidence != null ? (
                  <View style={styles.confRow}>
                    <Text style={styles.confLabel}>
                      {msg.confidence}% · {msg.confidenceLabel ?? '—'}
                    </Text>
                    {msg.webSearched ? (
                      <Text style={styles.webTag}>WEB</Text>
                    ) : null}
                  </View>
                ) : null}
                {msg.signals && msg.signals.length > 0 ? (
                  <View style={styles.signals}>
                    {msg.signals.slice(0, 4).map((s, i) => (
                      <Text key={i} style={styles.signal}>
                        {s}
                      </Text>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>
          ))
        )}
        {loading ? (
          <ActivityIndicator
            style={styles.typing}
            color={colors.accentPurple}
          />
        ) : null}
      </ScrollView>

      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Ask about today's slate…"
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={500}
          editable={!loading && messagesLeft > 0}
        />
        <Pressable
          style={[
            styles.sendBtn,
            (!input.trim() || loading || messagesLeft <= 0) && styles.sendDisabled,
          ]}
          onPress={() => void send()}
          disabled={!input.trim() || loading || messagesLeft <= 0}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.sectionGap,
    paddingTop: spacing.sectionGap,
    paddingBottom: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    fontFamily: 'Courier New',
  },
  subtitle: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  topActions: { alignItems: 'flex-end', gap: 6 },
  counter: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  counterText: { fontSize: 9, color: colors.textSecondary, fontFamily: 'Courier New' },
  clearBtn: { fontSize: 9, color: colors.textMuted },
  chips: { paddingHorizontal: spacing.sectionGap, gap: 8, paddingBottom: 8 },
  chip: {
    backgroundColor: 'rgba(167,139,250,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.28)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  chipText: { fontSize: 9, color: '#c4b5fd', fontWeight: '700' },
  errorBox: {
    marginHorizontal: spacing.sectionGap,
    backgroundColor: 'rgba(239,68,68,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.30)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  errorText: { fontSize: 11, color: '#fca5a5' },
  thread: {
    flex: 1,
    marginHorizontal: spacing.sectionGap,
    backgroundColor: '#101220',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
  },
  threadContent: { padding: 12, flexGrow: 1 },
  emptyHint: {
    margin: 'auto',
    textAlign: 'center',
    fontSize: 11,
    color: colors.textMuted,
    lineHeight: 18,
    paddingVertical: 40,
  },
  bubbleWrap: { marginBottom: 10 },
  userWrap: { alignItems: 'flex-end' },
  assistantWrap: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '88%',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
  },
  userBubble: {
    backgroundColor: 'rgba(167,139,250,0.18)',
    borderColor: 'rgba(167,139,250,0.35)',
  },
  assistantBubble: {
    backgroundColor: '#171a2b',
    borderColor: '#232840',
  },
  bubbleText: { fontSize: 12, color: colors.textPrimary, lineHeight: 18 },
  confRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  confLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentGreen,
    fontFamily: 'Courier New',
  },
  webTag: {
    fontSize: 8,
    fontWeight: '800',
    color: colors.accentBlue,
    backgroundColor: 'rgba(56,189,248,0.12)',
    paddingHorizontal: 5,
    borderRadius: 4,
  },
  signals: { marginTop: 6, gap: 2 },
  signal: { fontSize: 9, color: colors.textMuted },
  typing: { marginVertical: 8 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: spacing.sectionGap,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.textPrimary,
  },
  sendBtn: {
    backgroundColor: colors.accentPurple,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sendDisabled: { opacity: 0.4 },
  sendText: { fontSize: 12, fontWeight: '800', color: '#000' },
  gateBody: { fontSize: 13, color: colors.textSecondary, lineHeight: 20 },
  link: { marginTop: 16 },
  linkText: { color: colors.accentPurple, fontWeight: '700', fontSize: 14 },
});
