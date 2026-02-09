"use client"

import React from "react"

import { useState } from "react"
import { useSheetStore } from "@/lib/store"
import type { Question } from "@/lib/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

interface AddQuestionFormProps {
  topicName: string
  subTopicName?: string
  onClose: () => void
}

export function AddQuestionForm({ topicName, subTopicName, onClose }: AddQuestionFormProps) {
  const { addQuestion } = useSheetStore()
  const [title, setTitle] = useState("")
  const [difficulty, setDifficulty] = useState<Question["difficulty"]>("Medium")
  const [link, setLink] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    addQuestion({
      title: title.trim(),
      difficulty,
      link: link.trim() || undefined,
      topic: topicName,
      subTopic: subTopicName,
    })

    setTitle("")
    setLink("")
    onClose()
  }

  const difficultyOptions: Question["difficulty"][] = ["Easy", "Medium", "Hard"]
  const difficultyColors: Record<string, string> = {
    Easy: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Medium: "bg-amber-100 text-amber-800 border-amber-200",
    Hard: "bg-red-100 text-red-800 border-red-200",
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 p-3">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Question title"
        className="h-8 text-sm"
        autoFocus
      />
      <div className="flex items-center gap-2">
        <Input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="Link (optional)"
          className="h-8 text-sm flex-1"
        />
        <div className="flex gap-1">
          {difficultyOptions.map((d) => (
            <button
              key={d}
              type="button"
              className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                difficulty === d
                  ? difficultyColors[d]
                  : "border-border bg-muted text-muted-foreground hover:bg-secondary"
              }`}
              onClick={() => setDifficulty(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose} className="h-7 text-xs">
          Cancel
        </Button>
        <Button type="submit" size="sm" className="h-7 text-xs" disabled={!title.trim()}>
          <Plus className="mr-1 h-3 w-3" />
          Add
        </Button>
      </div>
    </form>
  )
}
