
const API_URL = "http://localhost:3000";


const REGLES = {
    tarifBase: 100,
    seuilEleves: 5,
    bonusParEleve: 20
};


$(document).ready(function () {

    let nomConnecte = localStorage.getItem("username");
    $("#nomUtilisateur").text(nomConnecte);

    chargerDashboard();
});

function chargerDashboard() {

    Promise.all([
        fetch(API_URL + "/seances").then(r => r.json()),
        fetch(API_URL + "/users").then(r => r.json())
    ])
        .then(function (resultats) {


            let seances = resultats[0];
            let profs = resultats[1];

            afficherStatistiques(seances);
            afficherDernieresSeances(seances, profs);
            afficherClassementProfesseurs(seances, profs);
        })
        .catch(function (erreur) {
            console.error("Erreur chargement dashboard :", erreur);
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


function afficherStatistiques(seances) {

    let total = seances.length;

    let enAttente = seances.filter(function (s) { return s.statut === "En attente"; }).length;
    let validees = seances.filter(function (s) { return s.statut === "Validée"; }).length;

    let montantTotal = seances
        .filter(function (s) { return s.statut === "Validée"; })
        .reduce(function (somme, s) {
            return somme + calculerMontant(s.nbEleves, s.dureeHeures);
        }, 0);

    $("#stat-total").text(total);
    $("#stat-attente").text(enAttente);
    $("#stat-validees").text(validees);
    $("#stat-montant").text(formaterDH(montantTotal));
}

function afficherDernieresSeances(seances, profs) {

    let tbody = $("#tableDernieresSeances");
    tbody.empty();

    let dernieres = seances.slice(-5).reverse(); 

    dernieres.forEach(function (seance) {

        let prof = profs.find(function (p) { return p.id === seance.profId; });
        let nomProf = prof ? prof.name : "Inconnu";

        let badge = creerBadge(seance.statut);

        tbody.append(`
      <tr>
        <td>${seance.matiere}</td>
        <td>${nomProf}</td>
        <td>${seance.date}</td>
        <td>${badge}</td>
      </tr>
    `);
    });
}

function afficherClassementProfesseurs(seances, profs) {

    let conteneur = $("#listeProfesseurs");
    conteneur.empty();

    profs.forEach(function (prof) {

        let seancesValidees = seances.filter(function (s) {
            return s.profId === prof.id && s.statut === "Validée";
        });

        let nbSeances = seances.filter(function (s) { return s.profId === prof.id; }).length;

        let heuresTotales = seancesValidees.reduce(function (somme, s) {
            return somme + s.dureeHeures;
        }, 0);

        let montantTotal = seancesValidees.reduce(function (somme, s) {
            return somme + calculerMontant(s.nbEleves, s.dureeHeures);
        }, 0);

        conteneur.append(`
      <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
        <div>
          <p class="mb-0" style="font-size:.9rem;font-weight:500;">${prof.name}</p>
          <small class="text-muted">${nbSeances} séance(s) · ${heuresTotales}h validées</small>
        </div>
        <span class="badge bg-dark">
          ${formaterDH(montantTotal)}
        </span>
      </div>
    `);
    });
}

function creerBadge(statut) {
    let couleur = "warning";
    if (statut === "Validée") couleur = "success";
    return `<span class="badge bg-${couleur}">${statut}</span>`;
}

function formaterDH(montant) {
    return montant.toFixed(2) + " DH";
}