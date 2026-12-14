const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".nav");

menuButton.addEventListener("click", () => {
  const open = menuButton.classList.toggle("open");
  navigation.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton.classList.remove("open");
    navigation.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

const paints = [...document.querySelectorAll(".paint")];
const story = document.querySelector(".story");
const collection = document.querySelector(".collection");

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function updateScrollArt() {
  const progress = clamp(window.scrollY / Math.max(document.body.scrollHeight - window.innerHeight, 1), 0, 1);
  paints[0].style.setProperty("--paint-scale", String(.25 + progress * 1.2));
  paints[1].style.setProperty("--paint-scale", String(.18 + progress * 1.05));
  paints[2].style.setProperty("--paint-scale", String(.12 + progress * .9));

  paints.forEach((paint, index) => {
    paint.style.transform = `scale(${.25 + progress * (1.15 - index * .12)}) translate3d(${Math.sin(progress * 6 + index) * 18}px, ${progress * (index % 2 ? -40 : 50)}px, 0) rotate(${progress * 90 + index * 30}deg)`;
  });

  if (story && collection) {
    const storyRect = story.getBoundingClientRect();
    const storyProgress = clamp((window.innerHeight - storyRect.top) / (window.innerHeight + storyRect.height), 0, 1);
    story.querySelector(".story-image img").style.transform = `scale(${1.02 + storyProgress * .08}) translateY(${(storyProgress - .5) * 18}px)`;
  }

  if (collection) {
    const cards = collection.querySelectorAll(".product-card");
    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      if (rect && rect.top < window.innerHeight) {
        card.style.setProperty("--drift", `${clamp((window.innerHeight - rect.top) / 12, 0, 18)}px`);
      }
    });
  }
}

window.addEventListener("scroll", updateScrollArt, { passive: true });
window.addEventListener("resize", updateScrollArt);
updateScrollArt();
