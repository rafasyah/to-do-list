import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'todos'

export const getTodos = async (): Promise<string[]> => {
  const data = await AsyncStorage.getItem(KEY)
  return data ? JSON.parse(data) : []
}

export const saveTodos = async (todos: string[]) => {
  await AsyncStorage.setItem(KEY, JSON.stringify(todos))
}