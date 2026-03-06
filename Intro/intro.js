const logoScreen = document.getElementById("logoScreen");
const video = document.getElementById("video");
const enterScreen = document.getElementById("enterScreen");
const enterBtn = document.querySelector(".enter-btn");

let started = false; // tránh chạy 2 lần

function startVideo() {

    if (started) return;
    started = true;

    video.muted = false;

    logoScreen.style.opacity = "0";

    setTimeout(() => {
        logoScreen.style.display = "none";
    }, 600);

    video.play().catch(err => {
        console.log("Video play error:", err);
    });
}

/* click PC */
logoScreen.addEventListener("click", startVideo);

/* mobile */
logoScreen.addEventListener("touchstart", startVideo);


/* VIDEO KẾT THÚC */

video.addEventListener("ended", () => {

    enterScreen.style.opacity = "1";
    enterScreen.style.pointerEvents = "auto";

    // ⏱ tự chuyển sau 5s
    setTimeout(() => {
        window.location.href = "../index.html";
    }, 5000);

});


/* BẤM NÚT */

enterBtn.addEventListener("click", (e) => {

    e.preventDefault();

    window.location.href = "../index.html";

});