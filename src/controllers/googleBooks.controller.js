import { pool } from "../config/db.js";
import { searchGoogleBooks } from "../services/googleBooks.service.js";

export const searchExternalBooks = async (req, res) => {
  try {
    const { q } = req.query;
    console.log("QUERY:", req.query.q);

    if (!q) {
      return res.status(400).json({ message: "Falta parámetro de búsqueda" });
    }

    const books = await searchGoogleBooks(q);

    res.json(books);
  } catch (error) {
    res.status(500).json({ message: "Error en API externa" });
  }
};

export const getSuggestions = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 3) {
      return res.json([]);
    }

    // BUSCAR BD
    const [localBooks] = await pool.query(
      `SELECT titulo, descripcion, autor FROM libros 
       WHERE titulo LIKE ? OR autor LIKE ?`,
      [`%${q}%`, `%${q}%`]
    );

    // BUSCAR GOOGLE
    const googleBooks = await searchGoogleBooks(q);

    // FORMATO BD
    const localFormatted = localBooks.map((b) => ({
      titulo: b.titulo,
      descripcion: b.descripcion,
      autor: b.autor,
      fuente: "local",
    }));

    // FORMATO GOOGLE
    const googleFormatted = googleBooks.map((b) => ({
      titulo: b.titulo,
      descripcion: b.descripcion,
      autor: b.autor,
      portada: b.portada,
      fuente: "google",
    }));

    // FILTRAR DUPLICADOS
    const filteredGoogle = googleFormatted.filter(
      g => !localFormatted.some(
        l => l.titulo === g.titulo && l.autor === g.autor
      )
    );

    // UNIR 
    const result = [...localFormatted, ...filteredGoogle];

    res.json(result);

  } catch (error) {
    res.status(500).json({ message: "Error sugerencias" });
  }
};



