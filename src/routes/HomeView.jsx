import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EDICOES, DIARIO, getEditionCopy, getEditionKiez, getEditionKiezes, getEditionSeriesLabel, normalizeEmail, parseEditionDate, setCookie } from '../lib/site'
import '../indice.css'

function SubscribeForm() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    const normalizedEmail = normalizeEmail(email)
    if (!normalizedEmail) return
    setStatus('loading')

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
      })

      if (response.ok) {
        setCookie('nb_email', normalizedEmail)
        setStatus('ok')
        setEmail('')
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="subscribe-box">
      <p className="subscribe-label">{t('subscribe.label')}</p>
      {status === 'ok' ? (
        <p className="subscribe-success">{t('subscribe.success')}</p>
      ) : (
        <form className="subscribe-form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder={t('subscribe.placeholder')}
            value={email}
            onChange={event => setEmail(normalizeEmail(event.target.value))}
            className="subscribe-input"
            required
          />
          <button type="submit" className="subscribe-btn" disabled={status === 'loading'}>
            {status === 'loading' ? '...' : t('subscribe.submit')}
          </button>
        </form>
      )}
      {status === 'error' && (
        <p className="subscribe-error">{t('subscribe.error')}</p>
      )}
    </div>
  )
}

function numericDate(dateString) {
  const d = parseEditionDate(dateString)
  if (!d) return dateString
  const pad = n => String(n).padStart(2, '0')
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`
}

export default function HomeView({ setView, setEdicaoAtiva }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [selectedKiez, setSelectedKiez] = useState('all')
  const [kiezMenuOpen, setKiezMenuOpen] = useState(false)
  const kiezMenuRef = useRef(null)
  const kiezes = getEditionKiezes(EDICOES)

  useEffect(() => {
    function handlePointerDown(event) {
      if (kiezMenuRef.current && !kiezMenuRef.current.contains(event.target)) setKiezMenuOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [])

  const q = query.trim().toLowerCase()
  const filtered = EDICOES.filter(edicao => {
    const copy = getEditionCopy(edicao, t)
    const matchesKiez = selectedKiez === 'all' || getEditionKiez(copy.bairro) === selectedKiez
    return matchesKiez && (!q ||
      copy.titulo.toLowerCase().includes(q) ||
      (copy.teaser || '').toLowerCase().includes(q) ||
      (copy.bairro || '').toLowerCase().includes(q))
  })

  function open(edicao) {
    setEdicaoAtiva(edicao)
    setView('edicao')
    window.scrollTo(0, 0)
  }

  return (
    <div className="arquivo-view">
      <header className="arquivo-header">
        <h1 className="arquivo-title">{t('archive.titleStart')} <em>{t('archive.titleEnd')}</em>.</h1>
        <div className="arquivo-side">
          <p className="arquivo-kicker">{t('archive.kicker')}</p>
          <p className="arquivo-lede">{t('archive.lede')}</p>
          <dl className="arquivo-stats">
            <div><dt>{EDICOES.length}</dt><dd>{t('archive.statEditions')}</dd></div>
            <div><dt>{DIARIO.length}</dt><dd>{t('archive.statNotes')}</dd></div>
            <div><dt>1</dt><dd>{t('archive.statDog')}</dd></div>
          </dl>
          <SubscribeForm />
        </div>
      </header>

      <div className="arquivo-tools">
        <input
          className="arquivo-search"
          type="search"
          placeholder={t('home.searchPlaceholder')}
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        <div className="arquivo-kiez" ref={kiezMenuRef}>
          <button
            type="button"
            className={`arquivo-kiez-trigger${selectedKiez !== 'all' ? ' active' : ''}`}
            onClick={() => setKiezMenuOpen(v => !v)}
            aria-haspopup="menu"
            aria-expanded={kiezMenuOpen}
          >
            {selectedKiez === 'all' ? t('home.kiezMenu') : selectedKiez} ▾
          </button>
          {kiezMenuOpen && (
            <div className="arquivo-kiez-menu" role="menu">
              {['all', ...kiezes].map(k => (
                <button
                  key={k}
                  type="button"
                  className={selectedKiez === k ? 'active' : ''}
                  onClick={() => { setSelectedKiez(k); setKiezMenuOpen(false) }}
                >
                  {k === 'all' ? t('home.allKiezes') : k}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="arquivo-table" role="table">
        <div className="arquivo-row arquivo-head" role="row">
          <span role="columnheader">Nº</span>
          <span role="columnheader">{t('archive.colDate')}</span>
          <span role="columnheader">Kiez</span>
          <span role="columnheader">{t('archive.colTitle')}</span>
          <span role="columnheader">{t('archive.colSeries')}</span>
        </div>
        {filtered.length === 0 && <p className="arquivo-empty">{t('home.noResults')}</p>}
        {filtered.map(edicao => {
          const copy = getEditionCopy(edicao, t)
          return (
            <button key={edicao.slug} type="button" className="arquivo-row" role="row" onClick={() => open(edicao)}>
              <span className="a-n">{String(edicao.id).padStart(2, '0')}</span>
              <span className="a-d">{numericDate(edicao.data)}</span>
              <span className="a-k">{getEditionKiez(copy.bairro)}</span>
              <span className="a-t">
                <span className="a-title">{copy.titulo}</span>
                <span className="a-teaser">{copy.teaser}</span>
              </span>
              <span className="a-s"><span className="a-tag">{getEditionSeriesLabel(edicao)}</span></span>
              {edicao.capa && <img className="a-img" src={edicao.capa} alt="" loading="lazy" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
