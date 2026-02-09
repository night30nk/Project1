import { create } from "zustand"
import type { Topic, SubTopic, Question } from "./types"

function generateId() {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36)
}

interface SheetStore {
  topics: Topic[]
  subTopics: SubTopic[]
  questions: Question[]
  searchQuery: string
  isLoading: boolean

  setSearchQuery: (query: string) => void
  loadFromApi: () => Promise<void>

  // Topic CRUD
  addTopic: (name: string) => void
  editTopic: (id: string, name: string) => void
  deleteTopic: (id: string) => void
  reorderTopics: (fromIndex: number, toIndex: number) => void

  // SubTopic CRUD
  addSubTopic: (topicId: string, name: string) => void
  editSubTopic: (id: string, name: string) => void
  deleteSubTopic: (id: string) => void
  reorderSubTopics: (topicId: string, fromIndex: number, toIndex: number) => void

  // Question CRUD
  addQuestion: (question: Omit<Question, "id" | "isCompleted">) => void
  editQuestion: (id: string, updates: Partial<Question>) => void
  deleteQuestion: (id: string) => void
  toggleQuestion: (id: string) => void
  reorderQuestions: (parentType: "topic" | "subtopic", parentId: string, fromIndex: number, toIndex: number) => void
}

interface ApiQuestion {
  _id: string
  title: string
  difficulty: string
  topicTags?: string[]
  link?: string
}

interface ApiTopicData {
  subTopics?: Record<string, ApiQuestion[]>
  questions?: ApiQuestion[]
}

interface ApiSheetData {
  sheet: {
    config: {
      topicOrder: string[]
      subTopicOrder: Record<string, string[]>
    }
    data: Record<string, ApiTopicData>
  }
}

