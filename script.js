const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
let stars = [];

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(150, Math.max(70, Math.floor(innerWidth * innerHeight / 11000)));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.15 + .15,
    a: Math.random() * .55 + .12,
    s: Math.random() * .012 + .003
  }));
}

function draw(time) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const star of stars) {
    star.y += star.s * 12;
    if (star.y > innerHeight + 3) star.y = -3;
    const alpha = star.a + Math.sin(time * .0015 + star.x) * .12;
    ctx.beginPath();
    ctx.fillStyle = `rgba(122, 189, 236, ${Math.max(.05, alpha)})`;
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < stars.length; i++) {
    for (let j = i + 1; j < stars.length; j++) {
      const dx = stars[i].x - stars[j].x;
      const dy = stars[i].y - stars[j].y;
      const distance = Math.hypot(dx, dy);
      if (distance < 105) {
        ctx.strokeStyle = `rgba(94, 177, 235, ${(1 - distance / 105) * .075})`;
        ctx.lineWidth = .6;
        ctx.beginPath();
        ctx.moveTo(stars[i].x, stars[i].y);
        ctx.lineTo(stars[j].x, stars[j].y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(draw);
}

resize();
addEventListener("resize", resize);
requestAnimationFrame(draw);

const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

const presence = document.getElementById("presence");
const musicButton = document.getElementById("musicButton");
const welcomeScreen = document.getElementById("welcomeScreen");
const enterButton = document.getElementById("enterButton");
const welcomeClock = document.getElementById("welcomeClock");
const profileQuote = document.getElementById("profileQuote");
const quoteText = document.getElementById("quoteText");
const playerPanel = document.querySelector(".player");
const musicStatus = document.getElementById("musicStatus");
const volume = document.getElementById("volume");
const volumeValue = document.getElementById("volumeValue");
const muteButton = document.getElementById("muteButton");
const playToggle = document.getElementById("playToggle");
const localMusic = document.getElementById("localMusic");
let hasEntered = false;
let isMuted = false;

const quoteWords = quoteText.textContent.trim().split(/\s+/);
quoteText.textContent = "";
quoteWords.forEach((word, index) => {
  const wordElement = document.createElement("span");
  wordElement.className = "quote-word";
  wordElement.textContent = word + (index < quoteWords.length - 1 ? " " : "");
  wordElement.style.animationDelay = `${index * 0.16}s`;
  quoteText.appendChild(wordElement);
});
profileQuote.style.setProperty("--cite-delay", `${quoteWords.length * 0.16}s`);

const welcomeClockFormatter = new Intl.DateTimeFormat("tr-TR", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit"
});

function updateWelcomeClock() {
  const now = new Date();
  welcomeClock.dateTime = now.toISOString();
  welcomeClock.textContent = welcomeClockFormatter.format(now);
}

updateWelcomeClock();
window.setInterval(updateWelcomeClock, 1000);

function updateVolume() {
  const level = Number(volume.value);
  volumeValue.textContent = `${level}%`;
  volume.style.background = `linear-gradient(90deg, #44aef1 ${level}%, #10294a ${level}%)`;
  if (level === 0) isMuted = true;
  else isMuted = false;
  localMusic.volume = level / 100;
  localMusic.muted = isMuted;
  muteButton.textContent = isMuted ? "◖̸" : "◖";
  muteButton.setAttribute("aria-label", isMuted ? "Sesi aç" : "Sesi kapat");
}

volume.addEventListener("input", updateVolume);
updateVolume();

muteButton.addEventListener("click", () => {
  isMuted = !isMuted;
  localMusic.muted = isMuted;
  muteButton.textContent = isMuted ? "◖̸" : "◖";
  muteButton.setAttribute("aria-label", isMuted ? "Sesi aç" : "Sesi kapat");
});

localMusic.addEventListener("play", () => {
  playerPanel.classList.add("is-playing");
  musicStatus.textContent = "ŞİMDİ ÇALIYOR";
  playToggle.textContent = "Ⅱ";
  playToggle.setAttribute("aria-label", "Müziği duraklat");
  playToggle.title = "Müziği duraklat";
});
localMusic.addEventListener("pause", () => {
  playerPanel.classList.remove("is-playing");
  musicStatus.textContent = "DURAKLATILDI";
  playToggle.textContent = "▶";
  playToggle.setAttribute("aria-label", "Müziği oynat");
  playToggle.title = "Müziği oynat";
});
localMusic.addEventListener("error", () => {
  showToast("Müzik yüklenemedi; sayfayı yenile");
});

function toggleAudio() {
  if (localMusic.paused) {
    localMusic.play().catch(error => {
      console.warn("MP3 başlatılamadı:", error);
      showToast("Müzik başlatılamadı; tekrar dene");
    });
  } else {
    localMusic.pause();
  }
}

welcomeScreen.addEventListener("click", () => {
  if (hasEntered) return;
  hasEntered = true;
  document.body.classList.remove("gate-closed");
  welcomeScreen.classList.add("leaving");
  profileQuote.classList.add("is-visible");
  enterButton.disabled = true;
  enterButton.querySelector("span").textContent = "HOŞ GELDİN";
  if (localMusic.src) toggleAudio();
  window.setTimeout(() => welcomeScreen.remove(), 650);
});

musicButton.addEventListener("click", event => {
  event.preventDefault();
  toggleAudio();
});

playToggle.addEventListener("click", () => {
  toggleAudio();
});

document.querySelectorAll(".copy-action").forEach((button) => {
  button.addEventListener("click", async (event) => {
    event.preventDefault();
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      showToast(button.dataset.copy === "fv2a" ? "Discord kullanıcı adı kopyalandı" : "Discord ID kopyalandı");
    } catch (error) {
      console.warn("Panoya kopyalanamadı:", error);
      showToast("Kopyalama izni verilemedi");
    }
  });
});

document.addEventListener("pointermove", event => {
  document.body.style.setProperty("--pointer-x", `${event.clientX}px`);
  document.body.style.setProperty("--pointer-y", `${event.clientY}px`);
}, { passive: true });

document.getElementById("shareButton").addEventListener("click", async event => {
  event.preventDefault();
  const shareData = { title: "Silence", text: "Silence profilime göz at:", url: location.href };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.warn("Profil paylaşılamadı:", error);
        showToast("Paylaşım açılamadı");
      }
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(location.href);
    showToast("Profil bağlantısı kopyalandı");
  } catch (error) {
    console.warn("Profil bağlantısı kopyalanamadı:", error);
    showToast("Bağlantı kopyalanamadı");
  }
});

