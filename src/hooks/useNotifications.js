import { useState, useEffect } from 'react'
import {
	collection,
	query,
	where,
	onSnapshot,
	doc,
	deleteDoc,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../context/AuthContext'

const EXPIRY_TIME_MS = 24 * 60 * 60 * 1000

export function useNotifications() {
	const { user } = useAuth()
	const [notifications, setNotifications] = useState([])
	const [unreadCount, setUnreadCount] = useState(0)

	useEffect(() => {
		if (!user?.uid) return

		const sharesRef = collection(db, 'shares')
		const q = query(sharesRef, where('receiverId', '==', user.uid))

		const unsubscribe = onSnapshot(q, snapshot => {
			const now = Date.now()
			const validNotifs = []
			const expiredNotifIds = []

			snapshot.docs.forEach(docSnap => {
				const data = docSnap.data()

				const createdAtMs = data.createdAt?.toMillis() || 0
				const age = now - createdAtMs

				if (age > EXPIRY_TIME_MS) {
					expiredNotifIds.push(docSnap.id)
				} else if (!data.read) {
					validNotifs.push({
						id: docSnap.id,
						...data,
						createdAt: data.createdAt,
					})
				}
			})

			validNotifs.sort(
				(a, b) =>
					(b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0),
			)

			setNotifications(validNotifs)
			setUnreadCount(validNotifs.length)

			if (expiredNotifIds.length > 0) {
				expiredNotifIds.forEach(async id => {
					try {
						await deleteDoc(doc(db, 'shares', id))
					} catch (err) {
						console.error('Failed to delete expired notification:', err)
					}
				})
			}
		})

		return () => unsubscribe()
	}, [user?.uid])

	return { notifications, unreadCount }
}
