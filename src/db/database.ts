import { openDB } from 'idb'

// 楽曲データ
export type Song = {
    id: number
    title: string
    artist: string
    memo: string
}

// 練習記録データ
export type PracticeSession = {
    id: number
    practicedAt: Date
    durationSeconds: number
    songId: number
    memo: string
}

// データベースの型
interface GuitarLogDB {
    songs: {
        key: number
        value: Song
    }
    practiceSessions: {
        key: number
        value: PracticeSession
    }
}

// データベースを開く
export const dbPromise = openDB<GuitarLogDB>(
    'GuitarLogDB',
    1,
    {
        upgrade(db) {
            // 楽曲保存用
            if (!db.objectStoreNames.contains('songs')) {
                db.createObjectStore('songs', {
                    keyPath: 'id',
                })
            }

            // 練習記録保存用
            if (!db.objectStoreNames.contains('practiceSessions')) {
                db.createObjectStore('practiceSessions', {
                    keyPath: 'id',
                })
            }
        },
    }
)

// 楽曲を保存・更新
export async function saveSong(song: Song) {
    const db = await dbPromise
    await db.put('songs', song)
}

// 全楽曲を取得
export async function getSongs() {
    const db = await dbPromise
    return await db.getAll('songs')
}

// 楽曲を削除
export async function deleteSong(id: number) {
    const db = await dbPromise
    await db.delete('songs', id)
}

// 練習記録を保存
export async function savePracticeSession(session: PracticeSession) {
    const db = await dbPromise
    await db.put('practiceSessions', session)
}

// 全練習記録を取得
export async function getPracticeSessions() {
    const db = await dbPromise
    return await db.getAll('practiceSessions')
}

// 練習記録を削除
export async function deletePracticeSession(id: number) {
    const db = await dbPromise
    await db.delete('practiceSessions', id)
}
