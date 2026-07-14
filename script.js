console.log("Welcome To Spotify");

// --- 1. INITIALIZE VARIABLES ---
let songIndex = 0;
let audioElement = new Audio('songs/1.mp3');
let masterPlay = document.getElementById('masterPlay');
let myProgressBar = document.getElementById('myProgressBar');
let gif = document.getElementById('gif');
let masterSongName = document.getElementById('masterSongName');
let currentTimeDisplay = document.getElementById('currentTime');
let durationDisplay = document.getElementById('duration');
let bigCover = document.getElementById('bigCover');

// --- 2. ADVANCED SONG DATABASE (10 SONGS) ---
let songs = [
    { songName: "Let Me Love You", filePath: "songs/1.mp3", coverPath: "cover1.jpg" },
    { songName: "Chahun Main Ya Naa", filePath: "songs/2.mp3", coverPath: "cover2.jpg" },
    { songName: "Saiyaara", filePath: "songs/3.mp3", coverPath: "cover3.jpg" },
    { songName: "Tum Ho Toh", filePath: "songs/4.mp3", coverPath: "cover4.jpg" },
    { songName: "Malang Sajna", filePath: "songs/5.mp3", coverPath: "cover5.jpg" },
    { songName: "Gehra Hua", filePath: "songs/6.mp3", coverPath: "cover6.jpg" },
    { songName: "Heeriye", filePath: "songs/7.mp3", coverPath: "cover7.jpg" },
    { songName: "O Maahi", filePath: "songs/8.mp3", coverPath: "cover8.jpg" },
    { songName: "Pehle Bhi Main", filePath: "songs/9.mp3", coverPath: "cover9.jpg" },
    { songName: "Satranga", filePath: "songs/10.mp3", coverPath: "cover10.jpg" }
];

// --- 3. HELPER FUNCTIONS ---
const formatTime = (time) => {
    if (isNaN(time)) return "00:00";
    let min = Math.floor(time / 60);
    let sec = Math.floor(time % 60);
    return `${min < 10 ? '0' + min : min}:${sec < 10 ? '0' + sec : sec}`;
};

const makeAllPlays = () => {
    Array.from(document.getElementsByClassName('songItemPlay')).forEach((element) => {
        element.classList.replace('fa-circle-pause', 'fa-circle-play');
    });
};

const removeActiveClass = () => {
    Array.from(document.getElementsByClassName('songItem')).forEach((element) => {
        element.classList.remove('active');
    });
};

// --- 4. UI UPDATE LOGIC (Covers, Rotation, & Icons) ---
const updateUI = () => {
    // 1. Update Master Text & Big Cover
    masterSongName.innerText = songs[songIndex].songName;
    bigCover.src = songs[songIndex].coverPath;

    // 2. Sync Master Button & GIF
    if (audioElement.paused) {
        masterPlay.classList.replace('fa-circle-pause', 'fa-circle-play');
        gif.style.opacity = 0;
        bigCover.classList.remove('rotating'); // Stop Rotation
    } else {
        masterPlay.classList.replace('fa-circle-play', 'fa-circle-pause');
        gif.style.opacity = 1;
        bigCover.classList.add('rotating'); // Start Rotation
    }

    // 3. Sync List Icons & Highlights
    makeAllPlays();
    let currentIcon = document.getElementById(songIndex);
    if (!audioElement.paused && currentIcon) {
        currentIcon.classList.replace('fa-circle-play', 'fa-circle-pause');
    }

    removeActiveClass();
    let items = document.getElementsByClassName('songItem');
    if(items[songIndex]) items[songIndex].classList.add('active');
};

// --- 5. FILTER & SEARCH LOGIC ---

// All / Music Pill Toggle
window.filterContent = (category) => {
    const pills = document.querySelectorAll('.pill');
    pills.forEach(p => p.classList.remove('active'));
    event.target.classList.add('active');

    const greetSection = document.getElementById('greet-section');
    const sectionTitle = document.getElementById('section-title');

    if (category === 'all') {
        greetSection.style.display = "block";
        sectionTitle.innerText = "Best Of NCS";
    } else {
        greetSection.style.display = "none";
        sectionTitle.innerText = "All Your Songs";
    }
};

// Live Search
window.searchSongs = () => {
    let input = document.getElementById('songSearch').value.toUpperCase();
    let items = document.getElementsByClassName('songItem');

    Array.from(items).forEach(item => {
        let text = item.querySelector('.songName').innerText.toUpperCase();
        item.style.display = text.includes(input) ? "" : "none";
    });
};

// --- 6. CORE AUDIO CONTROLS ---

masterPlay.addEventListener('click', () => {
    audioElement.paused ? audioElement.play() : audioElement.pause();
    updateUI();
});

// List Item Click
Array.from(document.getElementsByClassName('songItemPlay')).forEach((element) => {
    element.addEventListener('click', (e) => {
        let clickedIndex = parseInt(e.target.id);
        if (songIndex === clickedIndex) {
            audioElement.paused ? audioElement.play() : audioElement.pause();
        } else {
            songIndex = clickedIndex;
            audioElement.src = songs[songIndex].filePath;
            audioElement.currentTime = 0;
            audioElement.play();
        }
        updateUI();
    });
});

