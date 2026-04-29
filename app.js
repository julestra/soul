const form = document.querySelector("#auditForm");
const scoreGauge = document.querySelector("#scoreGauge");
const scoreValue = document.querySelector("#scoreValue");
const scoreTitle = document.querySelector("#scoreTitle");
const scoreLabel = document.querySelector("#scoreLabel");
const revenuePotential = document.querySelector("#revenuePotential");
const revenueDetails = document.querySelector("#revenueDetails");
const targetRate = document.querySelector("#targetRate");
const additionalOrders = document.querySelector("#additionalOrders");
const priorityList = document.querySelector("#priorityList");
const planList = document.querySelector("#planList");

const formatCurrency = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const recommendationRules = [
  {
    key: "checkout",
    label: "Fluidifier panier et paiement",
    effort: "Moyen",
    impact: 18,
    test: (data) => data.cartAbandonment > 65,
    action:
      "Activez le paiement invite, reduisez les champs obligatoires et affichez frais, livraison et moyens de paiement avant la caisse.",
  },
  {
    key: "speed",
    label: "Ameliorer la vitesse mobile",
    effort: "Technique",
    impact: 15,
    test: (data) => data.loadTime > 2.5,
    action:
      "Compressez les images, activez un cache page, differez le JavaScript non critique et controlez les Core Web Vitals.",
  },
  {
    key: "mobile",
    label: "Corriger l'ecart mobile",
    effort: "UX",
    impact: 13,
    test: (data) => data.mobileConversionGap > 20,
    action:
      "Simplifiez les fiches produit mobiles, rendez les CTA visibles et testez le parcours complet sur smartphone.",
  },
  {
    key: "conversion",
    label: "Renforcer les pages produit",
    effort: "CRO",
    impact: 17,
    test: (data) => data.conversionRate < 2,
    action:
      "Ajoutez benefices clairs, avis clients, garanties, FAQ, comparatifs et preuves sociales sur les fiches les plus visitees.",
  },
  {
    key: "basket",
    label: "Augmenter le panier moyen",
    effort: "Merchandising",
    impact: 12,
    test: (data) => data.averageOrder < 60,
    action:
      "Creez packs, recommandations WooCommerce, produits complementaires et seuil de livraison offerte.",
  },
  {
    key: "tracking",
    label: "Mesurer les evenements e-commerce",
    effort: "Data",
    impact: 10,
    test: (data) => data.businessGoal === "tracking",
    action:
      "Configurez GA4, pixels publicitaires et evenements WooCommerce pour piloter les decisions avec des donnees fiables.",
  },
  {
    key: "retention",
    label: "Automatiser les relances",
    effort: "Marketing",
    impact: 14,
    test: (data) => data.businessGoal === "retention" || data.cartAbandonment > 60,
    action:
      "Lancez une sequence de paniers abandonnes, des emails post-achat et des offres segmentees selon l'historique client.",
  },
];

const playbook = [
  {
    title: "Mesurer",
    text: "Validez le suivi WooCommerce : vues produit, ajouts panier, debut checkout, achats, sources et marge.",
  },
  {
    title: "Convertir",
    text: "Travaillez les pages les plus rentables avant les pages secondaires : offre, preuve, CTA et vitesse.",
  },
  {
    title: "Relancer",
    text: "Recuperez les paniers abandonnes et reactivez les clients avec des sequences email simples et mesurees.",
  },
  {
    title: "Augmenter la valeur",
    text: "Ajoutez bundles, recommandations, cross-sell et seuils de livraison offerte sans complexifier le checkout.",
  },
  {
    title: "Tester",
    text: "Lancez un test a la fois sur message, prix, offre ou page, puis gardez uniquement ce qui augmente le revenu.",
  },
];

