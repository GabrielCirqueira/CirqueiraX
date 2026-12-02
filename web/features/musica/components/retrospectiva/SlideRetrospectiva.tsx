import { type ComponentType, memo } from 'react'
import type { ChaveSlideRetrospectiva } from '../../utils'
import {
  SlideAbertura,
  SlideArtistaDoAno,
  type SlideBaseProps,
  SlideFinal,
  SlideMinutos,
  SlideMusicaDoAno,
  SlidePerfil,
  SlideQuiz,
} from './SlidesDestaqueRetrospectiva'
import {
  SlideCorrida,
  SlideDescobertas,
  SlideMesAMes,
  SlideTopAlbuns,
  SlideTopArtistas,
  SlideTopMusicas,
} from './SlidesListasRetrospectiva'
import { SlideArquivo, SlideHorarios, SlideRecordes } from './SlidesMomentosRetrospectiva'

const SLIDES_RETROSPECTIVA: Record<
  Exclude<ChaveSlideRetrospectiva, 'final'>,
  ComponentType<SlideBaseProps>
> = {
  abertura: SlideAbertura,
  minutos: SlideMinutos,
  quiz: SlideQuiz,
  musicaDoAno: SlideMusicaDoAno,
  topMusicas: SlideTopMusicas,
  corrida: SlideCorrida,
  artistaDoAno: SlideArtistaDoAno,
  topArtistas: SlideTopArtistas,
  topAlbuns: SlideTopAlbuns,
  perfil: SlidePerfil,
  horarios: SlideHorarios,
  mesAMes: SlideMesAMes,
  descobertas: SlideDescobertas,
  recordes: SlideRecordes,
  arquivo: SlideArquivo,
}

export interface SlideRetrospectivaProps extends SlideBaseProps {
  chave: ChaveSlideRetrospectiva
  onRever: () => void
  onFechar: () => void
}

export const SlideRetrospectiva = memo(function SlideRetrospectiva({
  chave,
  onRever,
  onFechar,
  ...props
}: SlideRetrospectivaProps) {
  if (chave === 'final') {
    return <SlideFinal {...props} onRever={onRever} onFechar={onFechar} />
  }
  const Slide = SLIDES_RETROSPECTIVA[chave]
  return <Slide {...props} />
})
