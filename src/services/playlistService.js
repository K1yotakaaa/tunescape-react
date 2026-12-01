import {
	collection,
	addDoc,
	serverTimestamp,
	query,
	orderBy,
	getDocs,
} from 'firebase/firestore'
import { db } from '../lib/firebase'

export async function savePlaylistToFirestore(uid, playlistData) {
	try {
		const playlistsRef = collection(db, 'users', uid, 'playlists')

		const docRef = await addDoc(playlistsRef, {
			...playlistData,
			createdAt: serverTimestamp(),
		})

		return docRef.id
	} catch (error) {
		console.error('Error saving playlist:', error)
		throw error
	}
}

export async function getUserPlaylists(uid) {
	try {
		const playlistsRef = collection(db, 'users', uid, 'playlists')
		const q = query(playlistsRef, orderBy('createdAt', 'desc'))
		const snapshot = await getDocs(q)

		return snapshot.docs.map(doc => ({
			id: doc.id,
			...doc.data(),
			createdAt: doc.data().createdAt?.toDate() || new Date(),
		}))
	} catch (error) {
		console.error('Error fetching playlists:', error)
		throw error
	}
}
