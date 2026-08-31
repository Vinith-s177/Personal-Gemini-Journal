import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  getDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";
import { JournalEntry, AISynthesis, ChatMessage } from "./types";

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore with specified Database ID
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// ================= ISOLATED PER-USER FIRESTORE DATA ACCESS =================

/**
 * Get Real-time Listener for user's isolated journal entries
 * Path: /users/{userId}/entries
 */
export function subscribeToUserEntries(
  userId: string,
  onUpdate: (entries: JournalEntry[]) => void,
  onError: (error: Error) => void
) {
  if (!userId) return () => {};

  const entriesRef = collection(db, "users", userId, "entries");
  const q = query(entriesRef, orderBy("createdAt", "desc"));

  return onSnapshot(
    q,
    (snapshot) => {
      const entries: JournalEntry[] = snapshot.docs.map((d) => ({
        ...(d.data() as JournalEntry),
        id: d.id,
      }));
      onUpdate(entries);
    },
    (err) => {
      console.error("[FIRESTORE SUBSCRIBER ERROR]", err);
      onError(err);
    }
  );
}

/**
 * Save or Update a Journal Entry in the user's isolated subcollection
 */
export async function saveJournalEntry(userId: string, entry: JournalEntry): Promise<void> {
  if (!userId) throw new Error("User ID is required for isolated persistence");
  const entryDoc = doc(db, "users", userId, "entries", entry.id);
  await setDoc(entryDoc, {
    ...entry,
    userId,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
}

/**
 * Delete a Journal Entry from the user's isolated subcollection
 */
export async function deleteJournalEntry(userId: string, entryId: string): Promise<void> {
  if (!userId) throw new Error("User ID is required");
  const entryDoc = doc(db, "users", userId, "entries", entryId);
  await deleteDoc(entryDoc);
}

/**
 * Save AI Synthesis to /users/{userId}/summaries/{summaryId}
 */
export async function saveAISummary(
  userId: string,
  entryId: string,
  synthesis: AISynthesis
): Promise<void> {
  if (!userId) throw new Error("User ID is required");
  const summaryId = `sum-${entryId}`;
  const summaryDoc = doc(db, "users", userId, "summaries", summaryId);
  await setDoc(summaryDoc, {
    id: summaryId,
    userId,
    entryId,
    ...synthesis,
    createdAt: new Date().toISOString(),
  });
}

/**
 * Save Chat Message history to /users/{userId}/chats/{chatId}
 */
export async function saveChatSession(
  userId: string,
  entryId: string,
  messages: ChatMessage[]
): Promise<void> {
  if (!userId) throw new Error("User ID is required");
  const chatId = `chat-${entryId}`;
  const chatDoc = doc(db, "users", userId, "chats", chatId);
  await setDoc(chatDoc, {
    id: chatId,
    userId,
    entryId,
    messages,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
}

/**
 * Load Chat Session from /users/{userId}/chats/{chatId}
 */
export async function loadChatSession(userId: string, entryId: string): Promise<ChatMessage[]> {
  if (!userId) return [];
  const chatId = `chat-${entryId}`;
  const chatDoc = doc(db, "users", userId, "chats", chatId);
  const snap = await getDoc(chatDoc);
  if (snap.exists()) {
    const data = snap.data();
    return (data.messages as ChatMessage[]) || [];
  }
  return [];
}
