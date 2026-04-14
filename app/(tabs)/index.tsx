// App.tsx - Full month calendar and time picker
import AsyncStorage from '@react-native-async-storage/async-storage';
import EditProfileScreen from '../editprofile';
import SettingsScreen from '../settings';
import SecurityScreen from '../security';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  Circle,
  Clock,
  FolderOpen,
  MoreVertical,
  Plus,
  Settings,
  Target,
  Trash2,
  TrendingUp,
  User,
  X
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// Types
type Subtask = {
  id: string;
  title: string;
  completed: boolean;
};

type Task = {
  id: string;
  title: string;
  time?: string;
  category?: string;
  priority: 'high' | 'steady' | 'low';
  completed: boolean;
  date: string;
  description?: string;
  subtasks?: Subtask[];
  collaborators?: string[];
};

type RootStackParamList = {
  Home: undefined;
  AddTask: undefined;
  TaskDetail: { taskId: string };
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  Security: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Storage keys
const TASKS_STORAGE_KEY = '@kinetic_flow_tasks';

// Time Picker Component
const TimePicker = ({ 
  visible, 
  onClose, 
  onSelect, 
  initialHour = 10, 
  initialMinute = 0,
  initialPeriod = 'AM'
}: { 
  visible: boolean; 
  onClose: () => void; 
  onSelect: (time: string) => void;
  initialHour?: number;
  initialMinute?: number;
  initialPeriod?: 'AM' | 'PM';
}) => {
  const [selectedHour, setSelectedHour] = useState(initialHour);
  const [selectedMinute, setSelectedMinute] = useState(initialMinute);
  const [period, setPeriod] = useState<'AM' | 'PM'>(initialPeriod);

  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5);

  const handleConfirm = () => {
    const hourStr = selectedHour.toString().padStart(2, '0');
    const minuteStr = selectedMinute.toString().padStart(2, '0');
    onSelect(`${hourStr}:${minuteStr} ${period}`);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={timePickerStyles.overlay}>
        <View style={timePickerStyles.container}>
          <View style={timePickerStyles.header}>
            <Text style={timePickerStyles.title}>Select Time</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={24} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Time Display */}
          <View style={timePickerStyles.display}>
            <Text style={timePickerStyles.timeText}>
              {selectedHour.toString().padStart(2, '0')}:
              {selectedMinute.toString().padStart(2, '0')}
            </Text>
            <View style={timePickerStyles.periodContainer}>
              <TouchableOpacity
                style={[timePickerStyles.periodButton, period === 'AM' && timePickerStyles.periodActive]}
                onPress={() => setPeriod('AM')}
              >
                <Text style={[timePickerStyles.periodText, period === 'AM' && timePickerStyles.periodTextActive]}>AM</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[timePickerStyles.periodButton, period === 'PM' && timePickerStyles.periodActive]}
                onPress={() => setPeriod('PM')}
              >
                <Text style={[timePickerStyles.periodText, period === 'PM' && timePickerStyles.periodTextActive]}>PM</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Hours */}
          <Text style={timePickerStyles.label}>Hour</Text>
          <FlatList
            data={hours}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.toString()}
            contentContainerStyle={timePickerStyles.listContainer}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[timePickerStyles.item, selectedHour === item && timePickerStyles.itemSelected]}
                onPress={() => setSelectedHour(item)}
              >
                <Text style={[timePickerStyles.itemText, selectedHour === item && timePickerStyles.itemTextSelected]}>
                  {item}
                </Text>
              </TouchableOpacity>
            )}
          />

          {/* Minutes */}
          <Text style={timePickerStyles.label}>Minute</Text>
          <FlatList
            data={minutes}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.toString()}
            contentContainerStyle={timePickerStyles.listContainer}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[timePickerStyles.item, selectedMinute === item && timePickerStyles.itemSelected]}
                onPress={() => setSelectedMinute(item)}
              >
                <Text style={[timePickerStyles.itemText, selectedMinute === item && timePickerStyles.itemTextSelected]}>
                  {item.toString().padStart(2, '0')}
                </Text>
              </TouchableOpacity>
            )}
          />

          <TouchableOpacity style={timePickerStyles.confirmButton} onPress={handleConfirm}>
            <Text style={timePickerStyles.confirmText}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// Month Calendar Component
