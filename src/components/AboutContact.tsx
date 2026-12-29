import { useEffect, useState } from 'react'
import { SITE, type Contact } from '../data/site'
import { l, t } from '../i18n'
import {
  IconArrowUp,
  IconCheck,
  IconClose,
  IconContact,
  IconCopy,
  IconDouyin,
  IconExternal,
  IconGithub,
  IconMail,
  IconQq,
} from '../icons'
import type { Lang } from '../types'

const ContactIcon = ({ icon }: { icon: Contact['icon'] }) => {
  const p = { width: 18, height: 18 }
  if (icon === 'github') return <IconGithub {...p} />
  if (icon === 'qq') return <IconQq {...p} />
  if (icon === 'douyin') return <IconDouyin {...p} />
  return <IconMail {...p} />
}

function ContactList({ lang, onShowQr }: { lang: Lang; onShowQr: (c: Contact) => void }) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copy = (c: Contact) => {
    navigator.clipboard?.writeText(c.value)
    setCopiedId(c.id)
    window.setTimeout(() => setCopiedId((cur) => (cur === c.id ? null : cur)), 1800)
    if (c.qr) onShowQr(c)
  }

  return (
    <div className="contact-list">
      {SITE.contacts.map((c) =>
        c.href && !c.qr ? (
          <a
            key={c.id}
            className="contact-item"
            href={c.href}
            target="_blank"
            rel="noreferrer"
          >
            <ContactIcon icon={c.icon} />
            <span className="contact-label">{l(lang, c.label)}</span>
            <span className="contact-val">{c.value}</span>
            <IconExternal width={14} height={14} className="contact-tail" />
          </a>
        ) : (
          <button key={c.id} type="button" className="contact-item" onClick={() => copy(c)}>
            <ContactIcon icon={c.icon} />
            <span className="contact-label">{l(lang, c.label)}</span>
            <span className="contact-val">{c.value}</span>
            {copiedId === c.id ? (
              <IconCheck width={14} height={14} className="contact-tail is-ok" />
            ) : (
              <IconCopy width={14} height={14} className="contact-tail" />
            )}
          </button>
        ),
      )}
    </div>
  )
}

export function AboutSection({
  lang,
  workCount,
  versionCount,
}: {
  lang: Lang
  workCount: number
  versionCount: number
}) {
  const [qrContact, setQrContact] = useState<Contact | null>(null)

  return (
    <footer id="about" className="about-wrap">
      <div className="about-box">
        <div className="about-avatar-ring">
          <img src={SITE.avatar} alt={SITE.author} width={112} height={112} loading="lazy" />
        </div>

        <div className="about-main">
          <h2 className="about-name">{SITE.author}</h2>
          <p className="about-bio">{l(lang, SITE.bio)}</p>
          <p className="about-stats">
            <span>
              <strong>{workCount}</strong> {t(lang, 'statWorks')}
            </span>
            <span aria-hidden>·</span>
            <span>
              <strong>{versionCount}</strong> {t(lang, 'statVersions')}
            </span>
            <span aria-hidden>·</span>
            <span>
              {t(lang, 'footer')}{' '}
              <a href={SITE.license.url} target="_blank" rel="noreferrer">
                {SITE.license.name}
              </a>
            </span>
          </p>
        </div>

        <div className="about-contacts">
          <ContactList lang={lang} onShowQr={setQrContact} />
        </div>
      </div>

      {qrContact?.qr && (
        <div className="qr-backdrop" onClick={() => setQrContact(null)}>
          <div className="qr-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="qr-head">
              <span>
                {l(lang, qrContact.label)} · {qrContact.value}
              </span>
              <button type="button" className="icon-btn" onClick={() => setQrContact(null)} aria-label={t(lang, 'close')}>
                <IconClose width={18} height={18} />
              </button>
            </div>
            <img src={qrContact.qr} alt={l(lang, qrContact.label)} className="qr-img" />
          </div>
        </div>
      )}
    </footer>
  )
}

export function FloatingContact({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false)
  const [showTop, setShowTop] = useState(false)
  const [qrContact, setQrContact] = useState<Contact | null>(null)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 480)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="fab-dock">
      {open && (
        <div className="fab-popover" role="dialog" aria-label={t(lang, 'contact')}>
          <div className="fab-head">
            <img src={SITE.avatar} alt="" width={28} height={28} />
            <strong>{SITE.author}</strong>
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label={t(lang, 'close')}>
              <IconClose width={16} height={16} />
            </button>
          </div>
          <ContactList
            lang={lang}
            onShowQr={(c) => {
              setOpen(false)
              setQrContact(c)
            }}
          />
        </div>
      )}

      <div className="fab-row">
        {showTop && (
          <button
            type="button"
            className="fab-btn fab-sub"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label={t(lang, 'backTop')}
            title={t(lang, 'backTop')}
          >
            <IconArrowUp width={18} height={18} />
          </button>
        )}
        <button
          type="button"
          className={`fab-btn ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <IconContact width={18} height={18} />
          <span>{t(lang, 'contact')}</span>
        </button>
      </div>

      {qrContact?.qr && (
        <div className="qr-backdrop" onClick={() => setQrContact(null)}>
          <div className="qr-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="qr-head">
              <span>
                {l(lang, qrContact.label)} · {qrContact.value}
              </span>
              <button type="button" className="icon-btn" onClick={() => setQrContact(null)} aria-label={t(lang, 'close')}>
                <IconClose width={18} height={18} />
              </button>
            </div>
            <img src={qrContact.qr} alt={l(lang, qrContact.label)} className="qr-img" />
          </div>
        </div>
      )}
    </div>
  )
}
