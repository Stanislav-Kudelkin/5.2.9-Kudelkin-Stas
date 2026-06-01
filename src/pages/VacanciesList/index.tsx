import { useEffect, useState, useCallback, useRef } from 'react'
import { useSearchParams, useNavigate, useLocation } from 'react-router'
import { useAppDispatch, useAppSelector } from '@/hooks/redux.hookcs'
import {
  fetchVacancies,
  selectVacancies,
  selectVacanciesLoading,
  selectVacanciesError,
  selectCurrentPage,
  selectTotalPages,
  selectSearchFiled,
  setPage,
  setSearchFiled,
  selectSkills,
  removeSkill,
  addSkill,
  enableMockData,
  selectUseMockData,
  clearSkills,
} from '@/store/vanciesSlise'
import { CardVacancies, Filters } from '@/components'
import { Button, Pagination, Tabs } from '@mantine/core'
import style from './styles.module.scss'
import { CardLoading } from '@/UI'
import { SearchBar } from '@/components/SearchBar'

export const VacanciesList = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const vacancies = useAppSelector(selectVacancies)
  const loading = useAppSelector(selectVacanciesLoading)
  const error = useAppSelector(selectVacanciesError)
  const currentPage = useAppSelector(selectCurrentPage)
  const totalPages = useAppSelector(selectTotalPages)
  const searchField = useAppSelector(selectSearchFiled)
  const skills = useAppSelector(selectSkills)
  const useMockData = useAppSelector(selectUseMockData)

  const [localSearch, setLocalSearch] = useState(searchField)
  const isInitialized = useRef(false)

  const cityId = location.pathname.includes('petersburg') ? 2 : 1
  const activeTab = location.pathname.includes('petersburg')
    ? 'petersburg'
    : 'moscow'

  const loadVacancies = useCallback(() => {
    dispatch(fetchVacancies(cityId))
  }, [dispatch, cityId])

  useEffect(() => {
    dispatch(fetchVacancies(cityId))
  }, [dispatch, useMockData])

  useEffect(() => {
    if (isInitialized.current) return

    const urlSearch = searchParams.get('text') || ''
    const urlSkills = searchParams.get('skills') || ''
    const urlPage = searchParams.get('page') || ''

    if (urlSearch) dispatch(setSearchFiled(urlSearch))
    if (urlPage) dispatch(setPage(Number(urlPage) - 1))

    if (urlSkills) {
      const skillsArray = urlSkills.split(',')
      dispatch(clearSkills())
      skillsArray.forEach((skill) => dispatch(addSkill(skill)))
    }

    isInitialized.current = true
    loadVacancies()
  }, [])

  useEffect(() => {
    if (!isInitialized.current) return

    const params = new URLSearchParams()

    if (searchField) params.set('text', searchField)
    if (skills.length > 0) params.set('skills', skills.join(','))
    if (currentPage > 0) params.set('page', (currentPage + 1).toString())

    setSearchParams(params, { replace: true })
  }, [searchField, skills, currentPage, setSearchParams])

  useEffect(() => {
    if (!isInitialized.current) return
    loadVacancies()
  }, [cityId, currentPage, searchField, skills, loadVacancies])

  useEffect(() => {
    setLocalSearch(searchField)
  }, [searchField])

  const handleSearch = () => {
    if (localSearch !== searchField) {
      dispatch(setPage(0))
      dispatch(setSearchFiled(localSearch))
    }
  }

  const handleAddSkill = (skill: string) => {
    if (!skills.includes(skill)) {
      dispatch(setPage(0))
      dispatch(addSkill(skill))
    }
  }

  const handleRemoveSkill = (skill: string) => {
    dispatch(setPage(0))
    dispatch(removeSkill(skill))
  }

  const handlePageChange = (page: number) => {
    dispatch(setPage(page - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleTabChange = (value: string | null) => {
    if (value && value !== activeTab) {
      const params = new URLSearchParams(location.search)
      navigate(`/vacancies/${value}?${params.toString()}`)
    }
  }

  if (error && !useMockData) {
    return (
      <div className={style.error}>
        <p>{error}</p>
        <Button
          onClick={() => {
            dispatch(enableMockData())
            dispatch(fetchVacancies(cityId))
          }}
        >
          Попробовать снова
        </Button>
      </div>
    )
  }

  return (
    <div className={style.container}>
      <div className={style.wrapper}>
        <div className={style.titleBox}>
          <h2 className={style.title}>Список вакансий</h2>
          <p className={style.addition}>по профессии Frontend-разработчик</p>
        </div>
        <SearchBar
          value={localSearch}
          onChange={setLocalSearch}
          onSearch={handleSearch}
          loading={loading}
        />
      </div>

      <div className={style.wrapper}>
        <div className={style.box}>
          <Filters
            skills={skills}
            onAddSkill={handleAddSkill}
            onRemoveSkill={handleRemoveSkill}
          />
        </div>

        <div className={style.vacanciesList}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            className={style.tabs}
          >
            <Tabs.List>
              <Tabs.Tab value="moscow">Москва</Tabs.Tab>
              <Tabs.Tab value="petersburg">Санкт-Петербург</Tabs.Tab>
            </Tabs.List>
          </Tabs>

          {loading ? (
            [...Array(10)].map((_, index) => <CardLoading key={index} />)
          ) : vacancies.length === 0 ? (
            <div className={style.empty}>
              <p>Ничего не найдено</p>
              <p>Попробуйте изменить параметры поиска</p>
            </div>
          ) : (
            vacancies.map((vacancy) => (
              <CardVacancies key={vacancy.id} vacancy={vacancy} />
            ))
          )}
        </div>
      </div>

      {totalPages > 1 && (
        <div className={style.pagination}>
          <Pagination
            total={totalPages}
            value={currentPage + 1}
            onChange={handlePageChange}
            disabled={loading}
            siblings={1}
            boundaries={1}
          />
        </div>
      )}
    </div>
  )
}
