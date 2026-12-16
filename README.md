# Portfolio · Soufiane Moslih

Développeur web Full Stack junior à Casablanca, disponible pour des missions freelance sur place ou à distance.

[**Visiter le portfolio ↗**](https://soufianemsl.github.io/portfolio/) · [À propos de moi](profile/) · [LinkedIn](https://www.linkedin.com/in/soufiane-moslih-3214423a3/) · [GitHub](https://github.com/SoufianeMsl)

## Projets présentés

| Projet | Ce que vous pouvez essayer | Code |
| --- | --- | --- |
| [StageTrack](https://soufianemsl.github.io/portfolio/demos/stagetrack/) | Organiser les stages et les évaluations | [JavaScript](https://github.com/SoufianeMsl/stagetrack) |
| [Skillbook](https://soufianemsl.github.io/portfolio/demos/skillbook/) | Parcourir le catalogue et simuler une commande | [PHP et MySQL](https://github.com/SoufianeMsl/skillbook) |
| [Gestion scolaire](https://soufianemsl.github.io/portfolio/demos/gestion-scolaire-ofppt/) | Calculer une moyenne pondérée et suivre les absences | [Python et CustomTkinter](https://github.com/SoufianeMsl/gestion-scolaire-ofppt) |

## Développement

Site statique responsif en HTML, CSS et JavaScript. Le thème clair ou sombre et le filtre des compétences fonctionnent dans le navigateur. Aucune compilation n’est nécessaire.

```sh
git clone https://github.com/SoufianeMsl/portfolio.git
cd portfolio
python -m http.server 8000 --bind 127.0.0.1
```

Ouvrez [localhost:8000](http://127.0.0.1:8000). Le contenu, les styles et le script se trouvent dans [index.html](index.html).

## Démonstrations

Le répertoire [demos](demos) contient les versions statiques publiées sur GitHub Pages. Le fichier [releases.json](demos/releases.json) indique pour chaque projet la révision et les fichiers utilisés. Seuls les fichiers web de démonstration sont servis. Les sources PHP, Python, les configurations et les données privées restent en dehors du site.

Pour publier une nouvelle version, testez le projet source, copiez les fichiers indiqués dans son sous-dossier de `demos`, puis mettez à jour la révision dans le manifeste.
