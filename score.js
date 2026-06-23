
let joueurs = [];
let tour = 1;

function creerPartie() {
    const nbJoueurs = parseInt(prompt("Nombre de joueurs ?"));

    if (!nbJoueurs || nbJoueurs < 1) {
        return;
    }

    joueurs = [];

    for (let i = 0; i < nbJoueurs; i++) {
        let nom = prompt(`Nom du joueur ${i + 1} :`);
        if (!nom) {
            nom = `Joueur ${i + 1}`;
        }
        joueurs.push(nom);
    }

    tour = 1;
    construireTableau();
}

function construireTableau() {
    const game = document.getElementById("game");

    let html = `
        <div class="controls">
            <button onclick="nouveauTour()">Nouveau tour</button>
            <button onclick="resetScores()">Reset</button>
        </div>

        <div class="table-container">
			<table id="scoreTable">
				<thead>
					<tr>
						<th class="joueur-col">Joueur</th>
						<th>Tour 1</th>
						<th class="total-col">Total</th>
					</tr>
				</thead>
				<tbody>
    `;

    joueurs.forEach((joueur, index) => {
        html += `
            <tr>
                <td class="joueur-col">${joueur}</td>
                <td>
                    <input
                        class="score"
                        type="number"
                        value=""
                        oninput="calculerTotal(${index})">
                </td>
                <td class="total-col total">0</td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    </div>
    `;

    game.innerHTML = html;
}

function calculerTotal(ligneIndex) {
    const ligne = document
        .querySelector("#scoreTable tbody")
        .rows[ligneIndex];

    const inputs = ligne.querySelectorAll("input.score");

    let total = 0;

    inputs.forEach(input => {
        total += Number(input.value) || 0;
    });

    ligne.querySelector(".total").textContent = total;
}

function recalculerTousLesTotaux() {
    const lignes = document.querySelectorAll("#scoreTable tbody tr");

    lignes.forEach((ligne, index) => {
        calculerTotal(index);
    });
}

function nouveauTour(doSave = true) {
    tour++;

    const table = document.getElementById("scoreTable");

    // Ajout de l'entête avant Total
    const headerRow = table.tHead.rows[0];
    const totalHeader = headerRow.querySelector('.total-col');

    const th = document.createElement("th");
    th.textContent = `Tour ${tour}`;

    headerRow.insertBefore(th, totalHeader);

    // Ajout d'une cellule score à chaque joueur
    const lignes = table.tBodies[0].rows;

    for (let ligne of lignes) {
        const totalCell = ligne.querySelector('.total-col');

        const td = document.createElement("td");

        const input = document.createElement("input");
        input.type = "number";
        input.className = "score";
        input.oninput = recalculerTousLesTotaux;

        td.appendChild(input);

        ligne.insertBefore(td, totalCell);
    }
	if (doSave) {
		sauvegarderPartie();
	}
}

function resetScores() {
    if (!confirm("Réinitialiser la partie ?")) {
        return;
    }

    tour = 1;

    construireTableau();

    localStorage.removeItem("scorePartie");

}

function sauvegarderPartie() {
    const table = document.getElementById("scoreTable");

    const data = {
        joueurs,
        tour,
        scores: []
    };

    const lignes = table.tBodies[0].rows;

    for (let ligne of lignes) {
        const scoresLigne = [];

        ligne.querySelectorAll("input.score").forEach(input => {
            scoresLigne.push(input.value);
        });

        data.scores.push(scoresLigne);
    }

    localStorage.setItem(
        "scorePartie",
        JSON.stringify(data)
    );
}

function chargerPartie() {
    const sauvegarde = localStorage.getItem("scorePartie");

    if (!sauvegarde) return;

    const data = JSON.parse(sauvegarde);

    joueurs = data.joueurs;
    tour = 1;

    construireTableau();

    // Création des tours supplémentaires
    while (tour < data.tour) {
        nouveauTour(false);
    }

    // Remise des scores
    const lignes = document.querySelectorAll("#scoreTable tbody tr");

    lignes.forEach((ligne, i) => {
        const inputs = ligne.querySelectorAll("input.score");

        inputs.forEach((input, j) => {
            input.value = data.scores[i][j] || "";
        });
    });

    recalculerTousLesTotaux();
}
document.addEventListener('DOMContentLoaded', chargerPartie);

window.addEventListener('beforeunload', () => {
    const table = document.getElementById('scoreTable');

    if (table) {
        sauvegarderPartie();
    }
});


