import { invoke } from '@tauri-apps/api/core'
import type { Note, NoteMeta } from '@/types/note'

export function listNotes(): Promise<NoteMeta[]> {
  return invoke('list_notes')
}

export function readNote(noteId: string): Promise<Note> {
  return invoke('read_note', { noteId })
}

export function saveNote(note: Note): Promise<NoteMeta> {
  return invoke('save_note', { note })
}

export function createNote(): Promise<Note> {
  return invoke('create_note')
}

export function deleteNote(noteId: string): Promise<void> {
  return invoke('delete_note', { noteId })
}
