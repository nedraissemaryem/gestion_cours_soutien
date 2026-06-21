$(document).ready(() => {

    let username = localStorage.getItem("username");
    let uri = window.location.pathname;

    let surPageAccueil = uri.endsWith("index.html") || uri.endsWith("/");

    if (username != undefined) {
        $("#connexionBtn").hide();
        $("#navbarDarkDropdownMenuLink").text(`Bonjour ${username}`);
        $("#navbarNavDarkDropdown").show();

    } else {
        $("#navbarNavDarkDropdown").hide();
        $("#connexionBtn").show();

        if (!surPageAccueil) {
            window.location.href = "../index.html";
        }
    }
});

function deconnexion() {
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
    localStorage.removeItem("is_admin");
    window.location.href = "../index.html";
}