

const API_URL = "http://localhost:3000";

const estAdmin = localStorage.getItem("is_admin") === "true";
const userId = localStorage.getItem("userId");


const REGLES = {
    tarifBase: 100,        
    seuilEleves: 5,       
    bonusParEleve: 20      
};

$(document).ready(function () {

    Promise.all([
        fetch(API_URL + "/users").then(r => r.json()),
        fetch(API_URL + "/seances").then(r => r.json())
    ])
        .then(function (resultats) {
            let profs = resultats[0];
            let seances = resultats[1];

            remplirFiltreProfs(profs);
            afficherPaiements(seances, profs);
        })
        .catch(function (erreur) {
            console.error("Erreur chargement paiements :", erreur);
        });

    $("#filtreProf").on("change", filtrer);
    $("#filtreStatut").on("change", filtrer);
});

function remplirFiltreProfs(profs) {
    let select = $("#filtreProf");

    if (estAdmin) {
        
        profs.forEach(function (prof) {
            select.append(`<option value="${prof.id}">${prof.name}</option>`);
        });
    } else {

        let moi = profs.find(function (p) { return p.id === userId; });
        if (moi) {
            select.append(`<option value="${moi.id}" selected>${moi.name}</option>`);
            select.prop("disabled", true); // on ne peut pas changer le filtre
        }
    }
}

function calculerTarifHoraire(nbEleves) {

    let bonus = 0;

    if (nbEleves > REGLES.seuilEleves) {
        let elevesSupplementaires = nbEleves - REGLES.seuilEleves;
        bonus = elevesSupplementaires * REGLES.bonusParEleve;
    }

    return REGLES.tarifBase + bonus;
}

function calculerMontant(nbEleves, dureeHeures) {
    return calculerTarifHoraire(nbEleves) * dureeHeures;
}

function afficherPaiements(seances, profs) {
    let tbody = $("#tablePaiements");
    let totalGeneral = 0;

    tbody.empty();

    if (seances.length === 0) {
        tbody.html(`<tr><td colspan="8" class="text-center text-muted py-4">Aucune séance trouvée.</td></tr>`);
        $("#totalGeneral").text("0 DH");
        return;
    }

    seances.forEach(function (seance) {

        let prof = profs.find(function (p) { return p.id === seance.profId; });

        if (!prof) return;

        let tarifHoraire = calculerTarifHoraire(seance.nbEleves);
        let montant = calculerMontant(seance.nbEleves, seance.dureeHeures);

        if (seance.statut === "Validée") {
            totalGeneral += montant;
        }

        let badgeStatut = creerBadge(seance.statut);

        tbody.append(`
      <tr>
        <td>${seance.date}</td>
        <td>${seance.matiere}</td>
        <td>${prof.name}</td>
        <td>${seance.nbEleves}</td>
        <td>${seance.dureeHeures}h</td>
        <td>${tarifHoraire} DH</td>
        <td><strong>${formaterDH(montant)}</strong></td>
        <td>${badgeStatut}</td>
      </tr>
    `);
    });

    $("#totalGeneral").html(`<strong>${formaterDH(totalGeneral)}</strong>`);
}

function filtrer() {
    let profChoisi = $("#filtreProf").val();
    let statutChoisi = $("#filtreStatut").val();

    Promise.all([
        fetch(API_URL + "/users").then(r => r.json()),
        fetch(API_URL + "/seances").then(r => r.json())
    ])
        .then(function (resultats) {
            let profs = resultats[0];
            let seances = resultats[1];

            let resultats2 = seances.filter(function (s) {
                let okProf = (profChoisi === "") || (s.profId === profChoisi);
                let okStatut = (statutChoisi === "") || (s.statut === statutChoisi);
                return okProf && okStatut;
            });

            afficherPaiements(resultats2, profs);
        });
}

function resetFiltres() {
    if (estAdmin) {
        $("#filtreProf").val("");
    }
    $("#filtreStatut").val("");

    Promise.all([
        fetch(API_URL + "/users").then(r => r.json()),
        fetch(API_URL + "/seances").then(r => r.json())
    ])
        .then(function (resultats) {
            afficherPaiements(resultats[1], resultats[0]);
        });
}

function formaterDH(montant) {
    return new Intl.NumberFormat("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(montant) + " DH";
}

function creerBadge(statut) {
    let couleur = statut === "Validée" ? "success" : "warning";
    return `<span class="badge bg-${couleur}">${statut}</span>`;
}