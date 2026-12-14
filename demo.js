"use strict";

const themes = [
  { name: "生成AI", keywords: ["生成AI", "AI検索", "AIエージェント", "LLM"], articles: [
    ["社内文書のAI検索を試験導入", "架空の事業所で、社内文書を探すためのAI検索を試しました。検索結果の根拠を表示する機能も検証します。"],
    ["自治体の問い合わせ対応に生成AIを活用", "職員が回答案を確認する運用を前提に、問い合わせ対応の試験を始めました。"],
  ] },
  { name: "IT・セキュリティ", keywords: ["パスキー", "クラウド", "データ連携", "セキュリティ"], articles: [
    ["業務システムにパスキーを導入", "架空の企業でパスキーの試験運用を始めました。利用者向けの復旧手順も用意しています。"],
    ["店舗間で在庫データを連携", "複数店舗の在庫をまとめて確認できるよう、連携の頻度とエラー時の通知を検証しました。"],
  ] },
  { name: "制度・暮らし", keywords: ["子育て支援", "行政手続き", "リモートワーク", "副業"], articles: [
    ["子育て支援の申請案内を見直し", "架空の自治体で、必要書類と申請の流れを一画面にまとめました。"],
    ["行政手続きの予約枠を拡充", "窓口の混雑を減らすため、手続き別に時間帯を選べるようにしたという想定の記事です。"],
  ] },
  { name: "働き方", keywords: ["業務自動化", "人材育成", "採用", "副業"], articles: [["日報の転記作業を自動化", "入力漏れをまとめて通知する仕組みを試し、集計担当者の確認手順を整理しました。"]] },
  { name: "経済・税制", keywords: ["税制", "物価", "賃金", "中小企業"], articles: [["中小企業の賃金動向を調査", "架空の調査で、採用や人材育成に関する企業の回答を整理しました。"]] },
  { name: "学び・技術", keywords: ["プログラミング", "教材", "データ分析", "研究"], articles: [["データ分析の教材を公開", "練習用データで、集計と可視化の基本を学べる教材を公開したという想定の記事です。"]] },
];
const dates = ["12/4", "12/5", "12/6", "12/7", "12/8", "12/9", "12/10"];
const colors = ["#254fce", "#087f9a", "#6250b3", "#2870a8"];
const allArticles = themes.flatMap((theme, index) => {
  theme.series = theme.keywords.map((_, series) => dates.map((_, day) =>
    (day * (series + 2) + index * 3 + series) % 8 + (day >= 4 ? 2 : 0)));
  theme.items = theme.articles.map(([title, summary], offset) => ({
    title, summary, theme: theme.name, date: `2026/12/${10 - offset}`,
  }));
  return theme.items;
});
const byId = (id) => document.getElementById(id);

function articleList(id, articles) {
  byId(id).replaceChildren(...articles.map((article) => {
    const item = document.createElement("li");
    item.className = "article-item article-card";
    const button = document.createElement("button");
    button.className = "article-card-link";
    button.type = "button";
    for (const [className, text] of [["article-title", article.title],
      ["article-meta", `${article.theme} · ${article.date}`], ["article-summary", article.summary]]) {
      const paragraph = document.createElement("span");
      paragraph.className = className;
      paragraph.textContent = text;
      button.append(paragraph);
    }
    button.addEventListener("click", () => {
      byId("detail-title").textContent = article.title;
      byId("detail-meta").textContent = `${article.theme} · ${article.date}`;
      byId("detail-summary").textContent = article.summary;
      byId("article-detail").showModal();
    });
    item.append(button);
    return item;
  }));
}

function themeControls(id, availableThemes, select) {
  const buttons = availableThemes.map((theme, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "trending-keyword";
    button.textContent = theme.name;
    button.setAttribute("aria-pressed", String(index === 0));
    button.classList.toggle("is-active", index === 0);
    button.addEventListener("click", () => {
      for (const item of buttons) {
        item.setAttribute("aria-pressed", String(item === button));
        item.classList.toggle("is-active", item === button);
      }
      select(theme);
    });
    return button;
  });
  byId(id).replaceChildren(...buttons);
  select(availableThemes[0]);
}

const trendCanvas = byId("trend-chart");
const trendTooltip = byId("trend-chart-tooltip");
const chartLeft = 28;
const chartRight = 24;