// Next / Previous
document.getElementById('next').addEventListener('click', () => {
    songIndex = (songIndex + 1) % songs.length;
    audioElement.src = songs[songIndex].filePath;
    audioElement.play();
    updateUI();
});

document.getElementById('previous').addEventListener('click', () => {
    songIndex = (songIndex - 1 + songs.length) % songs.length;
    audioElement.src = songs[songIndex].filePath;
    audioElement.play();
    updateUI();
});

// --- 7. PROGRESS & METADATA ---

audioElement.addEventListener('timeupdate', () => {
    myProgressBar.value = parseInt((audioElement.currentTime / audioElement.duration) * 100);
    currentTimeDisplay.innerText = formatTime(audioElement.currentTime);
});

myProgressBar.addEventListener('input', () => {
    audioElement.currentTime = (myProgressBar.value * audioElement.duration) / 100;
});

audioElement.addEventListener('loadedmetadata', () => {
    durationDisplay.innerText = formatTime(audioElement.duration);
});

audioElement.addEventListener('ended', () => {
    document.getElementById('next').click();
});

// Load durations for the song list
const updateListDurations = () => {
    songs.forEach((song, index) => {
        let tempAudio = new Audio(song.filePath);
        tempAudio.addEventListener('loadedmetadata', () => {
            let display = document.getElementById(`dur-${index}`);
            if (display) display.innerText = formatTime(tempAudio.duration);
        });
    });
};
updateListDurations();

// ================= LIBRARY SYSTEM =================

// ✅ Load saved songs from localStorage
let library = JSON.parse(localStorage.getItem("library")) || [];

// ✅ Select all like buttons
let likeButtons = document.querySelectorAll(".likeIcon");

// ✅ Show library on page load
updateLibraryUI();

// ✅ Set heart state on load (important)
likeButtons.forEach((btn) => {
    let songName = btn.closest(".songItem").querySelector(".songName").innerText;

    if (library.includes(songName)) {
        btn.classList.add("liked", "fa-solid");
        btn.classList.remove("fa-regular");
    }
});

// ✅ Like button click
likeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {

        // Toggle heart UI
        btn.classList.toggle("liked");
        btn.classList.toggle("fa-regular");
        btn.classList.toggle("fa-solid");

        let songName = btn.closest(".songItem").querySelector(".songName").innerText;

        // Add / remove from library
        if (btn.classList.contains("liked")) {
            if (!library.includes(songName)) {
                library.push(songName);
            }
        } else {
            library = library.filter(song => song !== songName);
        }

        // Save in localStorage
        localStorage.setItem("library", JSON.stringify(library));

        // Update sidebar UI
        updateLibraryUI();
    });
});

// ✅ Function to show songs in sidebar
function updateLibraryUI() {
    let libContainer = document.getElementById("libraryList");
    libContainer.innerHTML = "";

    if (library.length === 0) {
        libContainer.innerHTML = "<p>No liked songs</p>";
        return;
    }

    library.forEach(song => {

        let div = document.createElement("div");
        div.classList.add("library-item");

        div.innerHTML = `
            <i class="fa-solid fa-heart"></i>
            <span>${song}</span>
        `;

        libContainer.appendChild(div);
    });
}
// ================= SHOW / HIDE LIBRARY =================

let libraryBtn = document.getElementById("libraryBtn");
let librarySection = document.querySelector(".library");
let musicSection = document.getElementById("music-section");
let homeBtn = document.querySelector(".fa-house");

// Show Library
libraryBtn.addEventListener("click", () => {
    librarySection.style.display = "block";
    musicSection.style.display = "none";
});

// Show Home
homeBtn.addEventListener("click", () => {
    librarySection.style.display = "none";
    musicSection.style.display = "block";
});

window.addEventListener("load", function () {

    console.log("✅ Page Loaded");

    let greeting = document.getElementById("greeting");

    if (!greeting) {
        console.log("❌ greeting not found");
        return;
    }

    let hour = new Date().getHours();
    console.log("Current Hour:", hour);

    if (hour >= 5 && hour < 12) {
        greeting.innerText = "Good morning";
    } 
    else if (hour >= 12 && hour < 17) {
        greeting.innerText = "Good afternoon";
    } 
    else if (hour >= 17 && hour < 21) {
        greeting.innerText = "Good evening";
    } 
    else {
        greeting.innerText = "Good night";
    }

    console.log("✅ Greeting Updated");
});

// Get elements
let volumeBar = document.getElementById("volumeBar");
let volumeIcon = document.querySelector(".volume-control i");

// Use SAME audioElement (important)
volumeBar.addEventListener("input", () => {
    audioElement.volume = volumeBar.value / 100;

    // Change icon based on volume
    if (audioElement.volume == 0) {
        volumeIcon.className = "fa-solid fa-volume-xmark";
    } 
    else if (audioElement.volume < 0.5) {
        volumeIcon.className = "fa-solid fa-volume-low";
    } 
    else {
        volumeIcon.className = "fa-solid fa-volume-high";
    }
});

volumeIcon.addEventListener("click", () => {
    audioElement.muted = !audioElement.muted;

    if (audioElement.muted) {
        volumeIcon.className = "fa-solid fa-volume-xmark";
    } else {
        volumeIcon.className = "fa-solid fa-volume-high";
    }
});
