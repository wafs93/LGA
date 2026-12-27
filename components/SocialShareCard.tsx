'use client'
import { useState } from 'react'
import { SITE } from '@/lib/site'

export default function SocialShareCard({ path, name, text }: { path: string; name: string; text: string }) {
  const [copied, setCopied] = useState('')
  const url = SITE + path
  const card = `/card${path.replace('/state', '')}.png`
  const e = encodeURIComponent
  return (
    <div className="card share">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={card} alt={`Share card: ${text}`} width={1200} height={630} loading="lazy" />
      <div>
        <h3>Share {name}</h3>
        <div className="buttons">
          <a href={`https://wa.me/?text=${e(`${text} ${url}`)}`}>WhatsApp</a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${e(url)}`}>Facebook</a>
          <a href={`https://x.com/intent/post?text=${e(text)}&url=${e(url)}`}>X</a>
          <button type="button" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied('Link copied'), () => setCopied(url))}>Copy link</button>
          <a href={card} download={`naijatrack-${path.split('/').slice(2).join('-')}.png`}>Download card</a>
        </div>
        <p className="muted small" role="status">{copied}</p>
      </div>
    </div>
  )
}
