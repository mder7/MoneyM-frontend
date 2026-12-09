import type { FC } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './AppLayout'
import { TilesPage } from '../pages/TilesPage/TilesPage'
import { FeedPage } from '../pages/FeedPage/FeedPage'
import { LoginPage } from '../pages/LoginPage/LoginPage'
import { AddPage } from '../pages/AddPage/AddPage'
import { CreatorRoute } from './CreatorRoute'
import { ROUTES } from '../shared/config/routes'
import { IS_PAGES_BUILD } from '../shared/config/environment'

export const App: FC = () => (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to={ROUTES.FEED} replace />} />
        <Route path={ROUTES.TILES} element={<TilesPage />} />
        <Route path={ROUTES.LOGIN} element={IS_PAGES_BUILD ? <Navigate to={ROUTES.TILES} replace /> : <LoginPage />} />
        <Route
          path={ROUTES.ADD}
          element={IS_PAGES_BUILD ? <Navigate to={ROUTES.TILES} replace /> :
            <CreatorRoute>
              <AddPage />
            </CreatorRoute>
          }
        />
        <Route path={ROUTES.FEED} element={<FeedPage />} />
        <Route path={`${ROUTES.FEED}/:id`} element={<FeedPage />} />
      </Route>
    </Routes>
  </BrowserRouter>
)
