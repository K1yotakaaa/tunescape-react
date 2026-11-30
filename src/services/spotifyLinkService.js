import { doc, runTransaction } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { tokenRef, buildTokenDoc } from './spotifyTokenService'

const linkRef = spotifyId => doc(db, 'spotifyLinks', String(spotifyId))

export async function claimSpotifyLink(
	uid,
	spotifyId,
	tokens,
	previousSpotifyId = null,
) {
	try {
		await runTransaction(db, async transaction => {
			const linkDoc = await transaction.get(linkRef(spotifyId))

			if (linkDoc.exists()) {
				const data = linkDoc.data()
				if (data.uid !== uid) {
					throw new Error('spotify_already_linked')
				}
			}

			transaction.set(linkRef(spotifyId), { uid, linkedAt: Date.now() })
			transaction.set(tokenRef(uid), buildTokenDoc({ ...tokens, spotifyId }))

			if (previousSpotifyId && previousSpotifyId !== spotifyId) {
				transaction.delete(linkRef(previousSpotifyId))
			}
		})
	} catch (e) {
		if (
			e.message === 'spotify_already_linked' ||
			e.code === 'permission-denied'
		) {
			throw new Error('spotify_already_linked')
		}
		throw e
	}
}

export async function releaseSpotifyConnection(uid, spotifyId) {
	const { writeBatch } = await import('firebase/firestore')
	const batch = writeBatch(db)
	batch.delete(tokenRef(uid))
	if (spotifyId) batch.delete(linkRef(spotifyId))
	await batch.commit()
}