const MonthCalendar = ({
  selectedYear,
  selectedMonth,
  selectedDate,
  onSelectDate
}: {
  selectedYear: number;
  selectedMonth: number;
  selectedDate: number;
  onSelectDate: (day: number) => void;
}) => {
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(selectedYear, selectedMonth, 1).getDay();
  
  // Adjust for Monday start (0 = Sunday, so we convert)
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Generate calendar days
  const calendarDays: (number | null)[] = [];
  
  // Empty slots for offset
  for (let i = 0; i < startOffset; i++) {
    calendarDays.push(null);
  }
  
  // Actual days
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  // Fill remaining slots to complete the grid (6 rows x 7 cols = 42)
  const remainingSlots = 42 - calendarDays.length;
  for (let i = 0; i < remainingSlots; i++) {
    calendarDays.push(null);
  }

  return (
    <View style={calendarStyles.container}>
      {/* Day Labels */}
      <View style={calendarStyles.dayLabelsRow}>
        {dayLabels.map((label, index) => (
          <Text key={index} style={calendarStyles.dayLabel}>{label}</Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={calendarStyles.grid}>
        {calendarDays.map((day, index) => (
          <TouchableOpacity
            key={index}
            style={[
              calendarStyles.dayCell,
              day === selectedDate && calendarStyles.dayCellSelected,
              day === null && calendarStyles.dayCellEmpty
            ]}
            onPress={() => day && onSelectDate(day)}
            disabled={day === null}
          >
            {day && (
              <>
                <Text style={[
                  calendarStyles.dayNumber,
                  day === selectedDate && calendarStyles.dayNumberSelected
                ]}>
                  {day}
                </Text>
                {/* Today indicator */}
                {day === new Date().getDate() && 
                 selectedMonth === new Date().getMonth() && 
                 selectedYear === new Date().getFullYear() && (
                  <View style={calendarStyles.todayIndicator} />
                )}
              </>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

// Home Screen Component
const HomeScreen = ({ navigation }: any) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadTasks();
    });
    return unsubscribe;
  }, [navigation]);

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
      if (storedTasks) {
        const parsedTasks = JSON.parse(storedTasks);
        setTasks(parsedTasks);
        const completed = parsedTasks.filter((t: Task) => t.completed).length;
        setCompletedCount(completed);
      } else {
        setTasks([]);
        setCompletedCount(0);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const toggleTask = async (taskId: string) => {
    const updatedTasks = tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    const completed = updatedTasks.filter(t => t.completed).length;
    setCompletedCount(completed);
    await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
  };

  const getTodayString = () => {
    return new Date().toISOString().split('T')[0];
  };

  const todayTasks = tasks.filter(t => t.date === getTodayString());
  
  const upcomingTasks = tasks
    .filter(t => t.date > getTodayString() && !t.completed)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (dateString === getTodayString()) return 'TODAY';
    if (dateString === tomorrow.toISOString().split('T')[0]) return 'TOMORROW';
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      day: 'numeric' 
    }).toUpperCase();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }}>
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.profileMenu}>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Image 
              source={{ uri: 'https://i.pravatar.cc/150?img=32' }} 
              style={styles.avatar} 
            />
          </TouchableOpacity>
          <Text style={styles.appName}>Kinetic Flow</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Settings size={24} color="#1a1a2e" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Daily Momentum */}
        <View style={styles.momentumSection}>
          <Text style={styles.momentumLabel}>DAILY MOMENTUM</Text>
          <View style={styles.momentumRow}>
            <Text style={styles.momentumPercent}>{completionRate}%</Text>
            <View style={styles.momentumStatus}>
              <Text style={styles.momentumStatusText}>
                {completionRate === 100 ? 'All Done!' : completionRate > 50 ? 'Focusing' : 'Starting'}
              </Text>
              <Text style={styles.momentumSubtext}>{completedCount} of {tasks.length} tasks done</Text>
            </View>
          </View>
        </View>

        {/* Today Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today</Text>
            <View style={styles.taskCountBadge}>
              <Text style={styles.taskCountText}>{todayTasks.length} TASKS</Text>
            </View>
          </View>

          {todayTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No tasks for today</Text>
              <Text style={styles.emptyStateSubtext}>Tap + to add your first task</Text>
            </View>
          ) : (
            todayTasks.map((task) => (
              <TouchableOpacity 
                key={task.id} 
                style={styles.taskCard}
                onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
                activeOpacity={0.7}
              >
                <TouchableOpacity 
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleTask(task.id);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  {task.completed ? (
                    <CheckCircle2 size={24} color="#6366f1" />
                  ) : (
                    <Circle size={24} color="#cbd5e1" />
                  )}
                </TouchableOpacity>
                <View style={styles.taskContent}>
                  {task.priority === 'high' && (
                    <View style={styles.priorityBadge}>
                      <Text style={styles.priorityText}>HIGH PRIORITY</Text>
                    </View>
                  )}
                  <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                    {task.title}
                  </Text>
                  {task.time && (
                    <View style={styles.taskMeta}>
                      <Clock size={14} color="#94a3b8" />
                      <Text style={styles.taskMetaText}>{task.time}</Text>
                      {task.category && (
                        <>
                          <Text style={styles.taskMetaDot}>•</Text>
                          <Text style={styles.taskMetaText}>{task.category}</Text>
                        </>
                      )}
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Upcoming Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming</Text>
            {upcomingTasks.length > 0 && (
              <TouchableOpacity>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            )}
          </View>

          {upcomingTasks.length === 0 ? (
            <View style={styles.upcomingCard}>
              <Text style={styles.upcomingLabel}>NO UPCOMING TASKS</Text>
              <Text style={styles.upcomingDesc}>You're all caught up! Add new tasks to see them here.</Text>
            </View>
          ) : (
            upcomingTasks.map((task, index) => (
              <View key={task.id}>
                <TouchableOpacity 
                  style={styles.upcomingCard}
                  onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
                  activeOpacity={0.7}
                >
                  <View style={styles.upcomingHeader}>
                    <Text style={styles.upcomingLabel}>{formatDate(task.date)}</Text>
                    <Calendar size={16} color="#6366f1" />
                  </View>
                  <Text style={styles.upcomingTitle}>{task.title}</Text>
                  {task.description && (
                    <Text style={styles.upcomingDesc} numberOfLines={2}>
                      {task.description}
                    </Text>
                  )}
                </TouchableOpacity>
                
                {index === upcomingTasks.length - 1 && (
                  <View style={styles.upcomingRow}>
                    <View style={[styles.upcomingCard, styles.upcomingCardSmall, { opacity: 0.5 }]}>
                      <Text style={styles.upcomingLabel}>LATER</Text>
                      <Text style={styles.upcomingTitleSmall}>More tasks...</Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.scheduleButton}
                      onPress={() => navigation.navigate('AddTask')}
                    >
                      <Plus size={24} color="#6366f1" />
                      <Text style={styles.scheduleText}>Schedule</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))
          )}

          {upcomingTasks.length === 0 && (
            <TouchableOpacity 
              style={styles.scheduleButtonFull}
              onPress={() => navigation.navigate('AddTask')}
            >
              <Plus size={24} color="#6366f1" />
              <Text style={styles.scheduleText}>Schedule New Task</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('AddTask')}
      >
        <Plus size={28} color="#fff" />
      </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
};

// Task Detail Screen
const TaskDetailScreen = ({ navigation, route }: any) => {
  const { taskId } = route.params;
  const [task, setTask] = useState<Task | null>(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  useEffect(() => {
    loadTask();
  }, [taskId]);

  const loadTask = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
      if (storedTasks) {
        const tasks: Task[] = JSON.parse(storedTasks);
        const foundTask = tasks.find(t => t.id === taskId);
        if (foundTask) {
          setTask(foundTask);
        } else {
          navigation.goBack();
        }
      }
    } catch (error) {
      console.error('Error loading task:', error);
    }
  };

  const toggleSubtask = async (subtaskId: string) => {
    if (!task) return;
    
    const updatedSubtasks = task.subtasks?.map(st => 
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    ) || [];
    
    const updatedTask = { ...task, subtasks: updatedSubtasks };
    setTask(updatedTask);
    
    const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (storedTasks) {
      const tasks: Task[] = JSON.parse(storedTasks);
      const updatedTasks = tasks.map(t => t.id === taskId ? updatedTask : t);
      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
    }
  };

  const toggleTaskComplete = async () => {
    if (!task) return;
    
    const updatedTask = { ...task, completed: !task.completed };
    setTask(updatedTask);
    
    const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (storedTasks) {
      const tasks: Task[] = JSON.parse(storedTasks);
      const updatedTasks = tasks.map(t => t.id === taskId ? updatedTask : t);
      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
    }
  };

  const addSubtask = async () => {
    if (!newSubtaskTitle.trim() || !task) return;
    
    const newSubtask: Subtask = {
      id: Date.now().toString(),
      title: newSubtaskTitle.trim(),
      completed: false
    };
    
    const updatedSubtasks = [...(task.subtasks || []), newSubtask];
    const updatedTask = { ...task, subtasks: updatedSubtasks };
    setTask(updatedTask);
    setNewSubtaskTitle('');
    
    const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (storedTasks) {
      const tasks: Task[] = JSON.parse(storedTasks);
      const updatedTasks = tasks.map(t => t.id === taskId ? updatedTask : t);
      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
    }
  };

  const deleteSubtask = async (subtaskId: string) => {
    if (!task) return;
    
    const updatedSubtasks = task.subtasks?.filter(st => st.id !== subtaskId) || [];
    const updatedTask = { ...task, subtasks: updatedSubtasks };
    setTask(updatedTask);
    
    const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (storedTasks) {
      const tasks: Task[] = JSON.parse(storedTasks);
      const updatedTasks = tasks.map(t => t.id === taskId ? updatedTask : t);
      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
    }
  };

  const deleteTask = async () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
            if (storedTasks) {
              const tasks: Task[] = JSON.parse(storedTasks);
              const updatedTasks = tasks.filter(t => t.id !== taskId);
              await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
              navigation.goBack();
            }
          }
        }
      ]
    );
  };

  const addCollaborator = async () => {
    if (!task) return;
    
    const newCollaborator = `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`;
    const updatedCollaborators = [...(task.collaborators || []), newCollaborator];
    const updatedTask = { ...task, collaborators: updatedCollaborators };
    setTask(updatedTask);
    
    const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (storedTasks) {
      const tasks: Task[] = JSON.parse(storedTasks);
      const updatedTasks = tasks.map(t => t.id === taskId ? updatedTask : t);
      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
    }
  };

  if (!task) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const completedSubtasks = task.subtasks?.filter(st => st.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }}>
        
        {/* Header */}
        <View style={styles.detailHeader}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={24} color="#1a1a2e" />
          </TouchableOpacity>
          <Text style={styles.detailHeaderTitle}>Kinetic Flow</Text>
          <TouchableOpacity style={styles.moreButton}>
            <MoreVertical size={24} color="#1a1a2e" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.detailContent}>
          
          {/* Priority Tags */}
          <View style={styles.priorityRow}>
            {task.priority === 'high' && (
              <View style={[styles.priorityTag, { backgroundColor: '#fce7f3' }]}>
                <Text style={[styles.priorityTagText, { color: '#ec4899' }]}>HIGH PRIORITY</Text>
              </View>
            )}
            {task.priority === 'steady' && (
              <View style={[styles.priorityTag, { backgroundColor: '#eef2ff' }]}>
                <Text style={[styles.priorityTagText, { color: '#6366f1' }]}>STEADY PACE</Text>
              </View>
            )}
            {task.priority === 'low' && (
              <View style={[styles.priorityTag, { backgroundColor: '#f0fdf4' }]}>
                <Text style={[styles.priorityTagText, { color: '#22c55e' }]}>LOW FOCUS</Text>
              </View>
            )}
            <View style={[styles.priorityTag, { backgroundColor: '#f1f5f9' }]}>
              <Text style={[styles.priorityTagText, { color: '#64748b' }]}>{task.category?.toUpperCase() || 'WORK'}</Text>
            </View>
          </View>

          {/* Task Title */}
          <Text style={styles.detailTitle}>{task.title}</Text>

          {/* Date and Time */}
          <View style={styles.detailMetaRow}>
            <View style={styles.detailMetaItem}>
              <Calendar size={16} color="#6366f1" />
              <Text style={styles.detailMetaText}>
                {new Date(task.date).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </Text>
            </View>
            {task.time && (
              <View style={styles.detailMetaItem}>
                <Clock size={16} color="#6366f1" />
                <Text style={styles.detailMetaText}>{task.time}</Text>
              </View>
            )}
          </View>

          {/* Project Scope */}
          {task.description ? (
            <View style={styles.scopeSection}>
              <Text style={styles.sectionLabel}>PROJECT SCOPE</Text>
              <Text style={styles.scopeText}>{task.description}</Text>
            </View>
          ) : null}

          {/* Project Image Placeholder */}
          <View style={styles.projectImageContainer}>
            <View style={styles.projectImagePlaceholder}>
              <View style={styles.imagePlaceholderInner}>
                <View style={styles.imagePlaceholderCircle} />
              </View>
            </View>
          </View>

          {/* Execution Roadmap */}
          <View style={styles.roadmapSection}>
            <View style={styles.roadmapHeader}>
              <Text style={styles.sectionLabel}>EXECUTION ROADMAP</Text>
              {totalSubtasks > 0 && (
                <Text style={styles.progressText}>{Math.round(progress)}%</Text>
              )}
            </View>
            
            {totalSubtasks === 0 ? (
              <Text style={styles.noSubtasksText}>No subtasks yet. Add your first subtask below.</Text>
            ) : (
              <View style={styles.subtasksList}>
                {task.subtasks?.map((subtask) => (
                  <View key={subtask.id} style={styles.subtaskItem}>
                    <TouchableOpacity 
                      style={styles.checkbox}
                      onPress={() => toggleSubtask(subtask.id)}
                    >
                      {subtask.completed ? (
                        <View style={styles.checkboxChecked}>
                          <CheckCircle2 size={16} color="#fff" />
                        </View>
                      ) : (
                        <View style={styles.checkboxUnchecked} />
                      )}
                    </TouchableOpacity>
                    <Text style={[
                      styles.subtaskText,
                      subtask.completed && styles.subtaskTextCompleted
                    ]}>
                      {subtask.title}
                    </Text>
                    <TouchableOpacity onPress={() => deleteSubtask(subtask.id)}>
                      <X size={16} color="#cbd5e1" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Add Subtask */}
            <View style={styles.addSubtaskContainer}>
              <TextInput
                style={styles.addSubtaskInput}
                placeholder="Add Subtask"
                placeholderTextColor="#6366f1"
                value={newSubtaskTitle}
                onChangeText={setNewSubtaskTitle}
                onSubmitEditing={addSubtask}
              />
              <TouchableOpacity onPress={addSubtask}>
                <Plus size={20} color="#6366f1" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Collaborators */}
          <View style={styles.collaboratorsSection}>
            <Text style={styles.sectionLabel}>COLLABORATORS</Text>
            {task.collaborators && task.collaborators.length > 0 ? (
              <View style={styles.collaboratorsRow}>
                {task.collaborators.map((avatar, index) => (
                  <Image 
                    key={index}
                    source={{ uri: avatar }} 
                    style={[
                      styles.collaboratorAvatar,
                      index > 0 && { marginLeft: -12 }
                    ]}
                  />
                ))}
                <TouchableOpacity style={styles.addCollaboratorButton} onPress={addCollaborator}>
                  <Plus size={16} color="#6366f1" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.noCollaboratorsRow}>
                <Text style={styles.noCollaboratorsText}>No collaborators</Text>
                <TouchableOpacity style={styles.addCollaboratorButtonSmall} onPress={addCollaborator}>
                  <Plus size={16} color="#6366f1" />
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Bottom Actions */}
        <View style={styles.detailBottomActions}>
          <TouchableOpacity 
            style={[
              styles.markCompleteButton,
              task.completed && styles.markCompleteButtonActive
            ]}
            onPress={toggleTaskComplete}
          >
            <Text style={[
              styles.markCompleteButtonText,
              task.completed && styles.markCompleteButtonTextActive
            ]}>
              {task.completed ? 'Completed' : 'Mark as Complete'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={deleteTask}
          >
            <Trash2 size={20} color="#64748b" />
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </View>
  );
};

// Add Task Screen with Full Month Calendar and Time Picker
const AddTaskScreen = ({ navigation }: any) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedTime, setSelectedTime] = useState('10:00 AM');
  const [intensity, setIntensity] = useState<'high' | 'steady' | 'low'>('steady');
  const [category, setCategory] = useState('Work');
  const [showTimePicker, setShowTimePicker] = useState(false);

  const saveTask = async () => {
    if (!title.trim()) {
      alert('Please enter a task title');
      return;
    }

    const date = new Date(selectedYear, selectedMonth, selectedDate);
    const newTask: Task = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim() || undefined,
      priority: intensity,
      completed: false,
      date: date.toISOString().split('T')[0],
      time: selectedTime,
      category: category,
      subtasks: [],
      collaborators: []
    };

    try {
      const existingTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
      const tasks = existingTasks ? JSON.parse(existingTasks) : [];
      tasks.push(newTask);
      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
      navigation.goBack();
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Failed to save task');
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    let newMonth = selectedMonth + (direction === 'next' ? 1 : -1);
    let newYear = selectedYear;
    
    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }
    
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
  };

  const handleDateSelect = (day: number) => {
    setSelectedDate(day);
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December'];

  // Parse current time for time picker
  const parseTime = (timeStr: string) => {
    const [time, period] = timeStr.split(' ');
    const [hour, minute] = time.split(':').map(Number);
    return { hour: hour || 10, minute: minute || 0, period: (period as 'AM' | 'PM') || 'AM' };
  };

  const { hour, minute, period } = parseTime(selectedTime);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }}>
      
      {/* Time Picker Modal */}
      <TimePicker
        visible={showTimePicker}
        onClose={() => setShowTimePicker(false)}
        onSelect={setSelectedTime}
        initialHour={hour}
        initialMinute={minute}
        initialPeriod={period}
      />

      {/* Header */}
      <View style={styles.addTaskHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <X size={24} color="#1a1a2e" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Task</Text>
        <TouchableOpacity onPress={saveTask}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.addTaskContent}>
        {/* Task Creation Header */}
        <View style={styles.creationHeader}>
          <Text style={styles.creationLabel}>TASK CREATION</Text>
          <Text style={styles.creationTitle}>Define your{'\n'}next move.</Text>
        </View>

        {/* The Objective */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>THE OBJECTIVE</Text>
          <TextInput
            style={styles.textInput}
            placeholder="What needs to be done?"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Context & Details */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>CONTEXT & DETAILS</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder="Add any specific requirements or links."
            placeholderTextColor="#94a3b8"
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Category Selection */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>CATEGORY</Text>
          <View style={styles.categoryRow}>
            {['Work', 'Personal', 'Study', 'Health'].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryButton,
                  category === cat && styles.categoryButtonActive
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[
                  styles.categoryButtonText,
                  category === cat && styles.categoryButtonTextActive
                ]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Full Month Calendar */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Calendar size={20} color="#6366f1" />
            <Text style={styles.cardTitle}>TIMELINE</Text>
          </View>
          
          {/* Month Navigation */}
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={() => navigateMonth('prev')}>
              <ChevronLeft size={20} color="#64748b" />
            </TouchableOpacity>
            <Text style={styles.calendarMonth}>{monthNames[selectedMonth]} {selectedYear}</Text>
            <TouchableOpacity onPress={() => navigateMonth('next')}>
              <ChevronRightIcon size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Full Month Calendar */}
          <MonthCalendar
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            selectedDate={selectedDate}
            onSelectDate={handleDateSelect}
          />
        </View>

        {/* Time Picker */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Clock size={20} color="#6366f1" />
            <Text style={styles.cardTitle}>TIME</Text>
          </View>
          <TouchableOpacity 
            style={styles.timeSelector}
            onPress={() => setShowTimePicker(true)}
          >
            <Text style={styles.timeSelectorText}>{selectedTime}</Text>
            <ChevronRightIcon size={20} color="#64748b" style={{ transform: [{ rotate: '90deg' }] }} />
          </TouchableOpacity>
        </View>

        {/* Intensity */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <AlertCircle size={20} color="#ec4899" />
            <Text style={styles.cardTitle}>INTENSITY</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.intensityOption}
            onPress={() => setIntensity('high')}
          >
            <View style={[styles.radioButton, intensity === 'high' && styles.radioButtonSelected]}>
              {intensity === 'high' && <View style={styles.radioButtonInner} />}
            </View>
            <Text style={styles.intensityText}>High Priority</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.intensityOption, intensity === 'steady' && styles.intensityOptionSelected]}
            onPress={() => setIntensity('steady')}
          >
            <View style={[styles.radioButton, intensity === 'steady' && styles.radioButtonSelected]}>
              {intensity === 'steady' && <View style={styles.radioButtonInner} />}
            </View>
            <Text style={[styles.intensityText, intensity === 'steady' && styles.intensityTextSelected]}>Steady Pace</Text>
            <TrendingUp size={18} color="#6366f1" style={styles.intensityIcon} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.intensityOption}
            onPress={() => setIntensity('low')}
          >
            <View style={[styles.radioButton, intensity === 'low' && styles.radioButtonSelected]}>
              {intensity === 'low' && <View style={styles.radioButtonInner} />}
            </View>
            <Text style={styles.intensityText}>Low Focus</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveTaskButton} onPress={saveTask}>
          <Text style={styles.saveTaskButtonText}>Save Task</Text>
        </TouchableOpacity>
      </View>
      </SafeAreaView>
    </View>
  );
};