async function syncDiscord() {
  try {
    const response = await fetch("https://api.lanyard.rest/v1/users/375312395947474944", {
      cache: "no-store"
    });
    if (!response.ok) return;

    const payload = await response.json();
    if (!payload.success || !payload.data) return;

    const data = payload.data;
    const user = data.discord_user;
    const name = user.global_name || user.username || "Silence";

    document.querySelector("h1").textContent = name.toUpperCase();
    document.title = name;
    document.querySelector(".discord").innerHTML =
      `${user.username} : <b>dc.gg/fv2a</b>`;

    const avatar = document.getElementById("discordAvatar");
    const fallbackSvg = avatar.nextElementSibling;
    if (user.avatar) {
      const extension = user.avatar.startsWith("a_") ? "gif" : "png";
      avatar.src = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${extension}?size=256`;
      avatar.hidden = false;
      fallbackSvg.hidden = true;
    } else {
      avatar.src = `https://cdn.discordapp.com/embed/avatars/${Number(user.discriminator || 0) % 6}.png`;
    }

    const statusMap = {
      online: "Aktif",
      idle: "Boşta",
      dnd: "Rahatsız Etmeyin",
      offline: "Çevrimdışı"
    };
    const statusColors = {
      online: "#3ed69c",
      idle: "#f1b84b",
      dnd: "#ed5c68",
      offline: "#53657a"
    };
    presence.textContent = statusMap[data.discord_status] || "Çevrimdışı";
    document.body.dataset.discordStatus = data.discord_status || "offline";
    document.querySelector(".status").style.background =
      statusColors[data.discord_status] || statusColors.offline;

    const activity = data.activities && data.activities.find(item => item.type !== 4);
    if (activity) {
      document.querySelector(".activity strong").textContent = activity.name;
      document.querySelector(".activity small").textContent =
        activity.details || activity.state || "Discord aktivitesi";
      if (activity.assets && activity.assets.large_image) {
        const image = activity.assets.large_image;
        const assetUrl = image.startsWith("mp:")
          ? `https://media.discordapp.net/${image.slice(3)}`
          : `https://cdn.discordapp.com/app-assets/${activity.application_id}/${image}.png`;
        document.querySelector(".app-icon").style.backgroundImage = `url("${assetUrl}")`;
        document.querySelector(".app-icon").textContent = "";
        document.querySelector(".app-icon").style.backgroundSize = "cover";
      }
    } else {
      document.querySelector(".activity strong").textContent =
        statusMap[data.discord_status] || "Çevrimdışı";
      document.querySelector(".activity small").textContent = "Discord'da görünür";
      document.querySelector(".app-icon").style.backgroundImage = "";
      document.querySelector(".app-icon").textContent = "PC";
    }
  } catch (error) {
    console.warn("Discord durumu alınamadı:", error);
  }
}

syncDiscord();
setInterval(syncDiscord, 30000);

