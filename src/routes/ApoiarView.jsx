import { useState } from 'react'
import { useTranslation } from 'react-i18next'

const PIX_KEY = '556945b8-d34c-4f62-83b5-eca24317b69c'

export default function ApoiarView({ setView }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(PIX_KEY)
    } catch {
      const el = document.createElement('textarea')
      el.value = PIX_KEY
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="apoiar-view">
      <div className="apoiar-inner">
        <button className="back-btn" onClick={() => setView('home')}>{t('support.back')}</button>

        <header className="apoiar-header">
          <p className="home-kicker">{t('support.kicker')}</p>
          <h1 className="apoiar-title">{t('support.title')}</h1>
          <p className="apoiar-subtitle">{t('support.subtitle')}</p>
        </header>

        <div className="apoiar-body">
          <p>{t('support.p1')}</p>
          <p>{t('support.p2')}</p>
          <p>{t('support.p3')}</p>
        </div>

        <div className="apoiar-actions">
          <button className="apoiar-btn" onClick={copiar}>
            {copied ? t('support.copied') : t('support.copy')}
          </button>
          <p className="apoiar-note">{t('support.note')}</p>
        </div>
      </div>
    </div>
  )
}
