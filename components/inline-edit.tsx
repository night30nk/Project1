"use client"

import React from "react"

import { useState, useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Check, X } from "lucide-react"

interface InlineEditProps {
  value: string
  onSave: (value: string) => void
  onCancel: () => void
  placeholder?: string
  className?: string
}

export function InlineEdit({ value, onSave, onCancel, placeholder, className }: InlineEditProps) {
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      if (editValue.trim()) onSave(editValue.trim())
    } else if (e.key === "Escape") {
      onCancel()
    }
  }

  return (
    <div className={`flex items-center gap-2 ${className || ""}`}>
      <Input
        ref={inputRef}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="h-8 text-sm"
      />
      <Button
        size="icon"
        variant="ghost"
        className="h-7 w-7 shrink-0"
        onClick={() => editValue.trim() && onSave(editValue.trim())}
      >
        <Check className="h-4 w-4 text-accent" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="h-7 w-7 shrink-0"
        onClick={onCancel}
      >
        <X className="h-4 w-4 text-muted-foreground" />
      </Button>
    </div>
  )
}
