import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { useI18n } from '../../i18n'

interface RailButtonsProps {
  controls: string
  atStart: boolean
  atEnd: boolean
  onStep: (delta: number) => void
}

export function RailButtons({ controls, atStart, atEnd, onStep }: RailButtonsProps) {
  const { t } = useI18n()
  if (atStart && atEnd) return null

  return (
    <div className="rail-buttons">
      <button type="button" aria-controls={controls} aria-label={t.work.prev}
        aria-disabled={atStart} onClick={() => !atStart && onStep(-1)} className="pressable">
        <ArrowLeft size={23} weight="bold" className="rtl:rotate-180" />
      </button>
      <button type="button" aria-controls={controls} aria-label={t.work.next}
        aria-disabled={atEnd} onClick={() => !atEnd && onStep(1)} className="pressable">
        <ArrowRight size={23} weight="bold" className="rtl:rotate-180" />
      </button>
    </div>
  )
}
