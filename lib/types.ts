export interface Question {
  id: string
  title: string
  difficulty: "Easy" | "Medium" | "Hard"
  link?: string
  topic: string
  subTopic?: string
  isCompleted: boolean
}

export interface SubTopic {
  id: string
  name: string
  topicName: string
  questions: string[] // question IDs
}

export interface Topic {
  id: string
  name: string
  subTopics: string[] // sub-topic IDs
  questions: string[] // question IDs that belong directly to topic (no sub-topic)
}

export interface SheetData {
  topics: Topic[]
  subTopics: SubTopic[]
  questions: Question[]
}
