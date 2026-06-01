import { MantineProvider } from '@mantine/core'
import '@mantine/core/styles.css'
import './App.scss'
import { Routes, Route, Navigate } from 'react-router'
import { VacanciesDetails } from '@/pages'
import { VacanciesList, NotFoundPage } from '@/pages'
import { Header } from '@/UI'
import { VacanciesLayout } from '@/components'

function App() {
  return (
    <div className="container">
      <MantineProvider>
        <Header />
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/vacancies/moscow" replace />}
          />

          <Route path="/vacancies" element={<VacanciesLayout />}>
            <Route index element={<Navigate to="moscow" replace />} />
            <Route path="moscow" element={<VacanciesList />} />
            <Route path="petersburg" element={<VacanciesList />} />
            <Route path=":id" element={<VacanciesDetails />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MantineProvider>
    </div>
  )
}

export default App
