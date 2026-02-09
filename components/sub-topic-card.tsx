"use client"

import React from "react"

import { useState, useCallback } from "react"
import { useSheetStore } from "@/lib/store"
import type { SubTopic } from "@/lib/types"
import { InlineEdit } from "./inline-edit"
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
} from "lucide-react"

interface SubTopicCardProps {
  subTopic: SubTopic
  index: number
  dragHandleProps?: {
    onDragStart: (e: React.DragEvent) => void
    onDragEnd: (e: React.DragEvent) => void
    draggable: boolean
  }
  onDragOver?: (e: React.DragEvent) => void
  onDrop?: (e: React.DragEvent) => void
}

export function SubTopicCard({
  subTopic,
  index,
  dragHandleProps,
  onDragOver,
  onDrop,
}: SubTopicCardProps) {
  const { questions, editSubTopic, deleteSubTopic, reorderQuestions } = useSheetStore()
  const [isExpanded, setIsExpanded] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [showAddQuestion, setShowAddQuestion] = useState(false)
  const [draggedQuestionIndex, setDraggedQuestionIndex] = useState<number | null>(null)

  const subTopicQuestions = subTopic.questions
    .map((qId) => questions.find((q) => q.id === qId))
    .filter(Boolean)

  const completedCount = subTopicQuestions.filter((q) => q?.isCompleted).length
  const totalCount = subTopicQuestions.length

  const handleQuestionDragStart = useCallback(
    (questionIndex: number) => (e: React.DragEvent) => {
      setDraggedQuestionIndex(questionIndex)
      e.dataTransfer.effectAllowed = "move"
      e.dataTransfer.setData("text/plain", `question-${questionIndex}`)
      e.stopPropagation()
    },
    []
  )

  const handleQuestionDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleQuestionDrop = useCallback(
    (targetIndex: number) => (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (draggedQuestionIndex !== null && draggedQuestionIndex !== targetIndex) {
        reorderQuestions("subtopic", subTopic.id, draggedQuestionIndex, targetIndex)
      }
      setDraggedQuestionIndex(null)
    },
    [draggedQuestionIndex, reorderQuestions, subTopic.id]
  )

  return (
    <div
      className="rounded-lg border border-border bg-card/50"
      onDragOver={onDragOver}
      onDrop={onDrop}
      data-index={index}
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <div
          className="cursor-grab opacity-60 hover:opacity-100 transition-opacity"
          {...dragHandleProps}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </button>

        {isEditing ? (
          <InlineEdit
            value={subTopic.name}
            onSave={(v) => {
              editSubTopic(subTopic.id, v)
              setIsEditing(false)
            }}
            onCancel={() => setIsEditing(false)}
            className="flex-1"
          />
        ) : (
          <div
            className="flex flex-1 items-center gap-2 cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <span className="text-sm font-medium text-foreground">{subTopic.name}</span>
            <span className="text-xs text-muted-foreground">
              ({completedCount}/{totalCount})
            </span>
          </div>
        )}

        {/* Progress bar */}
        {totalCount > 0 && (
          <div className="hidden sm:block w-20 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>
        )}

        <div className="flex items-center gap-0.5">
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6"
            onClick={() => {
              setIsExpanded(true)
              setShowAddQuestion(true)
            }}
          >
            <Plus className="h-3 w-3" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 text-destructive hover:text-destructive"
            onClick={() => deleteSubTopic(subTopic.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="flex flex-col gap-0.5 px-3 pb-3 pl-10">
          {subTopicQuestions.map((q, qIndex) =>
            q ? (
              <QuestionItem
                key={q.id}
                question={q}
                index={qIndex}
                dragHandleProps={{
                  onDragStart: handleQuestionDragStart(qIndex),
                  onDragEnd: () => setDraggedQuestionIndex(null),
                  draggable: true,
                }}
                onDragOver={handleQuestionDragOver}
                onDrop={handleQuestionDrop(qIndex)}
              />
            ) : null
          )}

          {showAddQuestion && (
            <AddQuestionForm
              topicName={subTopic.topicName}
              subTopicName={subTopic.name}
              onClose={() => setShowAddQuestion(false)}
            />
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
      )}
    </div>
  )
}
