/* Fiches documentaires DL 2027.
   Règles de rédaction : un chiffre = une source officielle datée ; une proposition = une source datée ;
   ce qui n'a pas pu être vérifié est dit comme tel. Mise à jour : 3 décembre 2026. */
(function () {
  var S = {
    insee25: { l: 'Insee, Finances publiques en 2025 (comptes nationaux, 29 mai 2026)', u: 'https://www.insee.fr/fr/statistiques/8988841' },
    insee2t26: { l: 'Insee, Dette trimestrielle de Maastricht, 2T 2026 (29 sept. 2026)', u: 'https://www.insee.fr/fr/statistiques/9053525' },
    bdf259: { l: 'Banque de France, Bulletin n° 259 (1er oct. 2025) : où la France dépense-t-elle plus que ses voisins ?', u: 'https://www.banque-france.fr/en/publications-and-statistics/publications/which-areas-does-france-spend-more-euro-area-peer-economies' },
    rdb: { l: 'Insee, Revenu disponible brut et pouvoir d’achat, données annuelles', u: 'https://www.insee.fr/fr/statistiques/2830244' },
    justice: { l: 'Ministère de la Justice, personnes écrouées au 1er octobre 2026', u: 'https://www.justice.gouv.fr/sites/default/files/2026-11/statistique_etablissements_personnes_ecrouees_01102026.pdf' },
    ssmsi: { l: 'Ministère de l’Intérieur (SSMSI), Insécurité et délinquance en 2025', u: 'https://www.interieur.gouv.fr/Interstats/Actualites/Insecurite-et-delinquance-en-2025-bilan-statistique-et-atlas-departemental' },
    depp: { l: 'Éducation nationale (DEPP), 199,2 milliards d’euros consacrés à l’éducation en 2025', u: 'https://www.education.gouv.fr/depp/en-2025-1992-milliards-d-euros-consacres-l-education-soit-67-du-pib-506005' },
    deppL: { l: 'Banque des Territoires (Localtis), reprise de la note DEPP du 29 sept. 2026', u: 'https://www.banquedesterritoires.fr/depenses-deducation-la-france-flirte-avec-les-200-milliards-deuros-en-2025' },
    dgcl: { l: 'DGCL, Bulletin d’information statistique n° 211 : finances des collectivités en 2025', u: 'https://www.collectivites-locales.gouv.fr/files/files/Etudes-et-statistiques/BIS/2026/BIS_211_Finances%20des%20CL%202025%20V1.pdf' },
    cdc: { l: 'Banque des Territoires, Comptes publics 2025 : hausse contenue des dépenses des collectivités (rapport de la Cour des comptes du 19 févr. 2026)', u: 'https://www.banquedesterritoires.fr/comptes-publics-2025-hausse-contenue-des-depenses-des-collectivites' },
    cdcDebat: { l: 'Public Sénat, Les collectivités ne peuvent pas rester à l’écart de la maîtrise de la dépense publique, selon la Cour des comptes', u: 'https://www.publicsenat.fr/actualites/territoires/les-collectivites-ne-peuvent-pas-rester-a-lecart-de-la-maitrise-de-la-depense-publique-selon-la-cour-des-comptes' },
    neProg: { l: 'Nouvelle Énergie, Notre programme (site officiel)', u: 'https://www.unenouvelleenergie.fr/notre-programme/' },
    neFigaro: { l: 'Nouvelle Énergie, entretien au Figaro Magazine (27 nov. 2026)', u: 'https://www.unenouvelleenergie.fr/securite-immigration-david-lisnard-revele-son-programme-presidentiel-au-figaro-magazine/' },
    neBfm: { l: 'Nouvelle Énergie, Grand Oral BFMTV–Le Figaro (publié le 23 nov. 2026)', u: 'https://www.unenouvelleenergie.fr/david-lisnard-sur-bfmtv-le-figaro-je-veux-faire-le-menage-au-sommet-de-letat/' },
    pm: { l: 'Politique Matin, Professeur contractuel ou fonctionnaire : Lisnard veut casser l’État-école (8 nov. 2026)', u: 'https://www.politiquematin.fr/lisnard-reforme-professeur-decentralisation' },
    vpDec: { l: 'Vie-publique.fr, Qu’est-ce que la décentralisation ?', u: 'https://www.vie-publique.fr/fiches/20168-quest-ce-que-la-decentralisation' },
    vpActe1: { l: 'Vie-publique.fr, L’acte I de la décentralisation (1982-1984)', u: 'https://www.vie-publique.fr/fiches/19608-quest-ce-que-lacte-i-de-la-decentralisation-les-lois-defferre' },
    vpActe2: { l: 'Vie-publique.fr, L’acte II de la décentralisation', u: 'https://www.vie-publique.fr/fiches/19609-quappelle-t-lacte-ii-de-la-decentralisation' },
    vpChrono: { l: 'Vie-publique.fr, Construction de l’organisation territoriale de la France : chronologie', u: 'https://www.vie-publique.fr/eclairage/126857-construction-de-lorganisation-territoriale-de-la-france-chronologie' },
    vpRef: { l: 'Vie-publique.fr, À quoi sert le référendum sous la Ve République ?', u: 'https://www.vie-publique.fr/fiches/23962-quoi-sert-le-referendum-sous-la-ve-republique' },
    vpRef7: { l: 'Vie-publique.fr, Le référendum en France en sept questions', u: 'https://www.vie-publique.fr/questions-reponses/290760-le-referendum-en-france-en-sept-questions' },
    constit: { l: 'Légifrance, Constitution du 4 octobre 1958', u: 'https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000571356/' },
    senatRef: { l: 'Sénat, Lois adoptées par voie de référendum', u: 'https://www.senat.fr/reglement/pouvoirs_publics15.html' },
    clubArt11: { l: 'Le Club des juristes, Article 11 : peut-on vraiment réviser la Constitution par référendum ?', u: 'https://www.leclubdesjuristes.com/droit/article-11-peut-on-vraiment-reviser-la-constitution-par-referendum-17913/' },
    ponct: { l: 'Banque des Territoires, Ponctions sur les budgets locaux : le bilan et les préconisations de la Cour des comptes', u: 'https://www.banquedesterritoires.fr/ponctions-sur-les-budgets-locaux-le-bilan-et-les-preconisations-de-la-cour-des-comptes' },
    clubJur: { l: 'Le Club des juristes, Justice pénale des mineurs : la décision du 19 juin 2025', u: 'https://www.leclubdesjuristes.com/justice/justice-penale-des-mineurs-la-decision-du-19-juin-2025-une-porte-de-sortie-pour-le-legislateur-11263/' }
  };
  function src() { return Array.prototype.slice.call(arguments).map(function (k) { return S[k]; }); }
  function ch(l, v, a, k) { return { l: l, v: v, a: a, s: S[k] }; }
  function pr(t, k, d) { return { t: t, s: S[k], d: d }; }

  window.DOCS = {
    maj: '2026-12-03',
    themes: ['Économie', 'Fiscalité', 'Pouvoir d’achat', 'Sécurité', 'Éducation', 'Collectivités territoriales', 'Décentralisation', 'Institutions'],
    fiches: [
      {
        id: 'eco-depense-dette', theme: 'Économie', titre: 'Dépense publique, déficit et dette',
        presentation: 'La France consacre à la dépense publique une part de sa richesse plus élevée que la moyenne de la zone euro, et la dette continue d’augmenter. C’est le point de départ de la plupart des débats économiques de la présidentielle 2027.',
        explications: [
          'La dépense publique additionne les dépenses de l’État, de la Sécurité sociale et des collectivités locales. Elle se mesure en pourcentage du PIB (la richesse produite en un an).',
          'Le déficit est l’écart entre ces dépenses et les recettes d’une année. La dette cumule les déficits passés : « dette de Maastricht » désigne la dette brute des administrations publiques.',
          'Selon la Banque de France, l’écart avec la zone euro vient surtout de la protection sociale (retraites et santé en premier), pas de l’État central.'
        ],
        chiffres: [
          ch('Dépense publique', '57,3 % du PIB', '2025', 'insee25'),
          ch('Déficit public', '5,1 % du PIB', '2025', 'insee25'),
          ch('Dette publique', '115,7 % du PIB', 'fin 2025', 'insee25'),
          ch('Dette publique', '3 595,5 Md€, soit 119,0 % du PIB', 'fin juin 2026', 'insee2t26'),
          ch('Dépense publique, France / zone euro', '57,1 % / 49,6 % du PIB', '2024', 'bdf259'),
          ch('Protection sociale, France / zone euro', '32,2 % / 27,2 % du PIB (dont retraites +2,2 pts, santé +1,5 pt)', '2023', 'bdf259')
        ],
        propositions: [
          pr('Réduction « drastique » des dépenses publiques et « choc massif de dérégulation ».', 'neProg', 'consulté le 3 déc. 2026'),
          pr('Supprimer environ 720 000 postes administratifs et de support en cinq ans, réaffecter environ 300 000 agents sur le terrain, soit une baisse nette de 400 000 à 450 000 postes publics.', 'neBfm', '22-23 nov. 2026'),
          pr('Réduire les règles, normes et procédures ; orienter la commande publique vers les besoins réels plutôt que vers des subventions.', 'neFigaro', '27 nov. 2026'),
          pr('Retraites : âge légal à 65 ans avec 43,5 ans de cotisation, puis passage progressif à un système mixte (24 points en répartition, 3 en capitalisation), détails promis pour décembre ou janvier.', 'neBfm', '22-23 nov. 2026')
        ],
        objections: [
          { p: 'Chiffrage', t: 'Les sources consultées ne contiennent pas de chiffrage détaillé des économies attendues ni de calendrier. Le site mentionne une page « Le programme est-il chiffré ? » dont le contenu n’a pas pu être consulté.' },
          { p: 'Où sont les dépenses', t: 'La Banque de France montre qu’environ deux tiers de l’écart avec la zone euro viennent de la protection sociale. Réduire sensiblement la dépense suppose donc d’agir sur les retraites et la santé, pas seulement sur les effectifs administratifs.' },
          { p: 'Services publics', t: 'Les opposants à une baisse des effectifs avancent qu’elle peut dégrader l’accès aux services publics (école, hôpital, justice). Les partisans répondent que la simplification et l’IA permettent de réduire les tâches administratives sans toucher au terrain.' },
          { p: 'Transition vers la capitalisation', t: 'Pendant la transition, les actifs financent à la fois les retraites actuelles et leur propre capitalisation. Nouvelle Énergie répond que la transition serait financée en partie par des économies de dépense publique.' },
          { p: 'Comparaison avec les Pays-Bas', t: 'Le chiffre de « 13 points de dépenses publiques en moins » aux Pays-Bas est avancé par David Lisnard (Figaro Magazine). Il n’a pas été vérifié dans les sources officielles consultées ici.' }
        ],
        sources: src('insee25', 'insee2t26', 'bdf259', 'neProg', 'neBfm', 'neFigaro'), maj: '2026-12-03'
      },
      {
        id: 'fisc-prelevements', theme: 'Fiscalité', titre: 'Prélèvements obligatoires',
        presentation: 'Les prélèvements obligatoires financent la dépense publique. Leur niveau est un des plus élevés de l’Union européenne. À ce jour, David Lisnard critique ce poids mais n’a pas présenté de mesure fiscale chiffrée.',
        explications: [
          'Les prélèvements obligatoires regroupent les impôts (TVA, impôt sur le revenu, impôt sur les sociétés, taxes locales) et les cotisations sociales obligatoires.',
          'Le taux de prélèvements obligatoires rapporte ce total au PIB. Il ne dit pas qui paie : il faut regarder la répartition entre ménages, entreprises et types d’impôts.'
        ],
        chiffres: [
          ch('Taux de prélèvements obligatoires', '43,6 % du PIB', '2025', 'insee25'),
          ch('Dépense publique', '57,3 % du PIB', '2025', 'insee25'),
          ch('Déficit public', '5,1 % du PIB', '2025', 'insee25')
        ],
        propositions: [
          pr('Critique d’une France « surencombrée » d’impôts, de taxes et de dépenses publiques. Aucune mesure fiscale chiffrée n’est citée dans cet entretien.', 'neFigaro', '27 nov. 2026'),
          pr('Mise en cause d’une « tutelle excessive de l’État », qu’elle soit fiscale ou réglementaire. Pas de proposition chiffrée.', 'neProg', 'consulté le 3 déc. 2026'),
          pr('Aucune proposition fiscale n’apparaît dans le compte rendu du Grand Oral BFMTV–Le Figaro.', 'neBfm', '23 nov. 2026')
        ],
        objections: [
          { p: 'Absence de mesure chiffrée', t: 'En l’absence de mesure précise (quel impôt, de combien), il est impossible d’en évaluer l’effet. Cette fiche sera complétée dès qu’une proposition sera publiée.' },
          { p: 'Équilibre budgétaire', t: 'Avec un déficit à 5,1 % du PIB, toute baisse d’impôts doit être compensée par des économies équivalentes. Nouvelle Énergie met en avant la baisse des dépenses comme priorité (voir la fiche Économie).' }
        ],
        sources: src('insee25', 'neFigaro', 'neProg', 'neBfm'), maj: '2026-12-03'
      },
      {
        id: 'pa-pouvoir-achat', theme: 'Pouvoir d’achat', titre: 'Pouvoir d’achat des ménages',
        presentation: 'Le pouvoir d’achat mesure ce que les ménages peuvent acheter une fois impôts, prestations et inflation pris en compte. Après deux années de hausse, il a reculé en 2025 selon les chiffres provisoires de l’Insee.',
        explications: [
          'L’Insee mesure l’évolution du revenu disponible brut des ménages, corrigée de l’inflation. « Par unité de consommation » tient compte de la taille du ménage et de la croissance de la population.',
          'Cet indicateur est une moyenne. Il ne reflète pas les situations individuelles, ni le poids des dépenses contraintes (logement, énergie, transport).'
        ],
        chiffres: [
          ch('Pouvoir d’achat du revenu disponible brut', '+1,0 % (par unité de consommation : +0,4 %)', '2023', 'rdb'),
          ch('Pouvoir d’achat du revenu disponible brut', '+2,7 % (par unité de consommation : +2,2 %)', '2024 (semi-définitif)', 'rdb'),
          ch('Pouvoir d’achat du revenu disponible brut', '−0,4 % (par unité de consommation : −0,7 %)', '2025 (provisoire)', 'rdb')
        ],
        propositions: [
          pr('Aucune mesure spécifique sur le pouvoir d’achat n’a été trouvée dans le programme en ligne ni dans les entretiens consultés.', 'neProg', 'consulté le 3 déc. 2026'),
          pr('Mesures liées : contrat de travail unique remplaçant CDI et CDD, avec des droits progressifs pour le salarié.', 'neBfm', '23 nov. 2026'),
          pr('Retraites : si les mesures principales ne suffisaient pas, revalorisations inférieures à l’inflation au-delà d’un certain niveau de pension, sans baisse nominale.', 'neBfm', '23 nov. 2026')
        ],
        objections: [
          { p: 'Lecture de l’indicateur', t: 'Un recul moyen peut cacher des situations très différentes selon les revenus, l’âge et le lieu de vie. Les chiffres 2025 sont provisoires et peuvent être révisés.' },
          { p: 'Contrat unique', t: 'Ses partisans y voient un moyen de faciliter l’embauche. Ses détracteurs craignent plus de précarité. Les modalités (durée, indemnités) n’ont pas été détaillées dans les sources consultées.' },
          { p: 'Pensions', t: 'Une revalorisation inférieure à l’inflation réduit le pouvoir d’achat des retraités concernés, même sans baisse nominale.' }
        ],
        sources: src('rdb', 'neProg', 'neBfm'), maj: '2026-12-03'
      },
      {
        id: 'secu-prison-mineurs', theme: 'Sécurité', titre: 'Sécurité, justice des mineurs et prisons',
        presentation: 'Dans son entretien au Figaro Magazine, David Lisnard propose un code pénal des mineurs, un durcissement de la réponse pénale et des accords avec des pays voisins pour placer des détenus dangereux. La capacité des prisons est un point clé du débat.',
        explications: [
          'La densité carcérale rapporte le nombre de détenus au nombre de places opérationnelles. Au-delà de 100 %, il y a surpopulation.',
          'En droit pénal des mineurs, « l’excuse de minorité » réduit la peine encourue. Elle est aujourd’hui de moitié.',
          'Le SSMSI (service statistique du ministère de l’Intérieur) publie chaque année le bilan de la délinquance. Pour 2025, il fait état d’une poursuite de la hausse des violences aux personnes et des infractions numériques, et du recul de nombreuses formes de vols (chapeau de la publication du 12 nov. 2026, chiffres détaillés à consulter sur le site du ministère).'
        ],
        chiffres: [
          ch('Personnes détenues', '90 937', '1er oct. 2026', 'justice'),
          ch('Places opérationnelles', '63 452', '1er oct. 2026', 'justice'),
          ch('Densité carcérale globale', '143,3 %', '1er oct. 2026', 'justice'),
          ch('Matelas posés au sol', '8 959', '1er oct. 2026', 'justice')
        ],
        propositions: [
          pr('Créer un code pénal des mineurs ; ramener l’atténuation liée à la minorité à 20 % maximum (contre 50 % aujourd’hui) ; abaisser l’âge de responsabilité pénale à 16 ans.', 'neFigaro', '27 nov. 2026'),
          pr('Créer un réseau d’établissements disciplinaires pour jeunes délinquants ; accélérer les condamnations.', 'neFigaro', '27 nov. 2026'),
          pr('Créer un délit de pillage ; recourir davantage aux drones pour constituer les procédures ; confier des tâches administratives à des personnels civils.', 'neFigaro', '27 nov. 2026'),
          pr('Conclure des accords avec des pays voisins, comme les Pays-Bas, pour y placer des détenus dangereux.', 'neFigaro', '27 nov. 2026')
        ],
        objections: [
          { p: 'Cadre constitutionnel', t: 'La justice pénale des mineurs est encadrée par des principes à valeur constitutionnelle, dégagés par le Conseil constitutionnel (décision du 29 août 2002). Voir l’analyse du Club des juristes sur la décision du Conseil constitutionnel du 19 juin 2025 relative à la justice pénale des mineurs.' },
          { p: 'Capacité des prisons', t: 'Avec 143,3 % de densité, des condamnations plus nombreuses et plus rapides augmenteraient la pression sur les places existantes. Les accords de placement à l’étranger soulèvent aussi des questions juridiques et de souveraineté.' },
          { p: 'Chiffres avancés non vérifiés', t: 'David Lisnard cite un coût de moins de 130 € par place et par jour à l’étranger, et un déficit de 28 enquêteurs au commissariat de Cannes. Ces chiffres sont rapportés tels qu’annoncés ; ils n’ont pas été vérifiés ici.' }
        ],
        sources: src('justice', 'ssmsi', 'neFigaro', 'clubJur'), maj: '2026-12-03'
      },
      {
        id: 'edu-ecole', theme: 'Éducation', titre: 'École : autonomie, recrutement et choix des familles',
        presentation: 'David Lisnard propose de donner plus d’autonomie aux établissements, de leur confier le recrutement et de supprimer la carte scolaire. L’éducation est un poste de dépense majeur, financé en partie par les collectivités.',
        explications: [
          'La « dépense intérieure d’éducation » additionne ce que dépensent l’État, les collectivités, les entreprises et les ménages pour l’éducation, de la maternelle à l’enseignement supérieur.',
          'La carte scolaire (ou sectorisation) affecte chaque élève à un établissement selon son domicile. Sa suppression laisserait les familles choisir.'
        ],
        chiffres: [
          ch('Dépense d’éducation', '199,2 Md€, soit 6,7 % du PIB', '2025', 'deppL'),
          ch('Dépense moyenne par élève', '1er degré 9 440 € ; collège 10 580 € ; lycée général 13 200 € ; lycée pro 14 590 €', '2025', 'deppL'),
          ch('Écart avec la moyenne de l’OCDE', '+4,5 % (tous niveaux)', '2025', 'deppL'),
          ch('Financeurs', 'État 55 %, collectivités 23 %, entreprises 10 %, ménages 8 %', '2025', 'deppL')
        ],
        propositions: [
          pr('Donner plus d’autonomie aux écoles et plus de choix aux familles ; les chefs d’établissement recrutent leurs équipes ; contrats mieux rémunérés pour les nouveaux enseignants, les actuels choisissant leur statut.', 'neBfm', '22-23 nov. 2026'),
          pr('Supprimer la sectorisation scolaire, au moins en milieu urbain, avec un financement public qui suit le choix des familles.', 'neFigaro', '27 nov. 2026'),
          pr('Chaque établissement recruterait ses enseignants, contractuels ou non ; l’État garderait programmes, diplômes et valeurs républicaines ; départs de fonctionnaires non tous remplacés.', 'pm', '8 nov. 2026')
        ],
        objections: [
          { p: 'Fin du statut de fonctionnaire', t: 'Syndicats et gauche dénoncent, selon Politique Matin, une « ubérisation » du métier et la fin du statut unique.' },
          { p: 'Inégalités entre établissements', t: 'Les établissements attractifs recruteraient les meilleurs profils, les collèges ruraux ou de banlieue risquant de se retrouver avec des contractuels moins bien payés.' },
          { p: 'Pressions locales', t: 'Un contractuel renouvelé chaque année pourrait être tenté de plaire à son employeur local. Les défenseurs du statut y voient une protection de l’égalité de traitement.' },
          { p: 'Pour', t: 'Ses partisans citent la rigidité du statut actuel (mobilité limitée, congés de formation refusés) et l’expérience des Länder allemands et des academy schools britanniques.' },
          { p: 'Chiffres à vérifier', t: 'Le chiffre de 880 000 enseignants géré par l’État est cité par Politique Matin ; consulter la DEPP pour les effectifs exacts.' }
        ],
        sources: src('depp', 'deppL', 'neBfm', 'neFigaro', 'pm'), maj: '2026-12-03'
      },
      {
        id: 'col-finances', theme: 'Collectivités territoriales', titre: 'Finances des collectivités locales',
        presentation: 'Communes, départements et régions gèrent une part importante des dépenses publiques, notamment l’investissement. Leurs finances sont un enjeu central du débat sur la maîtrise de la dépense.',
        explications: [
          'Les collectivités ont des budgets de fonctionnement et d’investissement. Elles financent leur fonctionnement par des impôts locaux et des dotations de l’État.',
          'L’épargne brute est ce qui reste des recettes de fonctionnement après les dépenses de fonctionnement. Elle finance l’investissement et le remboursement de la dette.'
        ],
        chiffres: [
          ch('Dépenses totales des collectivités', '296,59 Md€ (valeurs provisoires)', '2025', 'dgcl'),
          ch('Dépenses d’investissement', '71,63 Md€ hors remboursements de dette', '2025', 'dgcl'),
          ch('Dette', '175,11 Md€, soit 71,7 % des recettes de fonctionnement', '31 déc. 2025', 'dgcl'),
          ch('Épargne brute', '34,86 Md€ (taux de 14,3 %)', '2025', 'dgcl'),
          ch('Hausse des dépenses locales', '+2,2 % en valeur (contre +4,5 % en 2024)', '2025', 'cdc')
        ],
        propositions: [
          pr('« Décentralisation radicale » et libre administration des collectivités ; réduction de la tutelle de l’État. Pas de mesure chiffrée.', 'neProg', 'consulté le 3 déc. 2026')
        ],
        objections: [
          { p: 'Maîtrise de la dépense', t: 'La Cour des comptes estime que les collectivités ne peuvent pas rester à l’écart de l’effort de maîtrise de la dépense publique (voir Public Sénat).' },
          { p: 'Rôle de l’État', t: 'Le débat sur les « ponctions » de l’État sur les budgets locaux (dispositif Dilico) est documenté par la Banque des Territoires, à partir des analyses de la Cour des comptes.' },
          { p: 'Chiffres provisoires', t: 'Les chiffres 2025 de la DGCL sont provisoires, et les chiffres de la Cour des comptes reposent en partie sur des prévisions du ministère de l’Économie.' }
        ],
        sources: src('dgcl', 'cdc', 'cdcDebat', 'ponct', 'neProg'), maj: '2026-12-03'
      },
      {
        id: 'dec-histoire', theme: 'Décentralisation', titre: 'La décentralisation en France : repères',
        presentation: 'La décentralisation transfère des compétences de l’État à des collectivités élues. Elle s’est faite par étapes depuis 1982. David Lisnard, maire de Cannes, en propose une version « radicale ».',
        explications: [
          'La décentralisation confie des compétences à des collectivités élues et autonomes. La déconcentration, elle, déplace des services de l’État sur le terrain mais sous son autorité.',
          'Repères : lois Defferre (acte I, 1982-1984) ; révision constitutionnelle du 28 mars 2003 (la République a « une organisation décentralisée ») ; loi NOTRe du 7 août 2015 ; loi 3DS du 21 février 2022.'
        ],
        chiffres: [],
        propositions: [
          pr('« Décentralisation radicale » et libre administration des collectivités.', 'neProg', 'consulté le 3 déc. 2026'),
          pr('Appliquer à l’école un modèle d’établissements autonomes qui recrutent, inspiré des Länder allemands et des academy schools britanniques.', 'pm', '8 nov. 2026')
        ],
        objections: [
          { p: 'Inégalités territoriales', t: 'Plus d’autonomie peut creuser les écarts entre territoires riches et pauvres si la péréquation (redistribution entre collectivités) ne suit pas.' },
          { p: 'Lisibilité', t: 'Le partage des compétences entre communes, départements, régions et État est jugé complexe (le « millefeuille »). Chaque nouvelle étape a cherché à le clarifier.' },
          { p: 'Attachement au service public centralisé', t: 'Politique Matin rapporte que la droite républicaine, attachée à un service public centralisé, pourrait hésiter sur certains transferts, comme celui de l’école.' }
        ],
        sources: src('vpDec', 'vpActe1', 'vpActe2', 'vpChrono', 'neProg', 'pm'), maj: '2026-12-03'
      },
      {
        id: 'inst-referendum', theme: 'Institutions', titre: 'Référendum, parrainages et réforme de l’État',
        presentation: 'David Lisnard propose d’élargir le champ du référendum (article 11 de la Constitution) pour pouvoir consulter les Français sur l’immigration, et de simplifier l’organisation de l’État.',
        explications: [
          'L’article 11 permet au Président de soumettre au référendum certains projets de loi : organisation des pouvoirs publics, réformes de la politique économique, sociale ou environnementale et des services publics, ratification de certains traités. Le texte ne cite pas l’immigration.',
          'Une loi adoptée par référendum n’est pas contrôlée par le Conseil constitutionnel (décision de 1962, voir Sénat). Le Conseil constitutionnel a en revanche un rôle sur la régularité du scrutin.'
        ],
        chiffres: [],
        propositions: [
          pr('Élargir le champ de l’article 11 pour organiser un référendum sur l’immigration, ou adopter un texte constituant (proposition de Jean-Éric Schoettl).', 'neFigaro', '27 nov. 2026'),
          pr('Restaurer l’anonymat des parrainages pour la présidentielle ; créer un contrat de travail unique ; simplifier la loi autour de principes généraux et réduire les procédures.', 'neBfm', '22-23 nov. 2026'),
          pr('Organiser une primaire large à droite pour éviter la dispersion des candidatures au premier tour, incluant Édouard Philippe.', 'neBfm', '22-23 nov. 2026')
        ],
        objections: [
          { p: 'Engagements internationaux', t: 'Les détracteurs soulignent que la France est liée par des traités (dont la Convention européenne des droits de l’homme) que le référendum seul ne permet pas d’écarter. Nouvelle Énergie estime qu’il faut pouvoir décider « indépendamment des hautes cours, notamment européennes ».' },
          { p: 'Élargir par référendum l’article 11', t: 'La possibilité de réviser la Constitution par référendum via l’article 11, sans passer par l’article 89, est débattue chez les juristes (voir Le Club des juristes).' },
          { p: 'Anonymat des parrainages', t: 'Ses partisans y voient une protection des élus contre les pressions. Ses opposants invoquent la transparence du processus.' }
        ],
        sources: src('constit', 'vpRef', 'vpRef7', 'senatRef', 'clubArt11', 'neFigaro', 'neBfm'), maj: '2026-12-03'
      }
    ]
  };
})();
