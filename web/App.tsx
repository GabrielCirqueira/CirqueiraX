import { MainLayout } from '@/layouts'
import {
  Route,
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
} from 'react-router-dom'

import { LayoutCentralMidias } from '@/features/central-midias/components/LayoutCentralMidias'
import { RotaComPermissao, RotaProtegida, redirecionarComBusca } from '@/routes'
import { lazyWithRetry } from '@/shared/utils/lazyWithRetry'

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/">
      <Route path="login" lazy={() => lazyWithRetry(() => import('@/features/auth/Login'))} />

      <Route element={<MainLayout />}>
        <Route element={<RotaProtegida />}>
          <Route element={<RotaComPermissao />}>
            <Route
              index
              lazy={() => lazyWithRetry(() => import('@/features/dashboard/Dashboard'))}
            />
            <Route
              path="dashboard"
              lazy={() => lazyWithRetry(() => import('@/features/dashboard/Dashboard'))}
            />
            <Route
              path="musica"
              lazy={() => lazyWithRetry(() => import('@/features/musica/Musica'))}
            />
            <Route path="spotify" loader={redirecionarComBusca('/musica')} />
            <Route element={<LayoutCentralMidias />}>
              <Route
                path="central-midias"
                lazy={() => lazyWithRetry(() => import('@/features/central-midias/CentralMidias'))}
              />
              <Route
                path="todas-midias"
                lazy={() => lazyWithRetry(() => import('@/features/central-midias/CentralMidias'))}
              />
              <Route
                path="upload-manual"
                lazy={() => lazyWithRetry(() => import('@/features/upload-manual/UploadManual'))}
              />
              <Route
                path="prints"
                lazy={() => lazyWithRetry(() => import('@/features/prints/Prints'))}
              />
            </Route>
            <Route
              path="downloads"
              lazy={() => lazyWithRetry(() => import('@/features/downloads-video/DownloadsVideo'))}
            />
            <Route
              path="downloads-mp3"
              lazy={() => lazyWithRetry(() => import('@/features/downloads-audio/DownloadsAudio'))}
            />
            <Route
              path="livros-audio"
              lazy={() => lazyWithRetry(() => import('@/features/livros-audio/LivrosAudio'))}
            />
            <Route
              path="livros-audio/:uuid"
              lazy={() => lazyWithRetry(() => import('@/features/livros-audio/LeitorLivroAudio'))}
            />
            <Route
              path="transcricoes"
              lazy={() => lazyWithRetry(() => import('@/features/transcricoes/Transcricoes'))}
            />
            <Route
              path="editor-imagem"
              lazy={() => lazyWithRetry(() => import('@/features/editor-imagem/EditorImagem'))}
            />
            <Route
              path="editor-imagem/lote"
              lazy={() => lazyWithRetry(() => import('@/features/editor-imagem/EditorImagemLote'))}
            />
            <Route
              path="editor-midias"
              lazy={() => lazyWithRetry(() => import('@/features/editor-midias/ProjetosMidias'))}
            />
            <Route
              path="editor-midias/:uuid"
              lazy={() => lazyWithRetry(() => import('@/features/editor-midias/EditorMidias'))}
            />
            <Route
              path="editor-video"
              lazy={() => lazyWithRetry(() => import('@/features/editor-video/EditorVideo'))}
            />
            <Route
              path="conversor-video"
              lazy={() => lazyWithRetry(() => import('@/features/conversor-video/ConversorVideo'))}
            />
            <Route
              path="extrair-texto"
              lazy={() => lazyWithRetry(() => import('@/features/extrair-texto/ExtrairTexto'))}
            />
            <Route
              path="pronuncia"
              lazy={() => lazyWithRetry(() => import('@/features/pronuncia/Pronuncia'))}
            />
            <Route
              path="azure-devops"
              lazy={() => lazyWithRetry(() => import('@/features/azure-devops/AzureDevops'))}
            />
            <Route
              path="google-fotos"
              lazy={() => lazyWithRetry(() => import('@/features/google-fotos/GoogleFotos'))}
            />
            <Route
              path="usuarios"
              lazy={() => lazyWithRetry(() => import('@/features/usuarios/Usuarios'))}
            />
            <Route
              path="servicos-externos"
              lazy={() =>
                lazyWithRetry(() => import('@/features/servicos-externos/ServicosExternos'))
              }
            />
            <Route
              path="perfil"
              lazy={() => lazyWithRetry(() => import('@/features/perfil/Perfil'))}
            />
            <Route
              path="musica/artista"
              lazy={() => lazyWithRetry(() => import('@/features/musica/DetalheArtistaMusica'))}
            />
            <Route
              path="musica/faixa"
              lazy={() => lazyWithRetry(() => import('@/features/musica/DetalheMusicaMusica'))}
            />
            <Route
              path="musica/gerenciar"
              lazy={() => lazyWithRetry(() => import('@/features/musica/GerenciarMusica'))}
            />
            <Route
              path="musica/revisao"
              lazy={() => lazyWithRetry(() => import('@/features/revisao-musica/RevisaoMusica'))}
            />
            <Route path="spotify/artista" loader={redirecionarComBusca('/musica/artista')} />
            <Route path="spotify/musica" loader={redirecionarComBusca('/musica/faixa')} />
            <Route
              path="youtube/player-teste"
              lazy={() => lazyWithRetry(() => import('@/features/youtube/PlayerTesteYoutube'))}
            />
            <Route
              path="spotify/callback"
              lazy={() =>
                lazyWithRetry(() => import('@/features/spotify/components/SpotifyCallback'))
              }
            />
            <Route
              path="musica/youtube/callback"
              lazy={() =>
                lazyWithRetry(
                  () => import('@/features/transferencia-playlist/components/YoutubeOAuthCallback')
                )
              }
            />
            <Route
              path="app"
              lazy={() => lazyWithRetry(() => import('@/features/dashboard/Dashboard'))}
            />
          </Route>
        </Route>

        <Route path="*" lazy={() => lazyWithRetry(() => import('@/features/not-found/NotFound'))} />
      </Route>
    </Route>
  )
)

export default function App() {
  return <RouterProvider router={router} />
}
