import axios from "axios";

const firstValue = (value, fallback = null) => {
  if (Array.isArray(value)) return value[0] ?? fallback;
  return value ?? fallback;
};

export const normalizeOpenLibraryBook = (book = {}) => {
  const openLibraryKey = book.key || book.openLibraryKey || null;
  const isbn = firstValue(book.isbn, book.isbn || null);
  const title = book.title || book.titulo || "Sin titulo";
  const author = firstValue(book.author_name, book.autor || "Autor desconocido");
  const coverId = book.cover_i || book.coverId || null;
  const firstSentence = firstValue(book.first_sentence, null);

  return {
    titulo: title,
    autor: author,
    anio: book.first_publish_year || book.anio || null,
    isbn,
    categoria: firstValue(book.subject, book.categoria || "General"),
    descripcion: firstSentence || book.descripcion || "Libro consultado desde Open Library",
    cantidad: Number(book.cantidad || 1),
    portada: book.portada || (coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null),
    fuente: "openlibrary",
    openLibraryKey,
  };
};

export const searchOpenLibraryBooks = async (query, limit = 20) => {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) return [];

  const response = await axios.get("https://openlibrary.org/search.json", {
    params: {
      q: cleanQuery,
      limit,
      fields: "key,title,author_name,first_publish_year,isbn,subject,first_sentence,cover_i",
    },
    timeout: 10000,
  });

  return (response.data?.docs || []).map(normalizeOpenLibraryBook);
};
