import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
	signUp,
	signIn,
	signInWithGoogle,
	logOut,
} from '../../services/authService'
import { getAuthErrorMessage } from '../../utils/authErrors'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../lib/firebase'

const syncUserToFirestore = async (user, fallbackName = 'Music Lover') => {
	if (!user) return
	const userRef = doc(db, 'users', user.uid)
	const userSnap = await getDoc(userRef)

	if (!userSnap.exists()) {
		await setDoc(userRef, {
			uid: user.uid,
			email: user.email,
			displayName: user.displayName || fallbackName,
			photoURL: user.photoURL || null,
			createdAt: serverTimestamp(),
		})
	}
}

export const loginUser = createAsyncThunk(
	'auth/login',
	async ({ email, password }, { rejectWithValue }) => {
		try {
			const userCredential = await signIn(email, password)
			await syncUserToFirestore(userCredential.user)
			return userCredential.user
		} catch (error) {
			return rejectWithValue(getAuthErrorMessage(error.code))
		}
	},
)

export const signupUser = createAsyncThunk(
	'auth/signup',
	async ({ email, password, displayName }, { rejectWithValue }) => {
		try {
			const user = await signUp(email, password, displayName)
			await syncUserToFirestore(user, displayName)
			return user
		} catch (error) {
			return rejectWithValue(getAuthErrorMessage(error.code))
		}
	},
)

export const loginWithGoogle = createAsyncThunk(
	'auth/google',
	async (_, { rejectWithValue }) => {
		try {
			const userCredential = await signInWithGoogle()
			await syncUserToFirestore(userCredential.user)
			return userCredential.user
		} catch (error) {
			return rejectWithValue(getAuthErrorMessage(error.code))
		}
	},
)

export const logoutUser = createAsyncThunk('auth/logout', async () => {
	await logOut()
})

const authSlice = createSlice({
	name: 'auth',
	initialState: {
		user: null,
		loading: true,
		error: null,
	},
	reducers: {
		setUser: (state, action) => {
			state.user = action.payload
			state.loading = false
		},
		setAuthError: (state, action) => {
			state.error = action.payload
			state.loading = false
		},
		clearError: state => {
			state.error = null
		},
	},
	extraReducers: builder => {
		builder
			.addCase(loginUser.pending, state => {
				state.loading = true
				state.error = null
			})
			.addCase(loginUser.fulfilled, (state, action) => {
				state.loading = false
				state.user = action.payload
			})
			.addCase(loginUser.rejected, (state, action) => {
				state.loading = false
				state.error = action.payload
			})
			.addCase(signupUser.pending, state => {
				state.loading = true
				state.error = null
			})
			.addCase(signupUser.fulfilled, (state, action) => {
				state.loading = false
				state.user = action.payload
			})
			.addCase(signupUser.rejected, (state, action) => {
				state.loading = false
				state.error = action.payload
			})
			.addCase(loginWithGoogle.pending, state => {
				state.loading = true
				state.error = null
			})
			.addCase(loginWithGoogle.fulfilled, (state, action) => {
				state.loading = false
				state.user = action.payload
			})
			.addCase(loginWithGoogle.rejected, (state, action) => {
				state.loading = false
				state.error = action.payload
			})
			// Logout
			.addCase(logoutUser.fulfilled, state => {
				state.user = null
				state.loading = false
				state.error = null
			})
	},
})

export const { setUser, setAuthError, clearError } = authSlice.actions
export default authSlice.reducer
