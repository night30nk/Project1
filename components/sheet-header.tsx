"use client"

import { useSheetStore } from "@/lib/store"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, BookOpen } from "lucide-react"
import { useState } from "react"
import { InlineEdit } from "./inline-edit"

export function SheetHeader() {
  const { topics, questions, searchQuery, setSearchQuery, addTopic } = useSheetStore()
  const [showAddTopic, setShowAddTopic] = useState(false)

  const totalQuestions = questions.length
  const completedQuestions = questions.filter((q) => q.isCompleted).length
  const overallPercent = totalQuestions > 0 ? Math.round((completedQuestions / totalQuestions) * 100) : 0

  return (
    <header className="flex flex-col gap-6">
      {/* Title row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground text-balance">
              Striver SDE Sheet
            </h1>
            <p className="text-sm text-muted-foreground">
              {topics.length} topics, {totalQuestions} questions
            </p>
          </div>
        </div>

        {/* Overall progress */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end gap-1">
            <span className="text-xs font-medium text-muted-foreground">
              {completedQuestions}/{totalQuestions} completed
            </span>
            <div className="w-40 h-2.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
          <span className="text-lg font-bold text-accent tabular-nums">{overallPercent}%</span>
        </div>
      </div>

      {/* Search and actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics, sub-topics, or questions..."
            className="pl-9 h-9"
          />
        </div>

        {showAddTopic ? (
          <InlineEdit
            value=""
            onSave={(v) => {
              addTopic(v)
              setShowAddTopic(false)
            }}
            onCancel={() => setShowAddTopic(false)}
            placeholder="New topic name..."
            className="w-full sm:w-auto"
          />
        ) : (
          <Button
            onClick={() => setShowAddTopic(true)}
            size="sm"
            className="h-9 shrink-0"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add Topic
          </Button>
        )}
      </div>
    </header>
  )
}
