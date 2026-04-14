import { Tabs } from 'expo-router';
import {
  Archive,
  CheckSquare,
  Timer,
  User,
} from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#5B5FEF',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          height: 70,
          paddingTop: 10,
          paddingBottom: 10,
          backgroundColor: '#F3F4F6',
          borderTopWidth: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          marginTop: 4,
          letterSpacing: 1,
        },
      }}
    >
      {/* TASKS */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'TASKS',
          tabBarIcon: ({ color }) => (
            <CheckSquare color={color} size={22} />
          ),
        }}
      />

      {/* FOCUS */}
      <Tabs.Screen
        name="fake"
        options={{
          title: 'FOCUS',
          tabBarIcon: ({ color }) => (
            <Timer color={color} size={22} />
          ),
        }}
      />

      {/* ARCHIVE (CENTER HIGHLIGHT) */}
      <Tabs.Screen
        name="explore"
        options={{
          title: 'ARCHIVE',
          tabBarIcon: ({ color, focused }) => (
            <View
              style={{
                backgroundColor: focused ? '#E0E7FF' : 'transparent',
                padding: 12,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Archive
                color={focused ? '#5B5FEF' : color}
                size={22}
              />
            </View>
          ),
        }}
      />

      {/* PROFILE */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'PROFILE',
          tabBarIcon: ({ color }) => (
            <User color={color} size={22} />
          ),
        }}
      />
    </Tabs>
  );
}