export const useSheetStore = create<SheetStore>((set, get) => ({
  topics: [],
  subTopics: [],
  questions: [],
  searchQuery: "",
  isLoading: true,

  setSearchQuery: (query) => set({ searchQuery: query }),

  loadFromApi: async () => {
    set({ isLoading: true })
    try {
      const res = await fetch(
        "https://node.codolio.com/api/question-tracker/v1/sheet/public/get-sheet-by-slug/striver-sde-sheet"
      )
      const json: { data: ApiSheetData } = await res.json()
      const sheetData = json.data.sheet
      const topicOrder = sheetData.config.topicOrder
      const subTopicOrderConfig = sheetData.config.subTopicOrder || {}
      const data = sheetData.data

      const topics: Topic[] = []
      const subTopics: SubTopic[] = []
      const questions: Question[] = []

      for (const topicName of topicOrder) {
        const topicId = generateId()
        const topicData = data[topicName]
        const topicQuestionIds: string[] = []
        const topicSubTopicIds: string[] = []

        if (topicData) {
          // Process sub-topics
          if (topicData.subTopics) {
            const subTopicNames = subTopicOrderConfig[topicName] || Object.keys(topicData.subTopics)
            for (const stName of subTopicNames) {
              const stQuestions = topicData.subTopics[stName]
              if (!stQuestions) continue

              const stId = generateId()
              const stQuestionIds: string[] = []

              for (const q of stQuestions) {
                const qId = generateId()
                questions.push({
                  id: qId,
                  title: q.title,
                  difficulty: (q.difficulty as Question["difficulty"]) || "Medium",
                  link: q.link || "",
                  topic: topicName,
                  subTopic: stName,
                  isCompleted: false,
                })
                stQuestionIds.push(qId)
              }

              subTopics.push({
                id: stId,
                name: stName,
                topicName,
                questions: stQuestionIds,
              })
              topicSubTopicIds.push(stId)
            }
          }

          // Process direct questions (not in sub-topics)
          if (topicData.questions) {
            for (const q of topicData.questions) {
              const qId = generateId()
              questions.push({
                id: qId,
                title: q.title,
                difficulty: (q.difficulty as Question["difficulty"]) || "Medium",
                link: q.link || "",
                topic: topicName,
                isCompleted: false,
              })
              topicQuestionIds.push(qId)
            }
          }
        }

        topics.push({
          id: topicId,
          name: topicName,
          subTopics: topicSubTopicIds,
          questions: topicQuestionIds,
        })
      }

      set({ topics, subTopics, questions, isLoading: false })
    } catch (error) {
      console.error("Failed to load sheet data:", error)
      set({ isLoading: false })
    }
  },

  // Topic CRUD
  addTopic: (name) => {
    const id = generateId()
    set((state) => ({
      topics: [...state.topics, { id, name, subTopics: [], questions: [] }],
    }))
  },

  editTopic: (id, name) => {
    set((state) => ({
      topics: state.topics.map((t) => (t.id === id ? { ...t, name } : t)),
      subTopics: state.subTopics.map((st) => {
        const topic = state.topics.find((t) => t.id === id)
        if (topic && st.topicName === topic.name) {
          return { ...st, topicName: name }
        }
        return st
      }),
      questions: state.questions.map((q) => {
        const topic = state.topics.find((t) => t.id === id)
        if (topic && q.topic === topic.name) {
          return { ...q, topic: name }
        }
        return q
      }),
    }))
  },

  deleteTopic: (id) => {
    set((state) => {
      const topic = state.topics.find((t) => t.id === id)
      if (!topic) return state

      const stIdsToRemove = new Set(topic.subTopics)
      const qIdsInSubTopics = state.subTopics
        .filter((st) => stIdsToRemove.has(st.id))
        .flatMap((st) => st.questions)
      const allQIdsToRemove = new Set([...topic.questions, ...qIdsInSubTopics])

      return {
        topics: state.topics.filter((t) => t.id !== id),
        subTopics: state.subTopics.filter((st) => !stIdsToRemove.has(st.id)),
        questions: state.questions.filter((q) => !allQIdsToRemove.has(q.id)),
      }
    })
  },

  reorderTopics: (fromIndex, toIndex) => {
    set((state) => {
      const newTopics = [...state.topics]
      const [moved] = newTopics.splice(fromIndex, 1)
      newTopics.splice(toIndex, 0, moved)
      return { topics: newTopics }
    })
  },

  // SubTopic CRUD
  addSubTopic: (topicId, name) => {
    const stId = generateId()
    set((state) => {
      const topic = state.topics.find((t) => t.id === topicId)
      if (!topic) return state

      return {
        subTopics: [
          ...state.subTopics,
          { id: stId, name, topicName: topic.name, questions: [] },
        ],
        topics: state.topics.map((t) =>
          t.id === topicId ? { ...t, subTopics: [...t.subTopics, stId] } : t
        ),
      }
    })
  },

  editSubTopic: (id, name) => {
    set((state) => ({
      subTopics: state.subTopics.map((st) =>
        st.id === id ? { ...st, name } : st
      ),
      questions: state.questions.map((q) => {
        const st = state.subTopics.find((s) => s.id === id)
        if (st && q.subTopic === st.name && q.topic === st.topicName) {
          return { ...q, subTopic: name }
        }
        return q
      }),
    }))
  },

  deleteSubTopic: (id) => {
    set((state) => {
      const st = state.subTopics.find((s) => s.id === id)
      if (!st) return state

      const qIdsToRemove = new Set(st.questions)

      return {
        subTopics: state.subTopics.filter((s) => s.id !== id),
        topics: state.topics.map((t) => ({
          ...t,
          subTopics: t.subTopics.filter((stId) => stId !== id),
        })),
        questions: state.questions.filter((q) => !qIdsToRemove.has(q.id)),
      }
    })
  },

  reorderSubTopics: (topicId, fromIndex, toIndex) => {
    set((state) => ({
      topics: state.topics.map((t) => {
        if (t.id !== topicId) return t
        const newSubs = [...t.subTopics]
        const [moved] = newSubs.splice(fromIndex, 1)
        newSubs.splice(toIndex, 0, moved)
        return { ...t, subTopics: newSubs }
      }),
    }))
  },

  // Question CRUD
  addQuestion: (question) => {
    const qId = generateId()
    const newQ: Question = { ...question, id: qId, isCompleted: false }

    set((state) => {
      const newQuestions = [...state.questions, newQ]

      if (question.subTopic) {
        return {
          questions: newQuestions,
          subTopics: state.subTopics.map((st) =>
            st.topicName === question.topic && st.name === question.subTopic
              ? { ...st, questions: [...st.questions, qId] }
              : st
          ),
        }
      }

      return {
        questions: newQuestions,
        topics: state.topics.map((t) =>
          t.name === question.topic
            ? { ...t, questions: [...t.questions, qId] }
            : t
        ),
      }
    })
  },

  editQuestion: (id, updates) => {
    set((state) => ({
      questions: state.questions.map((q) =>
        q.id === id ? { ...q, ...updates } : q
      ),
    }))
  },

  deleteQuestion: (id) => {
    set((state) => ({
      questions: state.questions.filter((q) => q.id !== id),
      topics: state.topics.map((t) => ({
        ...t,
        questions: t.questions.filter((qId) => qId !== id),
      })),
      subTopics: state.subTopics.map((st) => ({
        ...st,
        questions: st.questions.filter((qId) => qId !== id),
      })),
    }))
  },

  toggleQuestion: (id) => {
    set((state) => ({
      questions: state.questions.map((q) =>
        q.id === id ? { ...q, isCompleted: !q.isCompleted } : q
      ),
    }))
  },

  reorderQuestions: (parentType, parentId, fromIndex, toIndex) => {
    set((state) => {
      if (parentType === "subtopic") {
        return {
          subTopics: state.subTopics.map((st) => {
            if (st.id !== parentId) return st
            const newQs = [...st.questions]
            const [moved] = newQs.splice(fromIndex, 1)
            newQs.splice(toIndex, 0, moved)
            return { ...st, questions: newQs }
          }),
        }
      }

      return {
        topics: state.topics.map((t) => {
          if (t.id !== parentId) return t
          const newQs = [...t.questions]
          const [moved] = newQs.splice(fromIndex, 1)
          newQs.splice(toIndex, 0, moved)
          return { ...t, questions: newQs }
        }),
      }
    })
  },
}))
