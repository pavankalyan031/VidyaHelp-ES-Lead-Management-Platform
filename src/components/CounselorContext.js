import { createContext, useContext } from 'react'

export const CounselorContext = createContext(null)

export const useCounselor = () => useContext(CounselorContext)
