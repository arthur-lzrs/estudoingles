import { openDB } from 'idb';

const dbPromise = openDB('caderno-ingles-v1', 1, {
  upgrade(db) {
    db.createObjectStore('book');
    db.createObjectStore('pages');
  },
});

export async function getBook() {
  return (await dbPromise).get('book', 'current');
}

export async function putBook(book) {
  return (await dbPromise).put('book', book, 'current');
}

export async function getPage(number) {
  return (await dbPromise).get('pages', number);
}

export async function putPage(number, value) {
  return (await dbPromise).put('pages', value, number);
}

export async function getAllPages() {
  const db = await dbPromise;
  const entries = await Promise.all((await db.getAllKeys('pages')).map(async key => [key, await db.get('pages', key)]));
  return Object.fromEntries(entries);
}

export async function importPages(pages) {
  const db = await dbPromise;
  const tx = db.transaction('pages', 'readwrite');
  for (const [number, value] of Object.entries(pages)) {
    if (Number.isInteger(Number(number)) && Number(number) > 0) {
      tx.store.put(value, Number(number));
    }
  }
  await tx.done;
}

export async function clearAll() {
  const db = await dbPromise;
  const tx = db.transaction(['book', 'pages'], 'readwrite');
  tx.objectStore('book').clear();
  tx.objectStore('pages').clear();
  await tx.done;
}
