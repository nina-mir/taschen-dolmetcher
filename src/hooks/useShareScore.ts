import { useState } from 'react'

export const GAME_URL = 'https://taschendolmetscher.org/'

/** The one share message used by every share button. */
export function scoreMessage(correct: number, total: number): string {
  return `I scored ${correct} of ${total} questions right in Taschen-Dolmetscher, a game built on a WW2 German-Russian phrasebook.\n${GAME_URL}`
}

/**
 * Shares text: the phone's share sheet where there is one, otherwise the
 * clipboard. Returns true when it copied to the clipboard, so the caller
 * can say "Copied".
 */
export async function shareText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ title: 'Taschen-Dolmetscher', text })
      return false
    }
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // user cancelled share or clipboard was unavailable
    return false
  }
}

export function useShareScore(correct: number, total: number) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    if (await shareText(scoreMessage(correct, total))) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return { handleShare, copied }
}
