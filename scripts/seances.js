
const API_URL = "http://localhost:3000";

const estAdmin = localStorage.getItem("is_admin") === "true";
const userId = localStorage.getItem("userId");

let idSeanceASupprimer = null;

let listeProfs = [];

const REGLES = {
    tarifBase: 100,
    seuilEleves: 5,
    bonusParEleve: 20
};

$(document).ready(function () {

    if (estAdmin) {
        $("#conteneurFiltreProf").show();
        $("#champ-professeur").show();
    }

   
    chargerProfs().then(function () {
        chargerSeances();
    });

    $("#filtreStatut").on("change", filtrerSeances);
    $("#filtreProf").on("change", filtrerSeances);
    $("#filtreRecherche").on("input", filtrerSeances);

});

function chargerProfs() {
    return fetch(API_URL + "/users")
        .then(function (reponse) {
            return reponse.json();
        })
        .then(function (profs) {

            listeProfs = profs;

            
            if (estAdmin) {
                profs.forEach(function (prof) {
                    $("#filtreProf").append(
                        `<option value="${prof.id}">${prof.name}</option>`
                    );
                    $("#seance-prof").append(
                        `<option value="${prof.id}">${prof.name}</option>`
                    );
                });
            }

        })
        .catch(function (erreur) {
            console.error("Erreur chargement professeurs :", erreur);
        });
}

function chargerSeances() {
    fetch(API_URL + "/seances")
        .then(function (reponse) {
            return reponse.json();
        })
        .then(function (seances) {

            let seancesAffichees = estAdmin
                ? seances
                : seances.filter(function (s) { return s.profId === userId; });

            afficherSeances(seancesAffichees);
        })
        .catch(function (erreur) {
            console.error("Erreur chargement séances :", erreur);
            $("#tableSeances").html(
                `<tr><td colspan="9" class="text-center text-danger">Impossible de charger les séances.</td></tr>`
            );
        });
}

function calculerTarifHoraire(nbEleves) {
    let bonus = 0;
    if (nbEleves > REGLES.seuilEleves) {
        bonus = (nbEleves - REGLES.seuilEleves) * REGLES.bonusParEleve;
    }
    return REGLES.tarifBase + bonus;
}

function calculerMontant(nbEleves, dureeHeures) {
    return calculerTarifHoraire(nbEleves) * dureeHeures;
}

function afficherSeances(seances) {
    let tbody = $("#tableSeances");
    tbody.empty();

    if (seances.length === 0) {
        tbody.html(
            `<tr><td colspan="9" class="text-center text-muted py-4">Aucune séance trouvée.</td></tr>`
        );
        return;
    }

    seances.forEach(function (seance) {

        let prof = listeProfs.find(function (p) {
            return p.id === seance.profId;
        });
        let nomProf = prof ? prof.name : "Inconnu";

        let tarifHoraire = calculerTarifHoraire(seance.nbEleves);
        let montant = calculerMontant(seance.nbEleves, seance.dureeHeures);

        let badgeStatut = creerBadgeStatut(seance.statut);

        
        let actions = "";

        if (seance.statut === "En attente") {

            if (estAdmin) {
                actions += `
          <button class="btn btn-sm btn-outline-success me-1" title="Valider"
            onclick="validerSeance('${seance.id}')">
            <i class="bi bi-check-lg"></i>
          </button>
        `;
            }

            if (estAdmin || seance.profId === userId) {
                actions += `
          <button class="btn btn-sm btn-outline-secondary me-1" title="Modifier"
            onclick="ouvrirModalModification('${seance.id}')">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" title="Supprimer"
            onclick="demanderSuppression('${seance.id}')">
            <i class="bi bi-trash"></i>
          </button>
        `;
            }

        } else {
            actions = `<span class="text-muted" title="Séance validée, non modifiable"><i class="bi bi-lock"></i></span>`;
        }

        let ligne = `
      <tr>
        <td>${seance.date}</td>
        <td>${seance.matiere}</td>
        <td>${nomProf}</td>
        <td>${seance.nbEleves}</td>
        <td>${seance.dureeHeures}h</td>
        <td>${tarifHoraire} DH</td>
        <td><strong>${montant.toFixed(2)} DH</strong></td>
        <td>${badgeStatut}</td>
        <td>${actions}</td>
      </tr>
    `;

        tbody.append(ligne);
    });
}

function creerBadgeStatut(statut) {
    let couleur = statut === "Validée" ? "success" : "warning";
    return `<span class="badge bg-${couleur}">${statut}</span>`;
}

function filtrerSeances() {

    let statutChoisi = $("#filtreStatut").val();
    let profChoisi = $("#filtreProf").val();
    let motCle = $("#filtreRecherche").val().toLowerCase();

    fetch(API_URL + "/seances")
        .then(function (reponse) {
            return reponse.json();
        })
        .then(function (seances) {

            if (!estAdmin) {
                seances = seances.filter(function (s) { return s.profId === userId; });
            }

            let resultats = seances.filter(function (seance) {

                let okStatut = (statutChoisi === "") || (seance.statut === statutChoisi);
                let okProf = (profChoisi === "") || (seance.profId === profChoisi);
                let okMotCle = (motCle === "") || seance.matiere.toLowerCase().includes(motCle);

                return okStatut && okProf && okMotCle;
            });

            afficherSeances(resultats);
        });
}

