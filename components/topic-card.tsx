"use client"

import React from "react"

import { useState, useCallback, useMemo } from "react"
import { useSheetStore } from "@/lib/store"
import type { Topic } from "@/lib/types"
import { InlineEdit } from "./inline-edit"
import { SubTopicCard } from "./sub-topic-card"
import { QuestionItem } from "./question-item"
import { AddQuestionForm } from "./add-question-form"
import { Button } from "@/components/ui/button"
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  Pencil,
  Trash2,
  Plus,
  FolderPlus,
} from "lucide-react"

interface TopicCardProps {
  topic: Topic
  index: number
  dragHandleProps: {
    onDragStart: (e: React.DragEvent) => void
    onDragEnd: (e: React.DragEvent) => void
    draggable: boolean
  }
  onDragOver: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent) => void
}

export function TopicCard({
  topic,
  index,
  dragHandleProps,
  onDragOver,
  onDrop,
}: TopicCardProps) {
  const {
    subTopics,
    questions,
    editTopic,
    deleteTopic,
    addSubTopic,
    reorderSubTopics,
    reorderQuestions,
  } = useSheetStore()

  const [isExpanded, setIsExpanded] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [showAddSubTopic, setShowAddSubTopic] = useState(false)
  const [showAddQuestion, setShowAddQuestion] = useState(false)
  const [draggedSubIndex, setDraggedSubIndex] = useState<number | null>(null)
  const [draggedQIndex, setDraggedQIndex] = useState<number | null>(null)

  const topicSubTopics = useMemo(
    () =>
      topic.subTopics
        .map((stId) => subTopics.find((st) => st.id === stId))
        .filter(Boolean),
    [topic.subTopics, subTopics]
  )

  const topicDirectQuestions = useMemo(
    () =>
      topic.questions
        .map((qId) => questions.find((q) => q.id === qId))
        .filter(Boolean),
    [topic.questions, questions]
  )

  // Total questions count including sub-topic questions
  const allQuestionIds = useMemo(() => {
    const stQuestionIds = topicSubTopics.flatMap((st) => st?.questions || [])
    return [...topic.questions, ...stQuestionIds]
  }, [topic.questions, topicSubTopics])

  const totalCount = allQuestionIds.length
  const completedCount = allQuestionIds.filter(
    (qId) => questions.find((q) => q.id === qId)?.isCompleted
  ).length
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  // Sub-topic drag handlers
  const handleSubDragStart = useCallback(
    (subIndex: number) => (e: React.DragEvent) => {
      setDraggedSubIndex(subIndex)
      e.dataTransfer.effectAllowed = "move"
      e.dataTransfer.setData("text/plain", `subtopic-${subIndex}`)
      e.stopPropagation()
    },
    []
  )

  const handleSubDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleSubDrop = useCallback(
    (targetIndex: number) => (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (draggedSubIndex !== null && draggedSubIndex !== targetIndex) {
        reorderSubTopics(topic.id, draggedSubIndex, targetIndex)
      }
      setDraggedSubIndex(null)
    },
    [draggedSubIndex, reorderSubTopics, topic.id]
  )

  // Direct question drag handlers
  const handleQDragStart = useCallback(
    (qIndex: number) => (e: React.DragEvent) => {
      setDraggedQIndex(qIndex)
      e.dataTransfer.effectAllowed = "move"
      e.dataTransfer.setData("text/plain", `topicq-${qIndex}`)
      e.stopPropagation()
    },
    []
  )

  const handleQDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleQDrop = useCallback(
    (targetIndex: number) => (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (draggedQIndex !== null && draggedQIndex !== targetIndex) {
        reorderQuestions("topic", topic.id, draggedQIndex, targetIndex)
      }
      setDraggedQIndex(null)
    },
    [draggedQIndex, reorderQuestions, topic.id]
  )

  return (
    <div
      className="rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
      onDragOver={onDragOver}
      onDrop={onDrop}
      data-index={index}
    >
      {/* Topic Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div
          className="cursor-grab opacity-60 hover:opacity-100 transition-opacity"
          {...dragHandleProps}
        >
          <GripVertical className="h-5 w-5 text-muted-foreground" />
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
        >
          {isExpanded ? (
            <ChevronDown className="h-5 w-5" />
          ) : (
            <ChevronRight className="h-5 w-5" />
          )}
        </button>

        {isEditing ? (
          <InlineEdit
            value={topic.name}
            onSave={(v) => {
              editTopic(topic.id, v)
              setIsEditing(false)
            }}
            onCancel={() => setIsEditing(false)}
            className="flex-1"
          />
        ) : (
          <div
            className="flex flex-1 items-center gap-3 cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <h3 className="font-semibold text-foreground text-balance">{topic.name}</h3>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {completedCount}/{totalCount}
            </span>
          </div>
        )}

        {/* Progress */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground tabular-nums w-10 text-right">
            {Math.round(progressPercent)}%
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5 shrink-0">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={() => setIsEditing(true)}
            title="Edit topic"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={() => deleteTopic(topic.id)}
            title="Delete topic"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="flex flex-col gap-2 px-4 pb-4 pl-12">
          {/* Sub-topics */}
          {topicSubTopics.map((st, stIndex) =>
            st ? (
              <SubTopicCard
                key={st.id}
                subTopic={st}
                index={stIndex}
                dragHandleProps={{
                  onDragStart: handleSubDragStart(stIndex),
                  onDragEnd: () => setDraggedSubIndex(null),
                  draggable: true,
                }}
                onDragOver={handleSubDragOver}
                onDrop={handleSubDrop(stIndex)}
              />
            ) : null
          )}

          {/* Direct questions */}
          {topicDirectQuestions.length > 0 && (
            <div className="flex flex-col gap-0.5">
              {topicDirectQuestions.map((q, qIndex) =>
                q ? (
                  <QuestionItem
                    key={q.id}
                    question={q}
                    index={qIndex}
                    dragHandleProps={{
                      onDragStart: handleQDragStart(qIndex),
                      onDragEnd: () => setDraggedQIndex(null),
                      draggable: true,
                    }}
                    onDragOver={handleQDragOver}
                    onDrop={handleQDrop(qIndex)}
                  />
                ) : null
              )}
            </div>
          )}

          {/* Add sub-topic form */}
          {showAddSubTopic && (
            <InlineEdit
              value=""
              onSave={(v) => {
                addSubTopic(topic.id, v)
                setShowAddSubTopic(false)
              }}
              onCancel={() => setShowAddSubTopic(false)}
              placeholder="New sub-topic name..."
              className="max-w-sm"
            />
          )}

          {/* Add question form */}
          {showAddQuestion && (
            <AddQuestionForm
              topicName={topic.name}
              onClose={() => setShowAddQuestion(false)}
            />
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-2 pt-1">
            {!showAddSubTopic && (
              <button
                onClick={() => setShowAddSubTopic(true)}
                className="flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <FolderPlus className="h-3 w-3" />
                Add sub-topic
              </button>
            )}
            {!showAddQuestion && (
              <button
                onClick={() => setShowAddQuestion(true)}
                className="flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Plus className="h-3 w-3" />
                Add question
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
