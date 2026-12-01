import {
	collection,
	addDoc,
	query,
	where,
	getDocs,
	serverTimestamp,
} from 'firebase/firestore'
import { db } from '../lib/firebase'

export async function sharePlaylist({
	senderId,
	senderName,
	receiverId,
	playlist,
}) {
	const sharesRef = collection(db, 'shares')

	const existingShareQuery = query(
		sharesRef,
		where('senderId', '==', senderId),
		where('receiverId', '==', receiverId),
		where('playlistId', '==', playlist.id),
	)

	const existingShares = await getDocs(existingShareQuery)

	if (!existingShares.empty) {
		throw new Error('ALREADY_SHARED')
	}

	await addDoc(sharesRef, {
		senderId,
		senderName,
		receiverId,
		playlistId: playlist.id,
		playlistName: playlist.name,
		playlistCover: playlist.coverBase64 || null,
		embedUrl: playlist.embedUrl,
		externalUrl: playlist.externalUrl,
		trackCount: playlist.trackCount,
		read: false,
		createdAt: serverTimestamp(),
	})
}

export async function getReceivedShares(currentUid) {
	const sharesRef = collection(db, 'shares')
	const q = query(sharesRef, where('receiverId', '==', currentUid))
	const snapshot = await getDocs(q)

	return snapshot.docs
		.map(doc => ({
			id: doc.id,
			...doc.data(),
			createdAt: doc.data().createdAt?.toDate() || new Date(),
		}))
		.sort((a, b) => b.createdAt - a.createdAt)
}