function resetFiltres() {
    $("#filtreStatut").val("");
    $("#filtreProf").val("");
    $("#filtreRecherche").val("");
    chargerSeances();
}


function ouvrirModalAjout() {
    $("#formSeance")[0].reset();
    $("#seance-id").val(""); 
    $("#modalSeanceTitre").text("Nouvelle séance");
    effacerErreurs();
}

function ouvrirModalModification(idSeance) {

    fetch(API_URL + "/seances/" + idSeance)
        .then(function (reponse) {
            return reponse.json();
        })
        .then(function (seance) {

            $("#modalSeanceTitre").text("Modifier la séance");

            $("#seance-id").val(seance.id);
            $("#seance-matiere").val(seance.matiere);
            $("#seance-date").val(seance.date);
            $("#seance-nbEleves").val(seance.nbEleves);
            $("#seance-dureeHeures").val(seance.dureeHeures);

            if (estAdmin) {
                $("#seance-prof").val(seance.profId);
            }

            effacerErreurs();

            let modal = new bootstrap.Modal(document.getElementById("modalSeance"));
            modal.show();
        });
}

function validerFormulaire() {
    let erreurs = 0;
    effacerErreurs();

    if (estAdmin && $("#seance-prof").val() === "") {
        $("#err-prof").text("Veuillez choisir un professeur.");
        erreurs++;
    }
    if ($("#seance-matiere").val().trim() === "") {
        $("#err-matiere").text("La matière est obligatoire.");
        erreurs++;
    }
    if ($("#seance-date").val() === "") {
        $("#err-date").text("Veuillez choisir une date.");
        erreurs++;
    }
    if ($("#seance-nbEleves").val() === "" || Number($("#seance-nbEleves").val()) <= 0) {
        $("#err-nbEleves").text("Veuillez entrer un nombre d'élèves valide.");
        erreurs++;
    }
    if ($("#seance-dureeHeures").val() === "" || Number($("#seance-dureeHeures").val()) <= 0) {
        $("#err-dureeHeures").text("Veuillez entrer une durée valide.");
        erreurs++;
    }

    return erreurs === 0;
}

function effacerErreurs() {
    $("#err-prof").text("");
    $("#err-matiere").text("");
    $("#err-date").text("");
    $("#err-nbEleves").text("");
    $("#err-dureeHeures").text("");
}

function sauvegarderSeance() {

    if (!validerFormulaire()) return;

    let idExistant = $("#seance-id").val();

    let profId = estAdmin ? $("#seance-prof").val() : userId;

    let seance = {
        profId: profId,
        matiere: $("#seance-matiere").val().trim(),
        date: $("#seance-date").val(),
        nbEleves: Number($("#seance-nbEleves").val()),
        dureeHeures: Number($("#seance-dureeHeures").val()),
        statut: "En attente"
    };

    if (idExistant !== "") {
        modifierSeance(idExistant, seance);
    } else {
        ajouterSeance(seance);
    }
}

function ajouterSeance(seance) {
    fetch(API_URL + "/seances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seance)
    })
        .then(function (reponse) {
            return reponse.json();
        })
        .then(function () {
            bootstrap.Modal.getInstance(document.getElementById("modalSeance")).hide();
            chargerSeances();
        })
        .catch(function (erreur) {
            console.error("Erreur ajout séance :", erreur);
        });
}

function modifierSeance(id, seance) {
    fetch(API_URL + "/seances/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seance)
    })
        .then(function (reponse) {
            return reponse.json();
        })
        .then(function () {
            bootstrap.Modal.getInstance(document.getElementById("modalSeance")).hide();
            chargerSeances();
        })
        .catch(function (erreur) {
            console.error("Erreur modification séance :", erreur);
        });
}

function validerSeance(idSeance) {
    fetch(API_URL + "/seances/" + idSeance, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut: "Validée" })
    })
        .then(function (reponse) {
            return reponse.json();
        })
        .then(function () {
            chargerSeances();
        })
        .catch(function (erreur) {
            console.error("Erreur validation séance :", erreur);
        });
}

function demanderSuppression(idSeance) {
    idSeanceASupprimer = idSeance;
    let modal = new bootstrap.Modal(document.getElementById("modalSupprimer"));
    modal.show();
}

function confirmerSuppression() {
    fetch(API_URL + "/seances/" + idSeanceASupprimer, {
        method: "DELETE"
    })
        .then(function () {
            bootstrap.Modal.getInstance(document.getElementById("modalSupprimer")).hide();
            idSeanceASupprimer = null;
            chargerSeances();
        })
        .catch(function (erreur) {
            console.error("Erreur suppression séance :", erreur);
        });
}