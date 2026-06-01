import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Vacancy } from '@/modules'
import { VACANCIES } from '@/modules/data/vacancies'

interface VacanciesResponse {
  items: Vacancy[]
  found: number
  pages: number
  page: number
  per_page: number
}

interface VacanciesState {
  items: Vacancy[]
  loading: boolean
  error: string | null

  page: number
  perPage: number
  totalFound: number
  totalPages: number

  searchField: string
  skills: string[]
  useMockData: boolean
}

const initialState: VacanciesState = {
  items: [],
  loading: false,
  error: null,
  page: 0,
  perPage: 10,
  totalFound: 0,
  totalPages: 0,
  searchField: '',
  skills: ['TypeScript', 'React', 'Redux'],
  useMockData: false,
}

export const fetchVacancies = createAsyncThunk(
  'vacancies/fetchVacancies',
  async (cityId: number | null, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { vacancies: VacanciesState }
      const { page, perPage, searchField, skills, useMockData } =
        state.vacancies

      if (useMockData) {
        let filteredItems = VACANCIES.items

        if (cityId) {
          filteredItems = filteredItems.filter(
            (item) => String(item.area.id) === String(cityId),
          )
        }

        if (searchField.trim()) {
          const searchLower = searchField.trim().toLowerCase()
          filteredItems = filteredItems.filter(
            (item) =>
              item.name.toLowerCase().includes(searchLower) ||
              item.snippet?.requirement?.toLowerCase().includes(searchLower),
          )
        }

        if (skills.length > 0) {
          filteredItems = filteredItems.filter((item) => {
            const requirement = item.snippet?.requirement?.toLowerCase() || ''
            return skills.some((skill) =>
              requirement.includes(skill.toLowerCase()),
            )
          })
        }

        const start = page * perPage
        const end = start + perPage
        const paginatedItems = filteredItems.slice(start, end)

        return {
          items: paginatedItems,
          found: filteredItems.length,
          pages: Math.ceil(filteredItems.length / perPage),
          page: page,
          per_page: perPage,
        }
      }

      const params = new URLSearchParams()
      const searchParams = []

      params.append('per_page', perPage.toString())
      params.append('page', page.toString())
      params.append('professional_role', '96')

      if (searchField.trim()) {
        searchParams.push(searchField.trim())
      }

      if (cityId) {
        params.append('area', cityId.toString())
      }

      if (skills.length > 0) {
        const skillsQuery = skills.map((skill) => `"${skill}"`).join(' AND ')
        searchParams.push(`(${skillsQuery})`)
      }

      if (searchParams.length > 0) {
        const finalQuery = searchParams.join(' AND ')
        params.append('text', finalQuery)
      }

      const url = `https://api.hh.ru/vacancies?${params.toString()}`

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'VacancyApp',
        },
      })

      if (response.status === 403) {
        return rejectWithValue('Сервис временно недоступен (ошибка 403)')
      }

      if (!response.ok) {
        throw new Error(`Ошибка загрузки: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (e) {
      console.error(e)
      return rejectWithValue(e instanceof Error ? e.message : 'Ошибка загрузки')
    }
  },
)

const vacanciesSlice = createSlice({
  name: 'vacancies',
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload
    },
    setSearchFiled: (state, action: PayloadAction<string>) => {
      state.searchField = action.payload
    },
    addSkill: (state, action: PayloadAction<string>) => {
      if (!state.skills.includes(action.payload)) {
        state.skills.push(action.payload)
      }
    },
    removeSkill: (state, action: PayloadAction<string>) => {
      state.skills = state.skills.filter((skill) => skill !== action.payload)
    },

    enableMockData: (state) => {
      state.useMockData = true
      state.error = null
      state.page = 0
    },

    clearSkills: (state) => {
      state.skills = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVacancies.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(
        fetchVacancies.fulfilled,
        (state, action: PayloadAction<VacanciesResponse>) => {
          state.loading = false
          state.items = action.payload.items
          state.totalFound = action.payload.found
          state.totalPages = action.payload.pages
        },
      )
      .addCase(fetchVacancies.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || 'Ошибка загрузки'
      })
  },
})

export const {
  setPage,
  setSearchFiled,
  addSkill,
  removeSkill,
  enableMockData,
  clearSkills,
} = vacanciesSlice.actions

export const selectVacancies = (state: { vacancies: VacanciesState }) =>
  state.vacancies.items
export const selectVacanciesLoading = (state: { vacancies: VacanciesState }) =>
  state.vacancies.loading
export const selectVacanciesError = (state: { vacancies: VacanciesState }) =>
  state.vacancies.error
export const selectCurrentPage = (state: { vacancies: VacanciesState }) =>
  state.vacancies.page
export const selectTotalPages = (state: { vacancies: VacanciesState }) =>
  state.vacancies.totalPages
export const selectSearchFiled = (state: { vacancies: VacanciesState }) =>
  state.vacancies.searchField
export const selectSkills = (state: { vacancies: VacanciesState }) =>
  state.vacancies.skills
export const selectUseMockData = (state: { vacancies: VacanciesState }) =>
  state.vacancies.useMockData

export default vacanciesSlice.reducer
