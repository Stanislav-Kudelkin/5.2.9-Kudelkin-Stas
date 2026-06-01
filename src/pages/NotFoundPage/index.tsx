import { Card } from '@/UI'
import { Button } from '@mantine/core'
import { Link } from 'react-router'
import style from './style.module.scss'
export const NotFoundPage = () => {
  return (
    <div className={style.container}>
      <Card>
        <div className={style.wrapper}>
          <div className={style.title}>
            <h1>Упс! Такой страницы не существует</h1>
            <p>Давайте перейдем к началу.</p>
          </div>
          <Button component={Link} to="/vacancies">
            На главную
          </Button>
        </div>

        <img
          className={style.gif}
          src="https://tenor.com/view/sad-cat-lonely-upset-crying-gif-12536795.gif"
          alt="Грустный котик"
        />
      </Card>
    </div>
  )
}
