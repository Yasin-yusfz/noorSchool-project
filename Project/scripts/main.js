const menuToggle = document.querySelector('.menu-toggle');
const hamburgerMenu = document.querySelector(".hamburger-menu");
const backDrop = document.querySelector(".backDrop");

menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('open');
    hamburgerMenu.classList.toggle('hamburger-menu--active');
    backDrop.classList.toggle("backDrop--show");
});