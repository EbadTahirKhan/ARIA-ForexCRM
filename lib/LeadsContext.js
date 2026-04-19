'use client'
// lib/LeadsContext.js
// Single source of truth for leads across all pages.
// Persists to localStorage so adds/imports survive page navigation.

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { leads as SEED_LEADS } from './data'

const STORAGE_KEY = 'aria_crm_leads'

const LeadsContext = createContext(null)

export function LeadsProvider({ children }) {
  const [leads, setLeads]     = useState(SEED_LEADS)
  const [hydrated, setHydrated] = useState(false)

  // On mount: load from localStorage (if any), else use seed data
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLeads(parsed)
        }
      }
    } catch (_) {}
    setHydrated(true)
  }, [])

  // Persist to localStorage whenever leads change (after hydration)
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(leads))
    } catch (_) {}
  }, [leads, hydrated])

  const addLead = useCallback((lead) => {
    setLeads(prev => {
      // Prevent duplicate by phone
      const exists = prev.some(l => l.fullPhone === lead.fullPhone)
      if (exists) return prev
      return [lead, ...prev]
    })
  }, [])

  const addLeads = useCallback((newLeads) => {
    setLeads(prev => {
      const existingPhones = new Set(prev.map(l => l.fullPhone))
      const fresh = newLeads.filter(l => !existingPhones.has(l.fullPhone))
      return [...fresh, ...prev]
    })
  }, [])

  const updateLead = useCallback((id, patch) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, ...patch } : l))
  }, [])

  const resetToSeed = useCallback(() => {
    setLeads(SEED_LEADS)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return (
    <LeadsContext.Provider value={{ leads, addLead, addLeads, updateLead, resetToSeed, hydrated }}>
      {children}
    </LeadsContext.Provider>
  )
}

export function useLeads() {
  const ctx = useContext(LeadsContext)
  if (!ctx) throw new Error('useLeads must be used inside <LeadsProvider>')
  return ctx
}
