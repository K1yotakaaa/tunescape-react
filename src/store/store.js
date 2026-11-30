import { configureStore } from '@reduxjs/toolkit'
import tracksReducer from './slices/tracksSlice'
import favoritesReducer from './slices/favoritesSlice'
import audioFeaturesReducer from './slices/audioFeaturesSlice'
import authReducer from './slices/authSlice'

export const store = configureStore({
	reducer: {
		tracks: tracksReducer,
		favorites: favoritesReducer,
		audioFeatures: audioFeaturesReducer,
		auth: authReducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: {
				ignoredActions: ['auth/setUser'],
				ignoredPaths: ['auth.user'],
			},
		}),
})
