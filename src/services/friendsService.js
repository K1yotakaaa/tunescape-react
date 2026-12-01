import {
	doc,
	getDoc,
	setDoc,
	collection,
	query,
	where,
	getDocs,
	deleteDoc,
	serverTimestamp,
} from 'firebase/firestore'
import { db } from '../lib/firebase'

const generateCode = () =>
	Math.random().toString(36).substring(2, 8).toUpperCase()

export async function createInvite(uid) {
	const code = generateCode()
	const inviteRef = doc(db, 'invites', code)

	await setDoc(inviteRef, {
		senderId: uid,
		createdAt: serverTimestamp(),
	})

	return code
}

export async function acceptInvite(code, currentUid) {
	const inviteRef = doc(db, 'invites', code)
	const inviteSnap = await getDoc(inviteRef)

	if (!inviteSnap.exists())
		throw new Error('Invite link is invalid or expired.')

	const { senderId } = inviteSnap.data()

	if (senderId === currentUid) throw new Error('You cannot add yourself.')

	const friendshipId = [senderId, currentUid].sort().join('_')
	const friendshipRef = doc(db, 'friendships', friendshipId)

	const friendshipSnap = await getDoc(friendshipRef)
	if (friendshipSnap.exists()) {
		await deleteDoc(inviteRef)
		throw new Error('You are already friends with this user.')
	}

	await setDoc(friendshipRef, {
		users: [senderId, currentUid],
		createdAt: serverTimestamp(),
	})

	await deleteDoc(inviteRef)

	return senderId
}

export async function getFriends(currentUid) {
	const friendshipsRef = collection(db, 'friendships')
	const q = query(friendshipsRef, where('users', 'array-contains', currentUid))
	const snapshot = await getDocs(q)

	const friendsData = []

	for (const docSnap of snapshot.docs) {
		const { users } = docSnap.data()
		const friendUid = users.find(id => id !== currentUid)

		const userDoc = await getDoc(doc(db, 'users', friendUid))

		if (userDoc.exists()) {
			friendsData.push({
				uid: friendUid,
				friendshipId: docSnap.id,
				...userDoc.data(),
			})
		}
	}

	return friendsData
}
