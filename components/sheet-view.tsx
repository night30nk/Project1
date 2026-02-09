"use client"

import React from "react"

import { useEffect, useState, useCallback, useMemo } from "react"
import { useSheetStore } from "@/lib/store"
import { SheetHeader } from "./sheet-header"
import { TopicCard } from "./topic-card"
import { Skeleton } from "@/components/ui/skeleton"

export function SheetView() {
  const {
    topics,
    subTopics,
    questions,
    searchQuery,
    isLoading,
    loadFromApi,
    reorderTopics,
  } = useSheetStore()

  const [draggedTopicIndex, setDraggedTopicIndex] = useState<number | null>(null)

  useEffect(() => {
    loadFromApi()
  }, [loadFromApi])

  // Filter topics based on search query
  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return topics

    const q = searchQuery.toLowerCase()
    return topics.filter((topic) => {
      // Match topic name
      if (topic.name.toLowerCase().includes(q)) return true

      // Match sub-topic names
      const topicSubs = topic.subTopics
        .map((stId) => subTopics.find((st) => st.id === stId))
        .filter(Boolean)
      if (topicSubs.some((st) => st?.name.toLowerCase().includes(q))) return true

      // Match question titles
      const allQIds = [
        ...topic.questions,
        ...topicSubs.flatMap((st) => st?.questions || []),
      ]
      const topicQuestions = allQIds
        .map((qId) => questions.find((qItem) => qItem.id === qId))
        .filter(Boolean)
      if (topicQuestions.some((qItem) => qItem?.title.toLowerCase().includes(q))) return true

      return false
    })
  }, [topics, subTopics, questions, searchQuery])

  const handleTopicDragStart = useCallback(
    (topicIndex: number) => (e: React.DragEvent) => {
      setDraggedTopicIndex(topicIndex)
      e.dataTransfer.effectAllowed = "move"
      e.dataTransfer.setData("text/plain", `topic-${topicIndex}`)
    },
    []
  )

  const handleTopicDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const handleTopicDrop = useCallback(
    (targetIndex: number) => (e: React.DragEvent) => {
      e.preventDefault()
      if (draggedTopicIndex !== null && draggedTopicIndex !== targetIndex) {
        reorderTopics(draggedTopicIndex, targetIndex)
      }
      setDraggedTopicIndex(null)
    },
    [draggedTopicIndex, reorderTopics]
  )

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <SheetHeader />

      {filteredTopics.length === 0 && searchQuery.trim() ? (
        <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
          <p className="text-lg font-medium text-muted-foreground">No results found</p>
          <p className="text-sm text-muted-foreground">
            {'Try a different search term.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredTopics.map((topic, index) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              index={index}
              dragHandleProps={{
                onDragStart: handleTopicDragStart(index),
                onDragEnd: () => setDraggedTopicIndex(null),
                draggable: true,
              }}
              onDragOver={handleTopicDragOver}
              onDrop={handleTopicDrop(index)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