// Profile Screen Component
const ProfileScreen = ({ navigation }: any) => {
  const [userName, setUserName] = useState('User');
  const [email, setEmail] = useState('');

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }}>
      
      <View style={styles.profileHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#1a1a2e" />
        </TouchableOpacity>
        <Text style={styles.profileTitle}>Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.profileContent}>
        <View style={styles.profileAvatarContainer}>
          <Image 
            source={{ uri: 'https://i.pravatar.cc/150?img=32' }} 
            style={styles.profileAvatarLarge} 
          />
          <Text style={styles.profileName}>{userName}</Text>
          <Text style={styles.profileEmail}>{email || 'Tap to edit profile'}</Text>
        </View>

        <View style={styles.profileMenu}>
          <Text style={styles.profileSectionTitle}>Account</Text>
          
          <TouchableOpacity style={styles.profileOption} onPress={() => navigation.navigate('EditProfile')}>
            <Text style={styles.profileOptionText}>Edit Profile</Text>
            <ChevronRightIcon size={20} color="#94a3b8" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.profileOption}>
            <Text style={styles.profileOptionText}>Notifications</Text>
            <ChevronRightIcon size={20} color="#94a3b8" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.profileOption} onPress={() => navigation.navigate('Security')}>
            <Text style={styles.profileOptionText}>Privacy</Text>
            <ChevronRightIcon size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        <View style={styles.profileMenu}>
          <Text style={styles.profileSectionTitle}>App</Text>
          
          <TouchableOpacity style={styles.profileOption}>
            <Text style={styles.profileOptionText}>Theme</Text>
            <ChevronRightIcon size={20} color="#94a3b8" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.profileOption}>
            <Text style={styles.profileOptionText}>About</Text>
            <ChevronRightIcon size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
      </SafeAreaView>
    </View>
  );
};

