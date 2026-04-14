import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { CheckCircle2, Circle, Settings } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Task = {
  id: string;
  title: string;
  completed: boolean;
  date: string;
  category?: string;
};

const TASKS_STORAGE_KEY = '@kinetic_flow_tasks';

const Stack = createNativeStackNavigator();

/* ================= TASK DETAILS SCREEN ================= */
const TaskDetailsScreen = ({ navigation, route }: any) => {
  const { task } = route.params as { task: Task };

  return (
    <SafeAreaView style={details.container}>
      <StatusBar style="dark" />

      <View style={details.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={details.back}>← Back</Text>
        </TouchableOpacity>
      </View>

      <View style={details.content}>
        <View style={details.statusBadge}>
          <Text style={details.statusText}>
            {task.completed ? '✓ Completed' : '○ In Progress'}
          </Text>
        </View>

        <Text style={details.title}>{task.title}</Text>

        <View style={details.metaRow}>
          <Text style={details.label}>Due Date</Text>
          <Text style={details.value}>{task.date || 'Not set'}</Text>
        </View>

        {task.category && (
          <View style={details.metaRow}>
            <Text style={details.label}>Category</Text>
            <Text style={details.value}>{task.category}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

/* ================= HOME SCREEN ================= */
const HomeScreen = ({ navigation }: any) => {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadTasks);
    return unsub;
  }, [navigation]);

  const loadTasks = async () => {
    const stored = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (stored) setTasks(JSON.parse(stored));
  };

  const toggleTask = async (id: string) => {
    const updated = tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    setTasks(updated);
    await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title}>Tasks</Text>

        <TouchableOpacity onPress={() => navigation.navigate('Completed')}>
          <Text style={{ color: '#6366f1', fontWeight: '600' }}>
            Completed →
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        {tasks.map(task => (
          <View key={task.id} style={styles.card}>
            <TouchableOpacity
              onPress={() => toggleTask(task.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {task.completed ? (
                <CheckCircle2 color="#6366f1" />
              ) : (
                <Circle color="#cbd5e1" />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => navigation.navigate('TaskDetails', { task })}
            >
              <Text style={styles.cardTitle}>{task.title}</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

/* ================= COMPLETED SCREEN ================= */
const CompletedScreen = () => {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    const stored = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (stored) {
      const parsed: Task[] = JSON.parse(stored);
      setTasks(parsed.filter(t => t.completed));
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const todayTasks = tasks.filter(t => t.date === today);
  const olderTasks = tasks.filter(t => t.date !== today);

  return (
    <SafeAreaView style={completed.container}>
      <StatusBar style="dark" />

      {/* HEADER */}
      <View style={completed.header}>
        <View>
          <Text style={completed.label}>TASK HISTORY</Text>
          <Text style={completed.title}>Completed</Text>
        </View>
        <Settings size={22} color="#1e293b" />
      </View>

      <Text style={completed.count}>
        {tasks.length} Tasks Finished
      </Text>

      <ScrollView>
        {/* TODAY */}
        <Text style={completed.section}>Today</Text>
        {todayTasks.map(task => (
          <View key={task.id} style={completed.card}>
            <CheckCircle2 size={20} color="#6366f1" />
            <View style={{ marginLeft: 10 }}>
              <Text style={completed.cardTitle}>{task.title}</Text>
              <Text style={completed.cardMeta}>
                {task.category || 'GENERAL'}
              </Text>
            </View>
          </View>
        ))}

        {/* YESTERDAY / OLDER */}
        <Text style={completed.section}>Yesterday</Text>
        {olderTasks.map(task => (
          <View key={task.id} style={completed.card}>
            <CheckCircle2 size={20} color="#6366f1" />
            <View style={{ marginLeft: 10 }}>
              <Text style={completed.cardTitle}>{task.title}</Text>
              <Text style={completed.cardMeta}>
                {task.category || 'GENERAL'}
              </Text>
            </View>
          </View>
        ))}

        {/* STATS */}
        <View style={completed.stats}>
          <Text style={completed.statsText}>
            You're 15% more productive than last week
          </Text>

          <View style={completed.statsRow}>
            <View style={completed.box}>
              <Text style={completed.value}>12</Text>
              <Text style={completed.small}>Days</Text>
            </View>

            <View style={completed.box}>
              <Text style={completed.value}>4.2</Text>
              <Text style={completed.small}>Tasks/Day</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

/* ================= APP ================= */
export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationIndependentTree>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Completed" component={CompletedScreen} />
            <Stack.Screen name="TaskDetails" component={TaskDetailsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </NavigationIndependentTree>
    </SafeAreaProvider>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  title: { fontSize: 24, fontWeight: '700' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    gap: 10
  },
  cardTitle: { fontSize: 16 }
});

const completed = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 20
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 40
  },
  label: { fontSize: 11, color: '#94a3b8' },
  title: { fontSize: 32, fontWeight: '700' },
  count: { marginBottom: 20, color: '#64748b' },

  section: {
    marginTop: 20,
    marginBottom: 10,
    fontWeight: '600'
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10
  },

  cardTitle: { fontWeight: '600' },
  cardMeta: { fontSize: 12, color: '#94a3b8' },

  stats: {
    marginTop: 30,
    backgroundColor: '#6366f1',
    padding: 20,
    borderRadius: 20
  },

  statsText: { color: '#fff', marginBottom: 20 },

  statsRow: { flexDirection: 'row', gap: 10 },

  box: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 16,
    borderRadius: 12
  },

  value: { color: '#fff', fontSize: 20, fontWeight: '700' },
  small: { color: '#e0e7ff', fontSize: 12 }
});

const details = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20
  },
  header: {
    marginTop: 40,
    marginBottom: 20
  },
  back: {
    color: '#6366f1',
    fontWeight: '600',
    fontSize: 16
  },
  content: {
    marginTop: 20
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20
  },
  statusText: {
    color: '#6366f1',
    fontWeight: '600',
    fontSize: 14
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 30
  },
  metaRow: {
    marginBottom: 20
  },
  label: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4
  },
  value: {
    fontSize: 16,
    fontWeight: '500'
  }
});