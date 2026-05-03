import {
    collection,
    getDocs,
    getFirestore,
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

import { app } from "./firebase_conflig.js";

export async function fetchMovieData() {
    try {
        const db = getFirestore(app);
        const querySnapshot = await getDocs(collection(db, "movie 1"));
        let movies = [];

        querySnapshot.forEach((doc) => {
            movies.push({
                id: doc.id,
                ...doc.data()
            });
        });

        console.log(movies);
        return movies;

    } catch (err) {
        console.error(err);
        return [];
    }
}

export async function renderMovieDetail() {
    const params = new URLSearchParams(window.location.search);
    const movieId = params.get("id");

    const container = document.getElementById("movie-detail");
    if (!container) return;

    if (!movieId) {
        container.innerHTML = `
            <p style="color:white;font-size:18px">
                Thiếu movie ID (ví dụ: ?id=1)
            </p>
        `;
        return;
    }

    const movies = await fetchMovieData();
    const movie = movies.find(m => m.id == movieId);

    if (!movie) {
        container.innerHTML = `
            <p style="color:white;font-size:18px">
                Movie không tồn tại
            </p>
        `;
        return;
    }

    const embedUrl = movie.url
        ? movie.url.includes("embed")
            ? movie.url
            : movie.url.replace("youtu.be/", "https://www.youtube.com/embed/")
        : "";

    container.innerHTML = `
        <div class="movie-detail-container">

            <div class="movie-poster">
                <img src="../assest/image/${movie.poster}" alt="${movie.title}">
            </div>

            <div class="movie-info">
                <h1>${movie.title}</h1>
                <p class="movie-description">
                    ${movie.description}
                </p>
            </div>

            ${embedUrl ? `
                <div class="movie-video">
                    <iframe 
                        width="100%" 
                        height="400" 
                        src="${embedUrl}"
                        frameborder="0"
                        allowfullscreen>
                    </iframe>
                </div>
            ` : ""}
        </div>
    `;
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("movie-detail")) {
        renderMovieDetail();
    }
});
