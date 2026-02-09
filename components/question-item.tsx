"use client"

import React from "react"

import { useState } from "react"
import { useSheetStore } from "@/lib/store"
import type { Question } from "@/lib/types"
import { InlineEdit } from "./inline-edit"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  GripVertical,
  Pencil,
  Trash2,
  ExternalLink,
} from "lucide-react"

interface QuestionItemProps {
  question: Question
  index: number
  dragHandleProps?: {
    onDragStart: (e: React.DragEvent) => void
    onDragEnd: (e: React.DragEvent) => void
    draggable: boolean
  }
  onDragOver?: (e: React.DragEvent) => void
  onDrop?: (e: React.DragEvent) => void
}

const difficultyColors: Record<string, string> = {
  Easy: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Medium: "bg-amber-100 text-amber-800 border-amber-200",
  Hard: "bg-red-100 text-red-800 border-red-200",
}

export function QuestionItem({
  question,
  index,
  dragHandleProps,
  onDragOver,
  onDrop,
}: QuestionItemProps) {
  const { editQuestion, deleteQuestion, toggleQuestion } = useSheetStore()
  const [isEditing, setIsEditing] = useState(false)
  const [editField, setEditField] = useState<"title" | "link" | null>(null)

  if (isEditing) {
    return (
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground w-12">Title</span>
          <InlineEdit
            value={question.title}
            onSave={(v) => {
              editQuestion(question.id, { title: v })
              setEditField(null)
              if (!editField || editField === "title") setIsEditing(false)
            }}
            onCancel={() => {
              setEditField(null)
              setIsEditing(false)
            }}
            className="flex-1"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground w-12">Link</span>
          <InlineEdit
            value={question.link || ""}
            onSave={(v) => {
              editQuestion(question.id, { link: v })
              setIsEditing(false)
            }}
            onCancel={() => setIsEditing(false)}
            placeholder="https://..."
            className="flex-1"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground w-12">Level</span>
          <div className="flex gap-1">
            {(["Easy", "Medium", "Hard"] as const).map((d) => (
              <button
                key={d}
                className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                  question.difficulty === d
                    ? difficultyColors[d]
                    : "border-border bg-muted text-muted-foreground hover:bg-secondary"
                }`}
                onClick={() => editQuestion(question.id, { difficulty: d })}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="group flex items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-border hover:bg-muted/50"
      onDragOver={onDragOver}
      onDrop={onDrop}
      data-index={index}
    >
      <div
        className="cursor-grab opacity-0 group-hover:opacity-100 transition-opacity"
        {...dragHandleProps}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      <Checkbox
        checked={question.isCompleted}
        onCheckedChange={() => toggleQuestion(question.id)}
        className="shrink-0"
      />

      <span className="mr-1 text-xs text-muted-foreground font-mono tabular-nums min-w-[1.5rem]">
        {index + 1}.
      </span>

      <span
        className={`flex-1 text-sm leading-relaxed ${
          question.isCompleted ? "line-through text-muted-foreground" : "text-foreground"
        }`}
      >
        {question.title}
      </span>

      <Badge
        variant="outline"
        className={`shrink-0 text-[10px] font-medium border ${difficultyColors[question.difficulty]}`}
      >
        {question.difficulty}
      </Badge>

      {question.link && (
        <a
          href={question.link}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-primary hover:text-primary/80 transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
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
          onClick={() => deleteQuestion(question.id)}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  )
}
