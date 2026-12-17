import { ReactCompareSlider, ReactCompareSliderHandle } from 'react-compare-slider'
import type { SitePhoto } from '../types/site'
import { PictureAsset } from './PictureAsset'

interface CompareSliderProps {
  before: SitePhoto
  after: SitePhoto
  beforeLabel: string
  afterLabel: string
  showLabels: boolean
}

export function CompareSlider({
  before,
  after,
  beforeLabel,
  afterLabel,
  showLabels,
}: CompareSliderProps) {
  return (
    <div className="tf-compare-wrap">
      <ReactCompareSlider
        className="tf-compare-slider"
        itemOne={<PictureAsset photoRef={before.ref} alt={before.alt} className="tf-compare-pic" />}
        itemTwo={<PictureAsset photoRef={after.ref} alt={after.alt} className="tf-compare-pic" />}
        handle={
          <ReactCompareSliderHandle
            buttonStyle={{
              width: 38,
              height: 38,
              border: '2px solid #ffffff',
              background: 'rgba(18, 20, 22, 0.88)',
              color: '#ffffff',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.28)',
              backdropFilter: 'none',
            }}
            linesStyle={{ width: 2, background: '#ffffff' }}
          />
        }
      />
      {showLabels ? (
        <>
          <span className="tf-compare-tag tf-compare-tag-l">{beforeLabel}</span>
          <span className="tf-compare-tag tf-compare-tag-r">{afterLabel}</span>
        </>
      ) : null}
    </div>
  )
}
