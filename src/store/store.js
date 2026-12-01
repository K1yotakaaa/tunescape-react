import { configureStore } from '@reduxjs/toolkit'
import tracksReducer from './slices/tracksSlice'
import favoritesReducer from './slices/favoritesSlice'
import audioFeaturesReducer from './slices/audioFeaturesSlice'
import authReducer from './slices/authSlice'
import playlistReducer from './slices/playlistSlice'

export const store = configureStore({
	reducer: {
		tracks: tracksReducer,
		favorites: favoritesReducer,
		audioFeatures: audioFeaturesReducer,
		auth: authReducer,
		playlist: playlistReducer,
	},
	middleware: getDefaultMiddleware =>
		getDefaultMiddleware({
			serializableCheck: {
				ignoredActions: ['auth/setUser'],
				ignoredPaths: ['auth.user'],
			},
		}),
})
