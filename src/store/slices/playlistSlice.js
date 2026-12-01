import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { createPlaylist, uploadPlaylistCover } from '../../lib/spotify'
import { savePlaylistToFirestore } from '../../services/playlistService'

const initialState = {
	selectedUris: [],
	playlistName: '',
	playlistDescription: '',
	playlistCover: null,
	isCreating: false,
	createdPlaylist: null,
	error: null,
}

export const createSpotifyPlaylist = createAsyncThunk(
	'playlist/create',
	async (
		{ token, spotifyUserId, uid, name, description, coverBase64, uris },
		{ rejectWithValue },
	) => {
		try {
			if (uris.length === 0) throw new Error('No tracks selected')

			const playlist = await createPlaylist(
				token,
				spotifyUserId,
				name,
				description,
				uris,
			)

			if (coverBase64) {
				await uploadPlaylistCover(token, playlist.id, coverBase64)
			}

      const embedUrl = `https://open.spotify.com/embed/playlist/${playlist.id}`

      await savePlaylistToFirestore(uid, {
				spotifyId: playlist.id,
				name: playlist.name,
				description: description || 'Created by Tunescape',
				externalUrl: playlist.external_urls.spotify,
				embedUrl: embedUrl,
				trackCount: uris.length,
				coverBase64: coverBase64 || null,
			})

			return playlist
		} catch (error) {
			return rejectWithValue(error.message || 'Failed to create playlist')
		}
	},
)

const playlistSlice = createSlice({
	name: 'playlist',
	initialState,
	reducers: {
		toggleTrackUri: (state, action) => {
			const uri = action.payload
			const index = state.selectedUris.indexOf(uri)
			if (index >= 0) {
				state.selectedUris.splice(index, 1)
			} else {
				state.selectedUris.push(uri)
			}
		},
		clearSelection: state => {
			state.selectedUris = []
			state.playlistName = ''
			state.playlistDescription = ''
			state.playlistCover = null
			state.createdPlaylist = null
			state.error = null
		},
		setPlaylistName: (state, action) => {
			state.playlistName = action.payload
		},
		setPlaylistDescription: (state, action) => {
			state.playlistDescription = action.payload
		},
		setPlaylistCover: (state, action) => {
			state.playlistCover = action.payload
		},
		clearPlaylistError: state => {
			state.error = null
		},
	},
	extraReducers: builder => {
		builder
			.addCase(createSpotifyPlaylist.pending, state => {
				state.isCreating = true
				state.error = null
			})
			.addCase(createSpotifyPlaylist.fulfilled, (state, action) => {
				state.isCreating = false
				state.createdPlaylist = action.payload
				state.selectedUris = []
				state.playlistName = ''
				state.playlistDescription = ''
				state.playlistCover = null
			})
			.addCase(createSpotifyPlaylist.rejected, (state, action) => {
				state.isCreating = false
				state.error = action.payload
			})
	},
})

export const {
	toggleTrackUri,
	clearSelection,
	setPlaylistName,
	setPlaylistDescription,
	setPlaylistCover,
	clearPlaylistError,
} = playlistSlice.actions

export default playlistSlice.reducer
