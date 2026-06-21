
const API_URL = "http://localhost:3000";

const estAdmin = localStorage.getItem("is_admin") === "true";
const userId = localStorage.getItem("userId");

let idProfASupprimer = null;

const REGLES = {
    tarifBase: 100,
    seuilEleves: 5,
    bonusParEleve: 20
};

$(document).ready(function () {

    
    if (!estAdmin) {
        $("#contenuAdmin").hide();
        $("#messageAccesRefuse").show();
        return; 
    }

    chargerProfesseurs();
});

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

function chargerProfesseurs() {
    Promise.all([
        fetch(API_URL + "/users").then(r => r.json()),
        fetch(API_URL + "/seances").then(r => r.json())
    ])
        .then(function (resultats) {
            let profs = resultats[0];
            let seances = resultats[1];
            afficherProfesseurs(profs, seances);
        })
        .catch(function (erreur) {
            console.error("Erreur chargement professeurs :", erreur);
        });
}

function afficherProfesseurs(profs, seances) {
    let tbody = $("#tableProfesseurs");
    tbody.empty();

    profs.forEach(function (prof) {

        let seancesProf = seances.filter(function (s) { return s.profId === prof.id; });

        let seancesValidees = seancesProf.filter(function (s) { return s.statut === "Validée"; });

        let heuresValidees = seancesValidees.reduce(function (somme, s) {
            return somme + s.dureeHeures;
        }, 0);

        let montantValide = seancesValidees.reduce(function (somme, s) {
            return somme + calculerMontant(s.nbEleves, s.dureeHeures);
        }, 0);

        let badgeRole = prof.is_admin
            ? `<span class="badge bg-dark">Admin</span>`
            : `<span class="badge bg-secondary">Professeur</span>`;

        let btnSupprimer = prof.id === userId
            ? `<button class="btn btn-sm btn-outline-danger" disabled title="Impossible de se supprimer soi-même">
           <i class="bi bi-trash"></i>
         </button>`
            : `<button class="btn btn-sm btn-outline-danger" onclick="demanderSuppression('${prof.id}')">
           <i class="bi bi-trash"></i>
         </button>`;

        tbody.append(`
      <tr>
        <td><strong>${prof.name}</strong></td>
        <td style="font-size:.85rem;color:#666;">${prof.email}</td>
        <td>${seancesProf.length}</td>
        <td>${heuresValidees}h</td>
        <td>${formaterDH(montantValide)}</td>
        <td>${badgeRole}</td>
        <td>${btnSupprimer}</td>
      </tr>
    `);
    });
}

function formaterDH(montant) {
    return new Intl.NumberFormat("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(montant) + " DH";
}

function demanderSuppression(idProf) {
    idProfASupprimer = idProf;
    let modal = new bootstrap.Modal(document.getElementById("modalSupprimer"));
    modal.show();
}

function confirmerSuppression() {
    fetch(API_URL + "/users/" + idProfASupprimer, {
        method: "DELETE"
    })
        .then(function () {
            bootstrap.Modal.getInstance(document.getElementById("modalSupprimer")).hide();
            idProfASupprimer = null;
            chargerProfesseurs();
        })
        .catch(function (erreur) {
            console.error("Erreur suppression professeur :", erreur);
        });
}