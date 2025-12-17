import React, { useEffect } from 'react'
import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CButton,
  CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilHome, cilArrowLeft, cilCheckCircle } from '@coreui/icons'
import { useNavigate } from 'react-router-dom'
import { getMediaConfig, generateMediaHTML } from '../../utils/helpMediaHelper'
import './HelpPageTemplate.css'

// Always use Arabic for help pages
function getCurrentLang() {
  return 'ar' // Help center is Arabic-only
}

const LABELS = {
  helpCenter: {
    en: 'Help Center',
    ar: 'مركز المساعدة',
  },
  back: {
    en: 'Back',
    ar: 'رجوع',
  },
  backToHelp: {
    en: 'Back to Help Center',
    ar: 'العودة إلى مركز المساعدة',
  },
  goBack: {
    en: 'Go Back',
    ar: 'رجوع للخلف',
  },
  proTips: {
    en: '💡 Pro Tips:',
    ar: '💡 نصائح احترافية:',
  },
  important: {
    en: '⚠️ Important:',
    ar: '⚠️ مهم:',
  },
}

const HelpPageTemplate = ({
  title,
  subtitle,
  heroIcon,
  sections = [],
  relatedTopics = [],
}) => {
  const navigate = useNavigate()
  const lang = 'ar' // Always Arabic
  const isRTL = true // Always RTL

  useEffect(() => {
    window.scrollTo(0, 0)
    // Force Arabic language setting
    if (typeof document !== 'undefined') {
      document.documentElement.lang = 'ar'
      document.documentElement.dir = 'rtl'
    }
  }, [])

  // Always try to get Arabic content first, fallback to any content if Arabic missing
  const getLangValue = (val) => {
    if (!val) return ''
    if (typeof val === 'string') return val
    if (typeof val === 'object') {
      if (val.ar) return val.ar
      if (val.arabic) return val.arabic
      if (val['العربية']) return val['العربية']
      // If no Arabic found, take first available content
      for (const key in val) {
        if (val[key]) return val[key]
      }
    }
    return ''
  }

  return (
    <CContainer
      fluid
      className={`help-page-container py-4${isRTL ? ' text-end' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
      lang={lang}
    >
      {/* Simple Header */}
      <CRow className="mb-4">
        <CCol>
          <div className="help-page-header">
            {/* Simple Navigation */}
            <div className="help-navigation mb-4" dir={isRTL ? 'rtl' : 'ltr'}>
              <CButton
                color="link"
                className={`back-to-help p-0 me-3${isRTL ? ' ms-3 me-0' : ''}`}
                onClick={() => navigate('/help-center')}
              >
                <CIcon icon={cilHome} className={isRTL ? 'ms-1' : 'me-1'} />
                {LABELS.helpCenter[lang]}
              </CButton>
              <CButton
                color="link"
                className="back-button p-0"
                onClick={() => navigate(-1)}
              >
                <CIcon icon={cilArrowLeft} className={isRTL ? 'ms-1' : 'me-1'} />
                {LABELS.back[lang]}
              </CButton>
            </div>

            {/* Simple Title Section */}
            <div className="text-center mb-4">
              <div className="hero-icon-wrapper mb-3">
                <CIcon icon={heroIcon} size="4xl" className="hero-icon" />
              </div>
              <h1 className="hero-title">{getLangValue(title)}</h1>
              <p className="hero-subtitle lead">{getLangValue(subtitle)}</p>
            </div>
          </div>
        </CCol>
      </CRow>

      <CRow>
        {/* Main Content - Full Width for Better Readability */}
        <CCol>
          <CCard className="main-content-card">
            <CCardBody className="content-body">
              {sections.map((section, index) => {
                // Determine if object with {en,ar} or plain string
                const secTitle = getLangValue(section.title)
                const secDesc = getLangValue(section.description)
                const secContent = getLangValue(section.content)
                return (
                  <div
                    key={index}
                    id={`section-${index}`}
                    className="content-section mb-5"
                    dir={isRTL ? 'rtl' : 'ltr'}
                  >
                    <div className="section-header mb-4">
                      <h2 className="section-title">{secTitle}</h2>
                      {secDesc && (
                        <p className="section-description text-muted lead">{secDesc}</p>
                      )}
                    </div>

                    {/* Simple content rendering - just HTML */}
                    {secContent && (
                      <div
                        className="section-content"
                        dangerouslySetInnerHTML={{ __html: secContent }}
                      />
                    )}

                    {/* Special content types with cleaner presentation */}
                    {section.type === 'steps' && section.items && (
                      <div className="steps-container mt-4">
                        {section.items.map((step, stepIndex) => (
                          <div key={stepIndex} className="step-item mb-4">
                            <div className="step-number">{stepIndex + 1}</div>
                            <div className="step-content">
                              <h4>{getLangValue(step.title)}</h4>
                              <p className="text-muted">{getLangValue(step.description)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === 'tips' && (
                      <CAlert color="info" className="tips-alert mt-4">
                        <strong>{LABELS.proTips[lang]}</strong>
                        <div dangerouslySetInnerHTML={{ __html: secContent }} />
                      </CAlert>
                    )}

                    {section.type === 'warning' && (
                      <CAlert color="warning" className="warning-alert mt-4">
                        <strong>{LABELS.important[lang]}</strong>
                        <div dangerouslySetInnerHTML={{ __html: secContent }} />
                      </CAlert>
                    )}

                    {section.type === 'list' && section.items && (
                      <div className="simple-list mt-4">
                        {section.items.map((item, itemIndex) => (
                          <div key={itemIndex} className="list-item mb-3">
                            <div className="d-flex align-items-start">
                              <CIcon
                                icon={item.icon || cilCheckCircle}
                                className={isRTL ? "ms-3 mt-1 text-primary" : "me-3 mt-1 text-primary"}
                              />
                              <div>
                                <strong>{getLangValue(item.title)}</strong>
                                <p className="mb-0 text-muted">{getLangValue(item.description)}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {section.type === 'accordion' && section.items && (
                    <div className="accordion-container mt-4">
                      {section.items.map((item, itemIndex) => (
                        <details key={itemIndex} className="accordion-item mb-3">
                          <summary className="accordion-title fw-bold">{getLangValue(item.title)}</summary>
                          <div
                            className="accordion-content mt-2"
                            dangerouslySetInnerHTML={{ __html: getLangValue(item.content) }}
                          />
                        </details>
                      ))}
                    </div>
                  )}

                  {/* Media Content Support */}
                  {section.type === 'media' && section.media && (() => {
                    const mediaConfig = getMediaConfig(section.media)
                    if (!mediaConfig || !mediaConfig.enabled) return null

                    return (
                      <div
                        className="media-content-wrapper"
                        dangerouslySetInnerHTML={{ __html: generateMediaHTML(mediaConfig) }}
                      />
                    )
                  })()}

                  </div>
                )
              })}
            </CCardBody>
          </CCard>

          {/* Simple Footer Actions */}
          <div className={`help-footer-actions mt-4 text-center${isRTL ? ' text-end' : ''}`}>
            <CButton
              color="primary"
              variant="outline"
              className={isRTL ? "ms-3" : "me-3"}
              onClick={() => navigate('/help-center')}
            >
              <CIcon icon={cilHome} className={isRTL ? "ms-2" : "me-2"} />
              {LABELS.backToHelp[lang]}
            </CButton>
            <CButton
              color="primary"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              <CIcon icon={cilArrowLeft} className={isRTL ? "ms-2" : "me-2"} />
              {LABELS.goBack[lang]}
            </CButton>
          </div>
        </CCol>
      </CRow>
    </CContainer>
  )
}

export default HelpPageTemplate
