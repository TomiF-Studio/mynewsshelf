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
const colors = ["#315e7b", "#9c5439", "#547043", "#795883"];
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

function chart(theme) {
  const canvas = byId("trend-chart");
  const ctx = canvas.getContext("2d");
  const width = Math.max(canvas.clientWidth, 1);
  const height = canvas.clientHeight;
  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  ctx.font = "12px sans-serif";
  const left = 28;
  const bottom = height - 28;
  const x = (index) => left + index * (width - left - 24) / (dates.length - 1);
  const y = (value) => bottom - value * (bottom - 12) / 10;
  for (const value of [0, 2, 4, 6, 8, 10]) {
    ctx.strokeStyle = "#dedbd6";
    ctx.beginPath();
    ctx.moveTo(left, y(value));
    ctx.lineTo(width - 16, y(value));
    ctx.stroke();
    ctx.fillStyle = "#51565c";
    ctx.fillText(String(value), 4, y(value) + 4);
  }
  dates.forEach((date, index) => ctx.fillText(date, x(index) - 12, height - 8));
  theme.series.forEach((values, index) => {
    ctx.strokeStyle = colors[index];
    ctx.lineWidth = 2;
    ctx.beginPath();
    values.forEach((value, day) => {
      if (day === 0) ctx.moveTo(x(day), y(value));
      else ctx.lineTo(x(day), y(value));
    });
    ctx.stroke();
  });
}

function table(theme) {
  const tableBody = document.createElement("tbody");
  const header = document.createElement("tr");
  for (const label of ["キーワード", ...dates]) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = label;
    header.append(cell);
  }
  const tableHead = document.createElement("thead");
  tableHead.append(header);
  theme.keywords.forEach((keyword, index) => {
    const row = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "row";
    label.style.color = colors[index];
    label.textContent = keyword;
    row.append(label);
    for (const count of theme.series[index]) {
      const cell = document.createElement("td");
      cell.textContent = count;
      row.append(cell);
    }
    tableBody.append(row);
  });
  byId("trend-values").replaceChildren(tableHead, tableBody);
  byId("trend-legend").replaceChildren(...theme.keywords.map((keyword, index) => {
    const item = document.createElement("li");
    item.style.color = colors[index];
    item.textContent = keyword;
    return item;
  }));
}

let activeTrend = themes[0];
themeControls("pickup-controls", themes.slice(0, 3), (theme) => articleList("pickup-articles", theme.items));
themeControls("trend-controls", themes, (theme) => {
  activeTrend = theme;
  chart(theme);
  table(theme);
  articleList("related-articles", theme.items);
});
articleList("news-articles", [...allArticles].sort((a, b) => b.date.localeCompare(a.date)));
new ResizeObserver(() => chart(activeTrend)).observe(byId("trend-chart"));