function chart(theme) {
  const canvas = trendCanvas;
  const ctx = canvas.getContext("2d");
  const width = Math.max(canvas.clientWidth, 1);
  const height = canvas.clientHeight;
  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  ctx.font = "12px sans-serif";
  const bottom = height - 28;
  const x = (index) => chartLeft + index * (width - chartLeft - chartRight) / (dates.length - 1);
  const y = (value) => bottom - value * (bottom - 12) / 10;
  for (const value of [0, 2, 4, 6, 8, 10]) {
    ctx.strokeStyle = "#dce5f5";
    ctx.beginPath();
    ctx.moveTo(chartLeft, y(value));
    ctx.lineTo(width - 16, y(value));
    ctx.stroke();
    ctx.fillStyle = "#536687";
    ctx.fillText(String(value), 4, y(value) + 4);
  }
  dates.forEach((date, index) => {
    if (width >= 360 || index === 0 || index === dates.length - 1 || index % 2 === 0) {
      ctx.fillText(date, x(index) - 12, height - 8);
    }
  });
  theme.series.forEach((values, index) => {
    ctx.strokeStyle = colors[index];
    ctx.lineWidth = 2;
    ctx.beginPath();
    let segmentOpen = false;
    values.forEach((value, day) => {
      if (value === null) {
        segmentOpen = false;
      } else if (segmentOpen) {
        ctx.lineTo(x(day), y(value));
      } else {
        ctx.moveTo(x(day), y(value));
        segmentOpen = true;
      }
    });
    ctx.stroke();
    ctx.fillStyle = colors[index];
    values.forEach((value, day) => {
      if (value === null) return;
      ctx.beginPath();
      ctx.arc(x(day), y(value), 3, 0, 2 * Math.PI);
      ctx.fill();
    });
  });
}

function renderTrendLegend(theme) {
  byId("trend-legend").replaceChildren(...theme.keywords.map((keyword, index) => {
    const item = document.createElement("li");
    item.style.color = colors[index];
    item.textContent = keyword;
    return item;
  }));
}

let activeTrend = themes[0];
trendCanvas.addEventListener("pointermove", (event) => {
  const bounds = trendCanvas.getBoundingClientRect();
  const pointerX = event.clientX - bounds.left;
  const plotWidth = bounds.width - chartLeft - chartRight;
  if (plotWidth <= 0) return;

  const fraction = Math.max(0, Math.min(1, (pointerX - chartLeft) / plotWidth));
  const day = Math.round(fraction * (dates.length - 1));
  const date = document.createElement("strong");
  date.textContent = dates[day];
  const values = activeTrend.keywords.map((keyword, index) => {
    const value = document.createElement("div");
    value.style.color = colors[index];
    value.textContent = `${keyword} ${activeTrend.series[index][day] ?? "—"}件`;
    return value;
  });
  trendTooltip.replaceChildren(date, ...values);
  trendTooltip.hidden = false;
  const offset = pointerX + 12;
  const tooltipWidth = trendTooltip.offsetWidth;
  trendTooltip.style.left = `${offset + tooltipWidth <= bounds.width
    ? offset
    : Math.max(0, pointerX - tooltipWidth - 12)}px`;
});
trendCanvas.addEventListener("pointerleave", () => { trendTooltip.hidden = true; });

themeControls("pickup-controls", themes.slice(0, 3), (theme) => articleList("pickup-articles", theme.items));
themeControls("trend-controls", themes, (theme) => {
  activeTrend = theme;
  trendTooltip.hidden = true;
  chart(theme);
  renderTrendLegend(theme);
  articleList("related-articles", theme.items);
});
articleList("news-articles", [...allArticles].sort((a, b) => b.date.localeCompare(a.date)));
new ResizeObserver(() => {
  trendTooltip.hidden = true;
  chart(activeTrend);
}).observe(trendCanvas);

const backToTop = document.querySelector(".back-to-top");
const pageTitle = byId("page-title");
new IntersectionObserver(([entry]) => {
  backToTop.hidden = entry.boundingClientRect.bottom > 0;
}).observe(pageTitle);

byId("trend-period").textContent = `直近7日間（${dates[0]}〜${dates.at(-1)}）`;
byId("demo-article-count").textContent = `サンプル記事数：${allArticles.length}件`;
const demoNavigation = [...document.querySelectorAll("[data-demo-view]")];
const demoSettings = byId("settings");
const demoHomeSections = [...document.querySelectorAll("main > section:not(#settings)")];
const demoHomeNav = document.querySelector(".news-nav");

function showDemoView() {
  const view = location.hash.slice(1);
  const settingsOpen = view === "settings" || view === "settings-article-data";
  demoSettings.hidden = !settingsOpen;
  demoHomeNav.hidden = settingsOpen;
  demoHomeSections.forEach((section) => { section.hidden = settingsOpen; });
  demoNavigation.forEach((link) => {
    const active = link.dataset.demoView === (settingsOpen ? "settings" : view === "trends" ? "trends" : "home");
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (settingsOpen) {
    demoSettings.scrollIntoView();
  } else if (view === "trends" || view === "latest") {
    byId(view).scrollIntoView();
  }
}

window.addEventListener("hashchange", showDemoView);
showDemoView();
