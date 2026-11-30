/**
 * Bottom tab navigation layout.
 *
 * Tabs: Library · Sounds · Settings
 * Styled to match the premium dark purple aesthetic.
 */

import { Tabs, useRouter } from 'expo-router';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Feather, FontAwesome } from '@expo/vector-icons';
import { colors, spacing } from '../../src/utils/theme';
import { useTranslation } from '../../src/i18n/LanguageContext';
import { usePlayback } from '../../src/audio/PlaybackContext';

function TabIcon({ icon, label, focused }: { icon: any; label: string; focused: boolean }) {
  return (
    <View style={styles.tabItem}>
      <Feather 
        name={icon} 
        size={24} 
        color={focused ? colors.accent.secondary : colors.text.tertiary} 
        style={[styles.tabIcon, focused && styles.tabIconActive]}
      />
      <Text 
        style={[styles.tabLabel, focused && styles.tabLabelActive]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const { t } = useTranslation();
  const router = useRouter();
  const { activeTrack, isPlaying, togglePlayPause, stopPlayback } = usePlayback();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarShowLabel: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t('home'),
            tabBarIcon: ({ focused }) => (
              <TabIcon icon="layout" label={t('home')} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="history"
          options={{
            title: t('history'),
            tabBarIcon: ({ focused }) => (
              <TabIcon icon="clock" label={t('history')} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="sounds"
          options={{
            title: t('sounds'),
            tabBarIcon: ({ focused }) => (
              <TabIcon icon="bar-chart-2" label={t('sounds')} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: t('profile'),
            tabBarIcon: ({ focused }) => (
              <TabIcon icon="user" label={t('profile')} focused={focused} />
            ),
          }}
        />
      </Tabs>

      {/* Floating Mini Now-Playing Bar: Appears above bottom tabs across all 4 tabs */}
      {activeTrack && (
        <View style={styles.nowPlayingBar}>
          <TouchableOpacity 
            style={styles.nowPlayingContent}
            activeOpacity={0.8}
            onPress={() => {
              if (activeTrack.meditationId) {
                router.push(`/meditation/session?id=${activeTrack.meditationId}`);
              } else if (activeTrack.type === 'sound') {
                router.push('/(tabs)/sounds');
              }
            }}
          >
            <View style={styles.nowPlayingIconBox}>
              <Feather 
                name={activeTrack.type === 'meditation' ? 'compass' : 'music'} 
                size={18} 
                color="#FFFFFF" 
              />
            </View>
            <View style={styles.nowPlayingInfo}>
              <Text style={styles.nowPlayingTitle} numberOfLines={1}>
                {activeTrack.title}
              </Text>
              <Text style={styles.nowPlayingSubtitle} numberOfLines={1}>
                <Text style={{ color: isPlaying ? '#87BA86' : '#F5A623', fontWeight: '600' }}>
                  {isPlaying ? '● Playing' : '❚❚ Paused'}
                </Text>
                {' '}&bull; {activeTrack.subtitle || 'Tap to view'}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.nowPlayingActions}>
            <TouchableOpacity 
              style={styles.actionPlayBtn}
              onPress={togglePlayPause}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <FontAwesome 
                name={isPlaying ? 'pause' : 'play'} 
                size={14} 
                color="#FFFFFF" 
              />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionCloseBtn}
              onPress={stopPlayback}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="x" size={18} color="#9AA0B1" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.bg.secondary,
    borderTopWidth: 0,
    paddingTop: spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? 28 : spacing.lg,
    height: Platform.OS === 'ios' ? 88 : 70,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
  },
  nowPlayingBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 96 : 78,
    left: 12,
    right: 12,
    backgroundColor: '#1C2136',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 50,
    zIndex: 99999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  nowPlayingContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  nowPlayingIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#3F4E85',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  nowPlayingInfo: {
    flex: 1,
  },
  nowPlayingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  nowPlayingSubtitle: {
    fontSize: 11,
    color: '#9AA0B1',
    marginTop: 2,
  },
  nowPlayingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  actionPlayBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#87BA86',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCloseBtn: {
    padding: 6,
    marginLeft: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: 4,
    minWidth: 75,
  },
  tabIcon: {
    opacity: 0.8,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabel: {
    fontWeight: '500',
    fontSize: 10,
    color: colors.text.tertiary,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: colors.accent.secondary,
    fontWeight: '600',
  },
});
