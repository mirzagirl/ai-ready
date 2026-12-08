# IndexedDB: Browser Database and Notes Practice

## Definition

IndexedDB is an asynchronous database built into the browser. It stores structured JavaScript data, including objects, dates, files and blobs, using object stores, keys, indexes and transactions.

Memory rule: localStorage is a small preferences drawer; IndexedDB is an organized browser-side database.

## Real-life example

1. Write a note in a notes app.
2. The app saves it in IndexedDB on your device.
3. Refresh or reopen the app at the same origin: the note is still available unless storage was cleared or removed.
4. The app can later send the note to a backend, but synchronization must be implemented separately.

This example uses real IndexedDB calls. It does not simulate storage, add artificial delays, use a web worker or register a service worker.

## Compare browser storage

| Feature | localStorage | sessionStorage | IndexedDB |
| --- | --- | --- | --- |
| Data | Strings; serialize objects yourself | Strings; serialize objects yourself | Structured objects, dates, files and blobs |
| Lifetime | Across visits until cleared or removed | Usually until its tab closes | Across visits until cleared or removed |
| Scope | Same origin, shared across tabs | Same origin within a tab | Same origin, accessible across tabs |
| Operations | Synchronous | Synchronous | Asynchronous |
| Lookup | Key | Key | Key, indexes and key ranges |
| Typical use | Non-sensitive preferences | Temporary non-sensitive form state | Offline records, drafts and pending submissions |
| Automatically sent to server | No | No | No |

An origin includes the scheme, host and port. Changing the localhost port gives the page a different storage origin.

## Run the example

Full runnable file: [IndexedDB notes app](../../indexeddb-practice/index.html).

From the SystemDesign directory, serve it at a stable local origin:

```bash
python3 -m http.server 3003 --directory indexeddb-practice
```

Open [the notes app](http://localhost:3003). This static server only delivers the HTML; it does not store your notes.

## Practice

1. Add two notes.
2. Refresh: both notes remain.
3. Close and reopen the page at the same origin: the notes normally remain.
4. Delete a note and refresh: it stays deleted.
5. In browser developer tools, open Application (or Storage) > IndexedDB > NotesDB > notes. Refresh that storage view if needed.

## Important terms

| Code | Meaning |
| --- | --- |
| `indexedDB.open("NotesDB", 1)` | Open or create version 1 of the database |
| `onupgradeneeded` | Set up the schema on initial creation or a version increase |
| `createObjectStore("notes", ...)` | Create a collection of note records |
| `keyPath: "id"` | Use each record's id property as its primary key |
| `autoIncrement: true` | Generate numeric keys automatically |
| `db.transaction(...)` | Group database operations that commit or abort together |
| `"readonly"` | Read without changing stored records |
| `"readwrite"` | Allow adding, updating or deleting records |
| `store.add(...)` | Insert a new record |
| `store.getAll()` | Retrieve all records; suitable for this small demo |
| `store.delete(id)` | Delete a record by its key |
| `transaction.oncomplete` | The transaction committed successfully |

An index helps retrieve records by another field, such as conversationId, without checking every record. This small app only needs primary keys, so it does not create an extra index.

## Execution flow

```text
Page opens → open database → create store if new → display saved notes
Submit     → readwrite transaction → add note → commit → refresh list
Delete     → readwrite transaction → delete by ID → commit → refresh list
```

Request callbacks run asynchronously on the page. A worker is not required. A write request succeeding is not the same as the entire transaction committing, so the app refreshes the list in transaction.oncomplete.

## Important limits and security

- Storage is local to this browser profile and origin; another device will not automatically have your notes.
- Users can clear browser data, private browsing is temporary, and browsers may evict best-effort storage. Do not treat this as an irreplaceable backup.
- IndexedDB does not automatically submit POST/PUT requests or synchronize with a server.
- Saving a record offline works without a worker if the page is already loaded. Reliably reopening an uncached page offline requires separate offline-page support.
- JavaScript running in your origin can access IndexedDB. It is not a safe hiding place for authentication tokens against XSS.
- Render note text with textContent, not innerHTML, so user input is not interpreted as HTML.
- For larger datasets, use indexes, key ranges and cursors rather than retrieving every record at once.

## Complete HTML code

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>IndexedDB Practice</title>
</head>
<body>
  <h1>My Notes</h1>

  <form id="noteForm">
    <input id="noteInput" placeholder="Write a note..." required>
    <button id="saveButton" disabled>Save note</button>
  </form>

  <p id="status">Opening database...</p>
  <ul id="notesList"></ul>

  <script>
    const form = document.querySelector("#noteForm");
    const input = document.querySelector("#noteInput");
    const saveButton = document.querySelector("#saveButton");
    const status = document.querySelector("#status");
    const list = document.querySelector("#notesList");

    let db;

    // 1. Open a database named "NotesDB", version 1.
    const openRequest = indexedDB.open("NotesDB", 1);

    // Runs when the database is first created or its version increases.
    openRequest.onupgradeneeded = (event) => {
      const database = event.target.result;

      // An object store is roughly like a table.
      database.createObjectStore("notes", {
        keyPath: "id",
        autoIncrement: true
      });
    };

    openRequest.onsuccess = (event) => {
      db = event.target.result;
      saveButton.disabled = false;
      showNotes();
    };

    openRequest.onerror = () => {
      status.textContent = "Could not open database.";
      console.error(openRequest.error);
    };

    // 2. Save a note.
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const text = input.value.trim();
      if (!text) return;

      const transaction = db.transaction("notes", "readwrite");
      const store = transaction.objectStore("notes");

      store.add({
        text: text,
        createdAt: new Date()
      });

      // Wait until the whole write transaction has committed.
      transaction.oncomplete = () => {
        input.value = "";
        showNotes();
      };

      transaction.onabort = () => {
        status.textContent = "Could not save the note.";
        console.error(transaction.error);
      };
    });

    // 3. Read all notes.
    function showNotes() {
      const transaction = db.transaction("notes", "readonly");
      const store = transaction.objectStore("notes");
      const request = store.getAll();

      request.onsuccess = () => {
        list.replaceChildren();

        request.result.forEach((note) => {
          const item = document.createElement("li");
          const text = document.createElement("span");
          const deleteButton = document.createElement("button");

          // Use textContent so note text is not interpreted as HTML.
          text.textContent = note.text + " ";
          deleteButton.textContent = "Delete";
          deleteButton.onclick = () => deleteNote(note.id);

          item.append(text, deleteButton);
          list.append(item);
        });

        status.textContent = `${request.result.length} note(s) stored`;
      };

      request.onerror = () => {
        status.textContent = "Could not read notes.";
        console.error(request.error);
      };
    }

    // 4. Delete one note using its ID.
    function deleteNote(id) {
      const transaction = db.transaction("notes", "readwrite");
      const store = transaction.objectStore("notes");

      store.delete(id);

      transaction.oncomplete = () => showNotes();

      transaction.onabort = () => {
        status.textContent = "Could not delete the note.";
        console.error(transaction.error);
      };
    }
  </script>
</body>
</html>
```

## Related notes

- [Service-worker storage and cache types](08-service-worker-storage.md)
- [Service workers and offline form submission](07-service-workers-offline-forms.md)