function getNumber(name) {
  return Number(new FormData(form).get(name)) || 0;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getSiteData() {
  const formData = new FormData(form);

  return {
    monthlyVisitors: getNumber("monthlyVisitors"),
    conversionRate: getNumber("conversionRate"),
    averageOrder: getNumber("averageOrder"),
    cartAbandonment: getNumber("cartAbandonment"),
    loadTime: getNumber("loadTime"),
    mobileConversionGap: getNumber("mobileConversionGap"),
    businessGoal: formData.get("businessGoal"),
  };
}

function calculateScore(data) {
  const conversionScore = clamp(data.conversionRate * 30, 0, 100);
  const basketScore = clamp(data.averageOrder * 1.4, 0, 100);
  const cartScore = clamp(100 - data.cartAbandonment, 0, 100);
  const speedScore = clamp(100 - (data.loadTime - 1.4) * 22, 0, 100);
  const mobileScore = clamp(100 - data.mobileConversionGap * 1.45, 0, 100);

  return Math.round(
    conversionScore * 0.26 +
      basketScore * 0.14 +
      cartScore * 0.24 +
      speedScore * 0.2 +
      mobileScore * 0.16,
  );
}

function getRecommendations(data) {
  const recommendations = recommendationRules.filter((rule) => rule.test(data));

  if (recommendations.length === 0) {
    return recommendationRules
      .slice()
      .sort((first, second) => second.impact - first.impact)
      .slice(0, 3);
  }

  return recommendations
    .sort((first, second) => second.impact - first.impact)
    .slice(0, 5);
}

function getScoreText(score) {
  if (score >= 80) {
    return {
      title: "Base solide",
      label: "Concentrez-vous sur l'automatisation, les tests A/B et l'acquisition rentable.",
    };
  }

  if (score >= 60) {
    return {
      title: "Croissance accessible",
      label: "Quelques optimisations ciblees peuvent ameliorer le tunnel et la valeur de chaque visite.",
    };
  }

  if (score >= 40) {
    return {
      title: "Potentiel important",
      label: "Priorisez paiement, confiance, vitesse et relances avant d'augmenter le trafic.",
    };
  }

  return {
    title: "Fondations a renforcer",
    label: "Mesure, pages produit et checkout sont prioritaires pour rendre le trafic rentable.",
  };
}

function calculatePotential(data, recommendations) {
  const baselineRevenue =
    data.monthlyVisitors * (data.conversionRate / 100) * data.averageOrder;
  const totalImpact = recommendations.reduce((total, rule) => total + rule.impact, 0);
  const realisticLift = clamp(totalImpact, 8, 38) / 100;
  const targetConversionRate = data.conversionRate * (1 + realisticLift * 0.62);
  const additionalRevenue = baselineRevenue * realisticLift;
  const additionalOrderCount =
    data.averageOrder > 0 ? Math.round(additionalRevenue / data.averageOrder) : 0;

  return {
    baselineRevenue,
    lift: additionalRevenue,
    targetConversionRate,
    additionalOrderCount,
  };
}

function renderPriorities(recommendations) {
  priorityList.innerHTML = recommendations
    .map(
      (rule, index) => `
        <article class="action-card">
          <span class="priority ${index === 0 ? "high" : index < 3 ? "medium" : ""}">
            Priorite ${index + 1}
          </span>
          <h3>${rule.label}</h3>
          <p>${rule.action}</p>
          <small>Impact potentiel : +${rule.impact}% - Effort : ${rule.effort}</small>
        </article>`,
    )
    .join("");
}

function renderPlaybook(recommendations) {
  const firstPriority = recommendations[0];
  const cards = firstPriority
    ? [
        {
          title: "Priorite immediate",
          text: firstPriority.action,
        },
        ...playbook,
      ]
    : playbook;

  planList.innerHTML = cards
    .slice(0, 5)
    .map(
      (item) => `
        <article class="play-card">
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </article>`,
    )
    .join("");
}

function updateDashboard() {
  const data = getSiteData();
  const recommendations = getRecommendations(data);
  const score = calculateScore(data);
  const scoreText = getScoreText(score);
  const potential = calculatePotential(data, recommendations);

  scoreValue.textContent = score;
  scoreTitle.textContent = scoreText.title;
  scoreLabel.textContent = scoreText.label;
  scoreGauge.style.setProperty("--score", `${score * 3.6}deg`);
  revenuePotential.textContent = `+${formatCurrency.format(potential.lift)}`;
  revenueDetails.textContent = `Base analysee : ${formatCurrency.format(
    potential.baselineRevenue,
  )} de CA mensuel. Estimation prudente basee sur ${recommendations.length} priorite(s).`;
  targetRate.textContent = `${potential.targetConversionRate.toFixed(1)}%`;
  additionalOrders.textContent = potential.additionalOrderCount.toLocaleString("fr-FR");
  renderPriorities(recommendations);
  renderPlaybook(recommendations);
}

form.addEventListener("input", updateDashboard);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateDashboard();
});

updateDashboard();