// Main App Component
export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationIndependentTree>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen 
              name="AddTask" 
              component={AddTaskScreen}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
            <Stack.Screen 
              name="TaskDetail" 
              component={TaskDetailScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen 
              name="Profile" 
              component={ProfileScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen 
              name="EditProfile" 
              component={EditProfileScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen 
              name="Settings" 
              component={SettingsScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen 
              name="Security" 
              component={SecurityScreen}
              options={{ animation: 'slide_from_right' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </NavigationIndependentTree>
    </SafeAreaProvider>
  );
}

// Calendar Styles
const calendarStyles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  dayLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
    width: 36,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  dayCell: {
    width: 36,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    borderRadius: 8,
  },
  dayCellSelected: {
    backgroundColor: '#6366f1',
  },
  dayCellEmpty: {
    backgroundColor: 'transparent',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  dayNumberSelected: {
    color: '#fff',
  },
  todayIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#6366f1',
  },
});

// Time Picker Styles
const timePickerStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  display: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 12,
  },
  timeText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#1e293b',
  },
  periodContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  periodActive: {
    backgroundColor: '#6366f1',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  periodTextActive: {
    color: '#fff',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 12,
    marginTop: 16,
  },
  listContainer: {
    gap: 8,
  },
  item: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  itemSelected: {
    backgroundColor: '#6366f1',
  },
  itemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  itemTextSelected: {
    color: '#fff',
  },
  confirmButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 24,
  },
  confirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

