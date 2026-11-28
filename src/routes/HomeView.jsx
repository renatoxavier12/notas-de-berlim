import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EDICOES, getEditionCopy, getEditionKiez, normalizeEmail, parseEditionDate, setCookie } from '../lib/site'
import '../linha.css'

export function SubscribeForm() {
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

function shortDate(dateString, locale) {
  const parsed = parseEditionDate(dateString)
  if (!parsed) return dateString
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(parsed).replace('.', '')
}

export default function HomeView({ setView, setEdicaoAtiva }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage === 'de' ? 'de-DE' : i18n.resolvedLanguage === 'en' ? 'en-GB' : 'pt-BR'

  function open(edicao) {
    setEdicaoAtiva(edicao)
    setView('edicao')
    window.scrollTo(0, 0)
  }

  return (
    <div className="linha-view">
      <aside className="linha-intro">
        <div className="linha-intro-inner">
          <p className="linha-badge">
            <b>U1</b>
            <span>{t('line.direction')}</span>
          </p>
          <h1 className="linha-title">
            {t('line.titleStart')} <em>{t('line.titleEnd')}</em>.
          </h1>
          <p className="linha-lede">{t('line.lede')}</p>
          <ul className="linha-legend">
            <li><i className="lg-stop" />{t('line.legendStop')}</li>
            <li><i className="lg-now" />{t('line.legendNow')}</li>
            <li><i className="lg-next" />{t('line.legendNext')}</li>
          </ul>
          <SubscribeForm />
        </div>
      </aside>

      <ol className="linha-track" aria-label={t('home.editions')}>
        {EDICOES.map((edicao, index) => {
          const copy = getEditionCopy(edicao, t)
          return (
            <li key={edicao.slug} className={`linha-stop${index === 0 ? ' is-now' : ''}`}>
              <button type="button" className="linha-stop-btn" onClick={() => open(edicao)}>
                <span className="linha-dot" aria-hidden="true" />
                <span className="linha-stop-text">
                  <span className="linha-stop-meta">
                    {getEditionKiez(copy.bairro)} · Nº {String(edicao.id).padStart(2, '0')} · {shortDate(edicao.data, locale)}
                  </span>
                  <span className="linha-stop-title">{copy.titulo}</span>
                  <span className="linha-stop-teaser">{copy.teaser}</span>
                </span>
                {edicao.capa && <img className="linha-stop-img" src={edicao.capa} alt="" loading="lazy" />}
              </button>
            </li>
          )
        })}
        <li className="linha-stop is-next">
          <div className="linha-stop-btn">
            <span className="linha-dot" aria-hidden="true" />
            <span className="linha-stop-text">
              <span className="linha-stop-meta">{t('line.nextLabel')}</span>
              <span className="linha-stop-title">
                {t('line.nextName')} <span className="linha-conexao">{t('line.transfer')}</span>
              </span>
              <span className="linha-stop-teaser">{t('line.nextTeaser')}</span>
            </span>
          </div>
        </li>
      </ol>
      <div className="linha-archive-link">
        <button type="button" onClick={() => { setView('arquivo'); window.scrollTo(0, 0) }}>
          {t('line.seeArchive')} →
        </button>
      </div>
      <div className="linha-subscribe-mobile">
        <SubscribeForm />
      </div>
    </div>
  )
}
