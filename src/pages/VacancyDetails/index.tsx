import { useParams } from 'react-router'
import { selectVacancies } from '@/store/vanciesSlise'
import { useAppSelector } from '@/hooks/redux.hookcs'
import { Card } from '@/UI'
import { CardVacancies } from '@/components'
import style from './styles.module.scss'
import { NotFoundPage } from '../NotFoundPage'

export const VacanciesDetails = () => {
  const { id } = useParams()
  const vacancies = useAppSelector(selectVacancies)

  const vacancy = vacancies.find((v) => v.id === id)

  if (!vacancy) {
    return <NotFoundPage />
  }

  return (
    <div className={style.container}>
      <CardVacancies key={vacancy.id} vacancy={vacancy} isDetailed />
      <Card>
        <h2>Требования:</h2>
        <div
          dangerouslySetInnerHTML={{
            __html: vacancy?.snippet?.requirement || '',
          }}
        />
        <h3>Обязанности:</h3>
        <div
          dangerouslySetInnerHTML={{
            __html: vacancy?.snippet?.responsibility || '',
          }}
        />
      </Card>
    </div>
  )
}
