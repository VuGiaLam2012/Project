import {
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

import { app } from "./firebase_conflig.js"; // ✅ FIX

// =======================
// LẤY DỮ LIỆU
// =======================
async function fetchMovieData() {
    const db = getFirestore(app);
    const snapshot = await getDocs(collection(db, "movie1"));

    let movies = [];
    snapshot.forEach(doc => {
        movies.push({
            id: doc.id,
            ...doc.data()
        });
    });

    return movies;
}

// =======================
// RENDER
// =======================
export async function renderData(containerId, moviesParam) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.error("Không tìm thấy container:", containerId);
        return;
    }

    const movies = moviesParam || await fetchMovieData();

    if (!movies || movies.length === 0) {
        container.innerHTML = `<p style="color:white">No movies found</p>`;
        return;
    }

    container.innerHTML = movies.map(movie => `
        <div class="movie-card">
            <a href="movie_details.html?id=${movie.id}">
                <img src="../assets/image/${movie.poster}" alt="${movie.title}">
            </a>
            <h3>${movie.title}</h3>
        </div>
    `).join("");
};

// =======================
// MAIN
// =======================
document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("search-input");
    const btn = document.getElementById("search-btn");

    if (!input || !btn) {
        console.error("Thiếu search input hoặc button");
        return;
    }

    renderData("movie-list");

    async function searchMovies() {
        const text = input.value.trim();

        if (text === "") {
            renderData("movie-list");
            return;
        }

        try {
            const db = getFirestore(app);

            const q = query(
                collection(db, "movie1"),
                where("title", ">=", text),
                where("title", "<=", text + "\uf8ff")
            );

            const snapshot = await getDocs(q);

            let movies = [];
            snapshot.forEach(doc => {
                movies.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            renderData("movie-list", movies);

        } catch (err) {
            console.error("Search error:", err);
        }
    }

    btn.addEventListener("click", searchMovies);

    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") searchMovies();
    });
});