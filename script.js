// ===== EDIT ONLY THESE =====
const ME = {
  github:    "Pawanpankaj",
  blogRepo:  "YOUR_REPO_NAME",   // public repo whose Issues hold your blog posts
  instagram: "_pawan_kumar_1322",
  linkedin:  "YOUR_LINKEDIN_ID",
  email:     "pawanpankaj1322@gmail.com"
};

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => Object.assign(document.createElement(tag), {className: cls || "", textContent: text || ""});

$("#year").textContent = new Date().getFullYear();

const links = {
  github: `https://github.com/${ME.github}`,
  instagram: `https://www.instagram.com/${ME.instagram}/`,
  linkedin: `https://www.linkedin.com/in/${ME.linkedin}/`,
  email: `mailto:${ME.email}`,
  write: `https://github.com/${ME.github}/${ME.blogRepo}/issues/new?labels=blog`
};
document.querySelectorAll("[data-link]").forEach(a => {
  a.href = links[a.dataset.link];
  if (a.dataset.link !== "email") { a.target = "_blank"; a.rel = "noopener noreferrer"; }
});

document.querySelectorAll("[data-tags]").forEach(box =>
  box.dataset.tags.split(",").forEach(t => box.append(el("span", "tag", t))));

const menu = $(".menu"), list = $(".nav-links");
menu.onclick = () => menu.setAttribute("aria-expanded", list.classList.toggle("open"));
list.onclick = () => { list.classList.remove("open"); menu.setAttribute("aria-expanded", false); };

async function api(path, accept = "application/vnd.github+json") {
  const res = await fetch(`https://api.github.com/${path}`, {headers: {Accept: accept}});
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

async function loadRepos() {
  const repos = (await api(`users/${ME.github}/repos?sort=updated&per_page=30`))
    .filter(r => !r.fork).slice(0, 6);
  if (!repos.length) return $("#repos").replaceChildren(el("p", "section-description", "No public repositories yet."));
  $("#repos").replaceChildren(...repos.map(r => {
    const card = el("a", "card");
    card.href = r.html_url; card.target = "_blank"; card.rel = "noopener";
    card.append(el("h3", "", r.name), el("p", "", r.description || ""), el("small", "tag", r.language || "Repository"));
    return card;
  }));
}

async function loadPosts() {
  // Only issues created by you and labelled "blog" are shown
  const posts = await api(`repos/${ME.github}/${ME.blogRepo}/issues?labels=blog&creator=${ME.github}&state=open`,
                          "application/vnd.github.html+json");
  if (!posts.length) return;
  $("#posts").replaceChildren(...posts.map(p => {
    const card = el("article", "card post"), more = el("details"), body = el("div", "body");
    body.innerHTML = p.body_html || "";   // HTML already sanitised by GitHub
    more.append(el("summary", "", "Read post"), body);
    card.append(el("h3", "", p.title), el("small", "", new Date(p.created_at).toLocaleDateString("en-IN", {dateStyle: "medium"})), more);
    return card;
  }));
}

const fail = id => () => $(id).replaceChildren(el("p", "section-description", "Couldn't load from GitHub right now. Please try again later."));
if (!ME.github.startsWith("YOUR_")) {
  loadRepos().catch(fail("#repos"));
  if (!ME.blogRepo.startsWith("YOUR_")) loadPosts().catch(fail("#posts"));
}