// Main Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  momentumSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  momentumLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    letterSpacing: 1,
    marginBottom: 8,
  },
  momentumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  momentumPercent: {
    fontSize: 48,
    fontWeight: '800',
    color: '#1e293b',
    lineHeight: 50,
  },
  momentumStatus: {
    marginBottom: 4,
  },
  momentumStatusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366f1',
  },
  momentumSubtext: {
    fontSize: 12,
    color: '#94a3b8',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
  },
  taskCountBadge: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  taskCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 13,
    color: '#94a3b8',
  },
  taskCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  taskContent: {
    flex: 1,
  },
  priorityBadge: {
    backgroundColor: '#fce7f3',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  priorityText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#ec4899',
    letterSpacing: 0.5,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 6,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  taskMetaText: {
    fontSize: 13,
    color: '#94a3b8',
  },
  taskMetaDot: {
    fontSize: 13,
    color: '#94a3b8',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366f1',
  },
  upcomingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  upcomingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  upcomingLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 0.5,
  },
  upcomingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  upcomingDesc: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
  },
  upcomingRow: {
    flexDirection: 'row',
    gap: 12,
  },
  upcomingCardSmall: {
    flex: 1,
  },
  upcomingTitleSmall: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  upcomingTime: {
    fontSize: 13,
    color: '#64748b',
  },
  scheduleButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#e2e8f0',
  },
  scheduleButtonFull: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#e2e8f0',
    marginTop: 8,
  },
  scheduleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366f1',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navIconActive: {
    backgroundColor: '#eef2ff',
    padding: 8,
    borderRadius: 12,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
  },
  navLabelActive: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6366f1',
  },
  
  // Task Detail Screen Styles
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  detailHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  moreButton: {
    padding: 8,
    marginRight: -8,
  },
  detailContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  priorityTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  priorityTagText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  detailTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
    lineHeight: 36,
    marginBottom: 16,
  },
  detailMetaRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 24,
  },
  detailMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailMetaText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366f1',
  },
  scopeSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 1,
    marginBottom: 12,
  },
  scopeText: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 24,
  },
  projectImageContainer: {
    marginBottom: 24,
  },
  projectImagePlaceholder: {
    height: 200,
    backgroundColor: '#1e293b',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderInner: {
    width: 80,
    height: 80,
    backgroundColor: '#334155',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderCircle: {
    width: 24,
    height: 24,
    backgroundColor: '#64748b',
    borderRadius: 12,
  },
  roadmapSection: {
    marginBottom: 24,
  },
  roadmapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366f1',
  },
  noSubtasksText: {
    fontSize: 14,
    color: '#94a3b8',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  subtasksList: {
    gap: 12,
  },
  subtaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxUnchecked: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cbd5e1',
  },
  checkboxChecked: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtaskText: {
    flex: 1,
    fontSize: 15,
    color: '#1e293b',
    fontWeight: '500',
  },
  subtaskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  subtaskIcon: {
    marginLeft: 'auto',
  },
  addSubtaskContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    paddingVertical: 8,
  },
  addSubtaskInput: {
    flex: 1,
    fontSize: 15,
    color: '#6366f1',
    fontWeight: '500',
  },
  collaboratorsSection: {
    marginBottom: 24,
  },
  collaboratorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  collaboratorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
  },
  addCollaboratorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -12,
    borderWidth: 2,
    borderColor: '#fff',
  },
  noCollaboratorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  noCollaboratorsText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  addCollaboratorButtonSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailBottomActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 40,
    backgroundColor: '#f8fafc',
    gap: 12,
  },
  markCompleteButton: {
    flex: 1,
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: 'center',
  },
  markCompleteButtonActive: {
    backgroundColor: '#10b981',
  },
  markCompleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  markCompleteButtonTextActive: {
    color: '#fff',
  },
  deleteButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Add Task Screen Styles
  addTaskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1e293b',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366f1',
  },
  addTaskContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  creationHeader: {
    marginBottom: 32,
  },
  creationLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#a5b4fc',
    letterSpacing: 1,
    marginBottom: 8,
  },
  creationTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1e293b',
    lineHeight: 38,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 1,
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1e293b',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  categoryButtonActive: {
    backgroundColor: '#6366f1',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  categoryButtonTextActive: {
    color: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: 0.5,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  calendarMonth: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
  },
  timeSelectorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  intensityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  intensityOptionSelected: {
    backgroundColor: '#eef2ff',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: '#6366f1',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#6366f1',
  },
  intensityText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#475569',
  },
  intensityTextSelected: {
    color: '#6366f1',
    fontWeight: '600',
  },
  intensityIcon: {
    marginLeft: 'auto',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 40,
    backgroundColor: '#f8fafc',
  },
  cancelButton: {
    fontSize: 16,
    fontWeight: '500',
    color: '#64748b',
  },
  saveTaskButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
  },
  saveTaskButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  
  // Profile Screen Styles
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  profileTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  profileContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileAvatarContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  profileAvatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#64748b',
  },
  profileMenu: {
    marginBottom: 24,
  },
  profileSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 1,
    marginBottom: 12,
  },
  profileOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  profileOptionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1e293b',
  },
});